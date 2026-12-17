#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
扫描 posts/*.md，生成 posts/index.json。

用法：
    python3 scripts/build_index.py

索引字段：
    slug      文件名（不含 .md），也是文章链接里的 ?p=
    title     front matter 的 title > 正文第一个 # 标题 > 文件名
    date      front matter 的 date > git 提交日期 > 文件修改时间
    category  front matter 的 category，缺省「未分类」
    tags      front matter 的 tags
    summary   front matter 的 summary/description > 正文首段截断
    search    正文纯文本（供前端全文搜索，去掉 Markdown 语法）
    pinned    front matter 的 pinned 是否置顶（置顶文章排在列表最前）
    minutes   预估阅读时长
"""

import json
import os
import re
import subprocess
import sys
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POSTS_DIR = os.path.join(ROOT, "posts")
OUT_FILE = os.path.join(POSTS_DIR, "index.json")

CJK_RE = re.compile(r"[\u4e00-\u9fa5]")
LATIN_RE = re.compile(r"[A-Za-z0-9'\-]+")
SUMMARY_LIMIT = 96
# 单篇正文进索引的上限：够全文搜索，又不让 index.json 无限膨胀
SEARCH_LIMIT = 60000


# ---------------------------------------------------------------- front matter
def split_front_matter(text):
    text = text.lstrip("\ufeff")
    m = re.match(r"^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)", text)
    if not m:
        return {}, text
    raw = m.group(1)
    body = text[m.end():]
    data = {}
    last_key = None
    for line in raw.splitlines():
        if not line.strip() or line.strip().startswith("#"):
            continue
        item = re.match(r"^\s*-\s+(.*)$", line)
        if item and last_key:
            if not isinstance(data.get(last_key), list):
                data[last_key] = [] if not data.get(last_key) else [data[last_key]]
            data[last_key].append(unquote(item.group(1)))
            continue
        kv = re.match(r"^([A-Za-z0-9_-]+)\s*:\s*(.*)$", line)
        if not kv:
            continue
        key, value = kv.group(1), kv.group(2).strip()
        last_key = key
        if not value:
            data[key] = []
        elif value.startswith("[") and value.endswith("]"):
            data[key] = [unquote(v.strip()) for v in value[1:-1].split(",") if v.strip()]
        else:
            data[key] = unquote(value)
    return data, body


def unquote(value):
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1]
    return value.strip()


def as_text(value):
    if isinstance(value, list):
        return str(value[0]) if value else ""
    return "" if value is None else str(value)


def as_list(value):
    if isinstance(value, list):
        return [v for v in value if v]
    if not value:
        return []
    return [v.strip() for v in re.split(r"[,，、]", str(value)) if v.strip()]


# ---------------------------------------------------------------- 日期
def normalize_date(value):
    if not value:
        return ""
    m = re.search(r"(\d{4})[-./年]?(\d{1,2})[-./月]?(\d{1,2})", str(value))
    if not m:
        return ""
    y, mo, d = m.group(1), int(m.group(2)), int(m.group(3))
    try:
        return datetime(int(y), mo, d).strftime("%Y-%m-%d")
    except ValueError:
        return ""


def git_date(path):
    try:
        out = subprocess.check_output(
            ["git", "log", "-1", "--format=%cs", "--", os.path.relpath(path, ROOT)],
            cwd=ROOT, stderr=subprocess.DEVNULL,
        ).decode("utf-8", "ignore").strip()
        return normalize_date(out)
    except Exception:
        return ""


def file_date(path):
    return datetime.fromtimestamp(os.path.getmtime(path)).strftime("%Y-%m-%d")


# ---------------------------------------------------------------- 草稿判断
FALSE_VALUES = {"false", "no", "0", "off", "n", "否", "不是"}
TRUE_VALUES = {"true", "yes", "1", "on", "y", "是"}


def is_flag(value):
    return str(value or "").strip().lower() in TRUE_VALUES


def is_draft(value, filename=""):
    """draft 字段存在且不是明确否定的值，就按草稿处理。

    这样即使把 true 写成 ture 之类的笔误，也只会「不显示」，而不是把草稿
    误发到线上；同时在日志里提醒一下。
    """
    if value is None:
        return False
    text = as_text(value).strip().lower()
    if not text or text in FALSE_VALUES:
        return False
    if text not in ("true", "yes", "1", "on"):
        print("提示：%s 的 draft 值「%s」无法识别，已按草稿处理（不显示）" % (filename, text))
    return True


# ---------------------------------------------------------------- 摘要
def plain_text(md):
    text = re.sub(r"```[\s\S]*?```", " ", md)
    text = re.sub(r"!\[[^\]]*\]\([^)]*\)", " ", text)
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"[`*_>~#|]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def make_summary(body):
    for block in re.split(r"\n\s*\n", body):
        block = block.strip()
        if not block:
            continue
        if block.startswith(("#", "---", "!", "|", ">", "-", "*", "1.")):
            continue
        text = plain_text(block)
        if len(text) >= 10:
            return text[:SUMMARY_LIMIT] + ("…" if len(text) > SUMMARY_LIMIT else "")
    return ""


def reading_minutes(body):
    cjk = len(CJK_RE.findall(body))
    latin = len(LATIN_RE.findall(CJK_RE.sub(" ", body)))
    return max(1, round(cjk / 400 + latin / 220))


# ---------------------------------------------------------------- 主流程
def build_post(path):
    name = os.path.basename(path)
    slug = os.path.splitext(name)[0]
    with open(path, "r", encoding="utf-8", errors="ignore") as fh:
        raw = fh.read()

    meta, body = split_front_matter(raw)

    if is_draft(meta.get("draft"), name):
        return None

    heading = re.search(r"^#\s+(.+)$", body, re.MULTILINE)
    title = as_text(meta.get("title")) or (heading.group(1).strip() if heading else "") or slug

    date = (
        normalize_date(meta.get("date"))
        or git_date(path)
        or file_date(path)
    )

    category = as_text(meta.get("category")) or "未分类"
    tags = as_list(meta.get("tags"))
    summary = as_text(meta.get("summary")) or as_text(meta.get("description")) or make_summary(body)

    return {
        "slug": slug,
        "file": name,
        "title": title,
        "date": date,
        "category": category,
        "tags": tags,
        "summary": summary,
        # 正文纯文本：标题/摘要/分类/标签之外，让正文里的任意一句话也能被搜到
        "search": plain_text(body)[:SEARCH_LIMIT],
        "pinned": is_flag(meta.get("pinned")),
        "minutes": reading_minutes(body),
    }


def tally(posts, key):
    counts = {}
    for post in posts:
        values = post["tags"] if key == "tags" else [post["category"]]
        for value in values:
            counts[value] = counts.get(value, 0) + 1
    return [{"name": k, "count": v} for k, v in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))]


def main():
    if not os.path.isdir(POSTS_DIR):
        print("posts/ 目录不存在", file=sys.stderr)
        return 1

    posts = []
    for name in sorted(os.listdir(POSTS_DIR)):
        if not name.lower().endswith(".md"):
            continue
        post = build_post(os.path.join(POSTS_DIR, name))
        if post:
            posts.append(post)

    posts.sort(key=lambda p: (p["date"], p["title"]), reverse=True)
    # 置顶文章排最前；稳定排序保持置顶组/普通组内仍按日期倒序
    posts.sort(key=lambda p: not p["pinned"])

    core = {
        "count": len(posts),
        "categories": tally(posts, "category"),
        "tags": tally(posts, "tags"),
        "posts": posts,
    }

    # 比对时忽略 generated，否则每次运行时间戳都不同，Action 会无限提交
    old_core = None
    if os.path.exists(OUT_FILE):
        try:
            with open(OUT_FILE, "r", encoding="utf-8") as fh:
                old = json.load(fh)
            if isinstance(old, dict):
                old.pop("generated", None)
                old_core = old
        except (ValueError, OSError):
            old_core = None

    if old_core == core:
        print("index.json 无变化")
        return 0

    payload = {"generated": datetime.now().strftime("%Y-%m-%d %H:%M")}
    payload.update(core)

    with open(OUT_FILE, "w", encoding="utf-8") as fh:
        fh.write(json.dumps(payload, ensure_ascii=False, indent=2) + "\n")

    print("已生成 posts/index.json：%d 篇文章，%d 个分类，%d 个标签"
          % (len(posts), len(core["categories"]), len(core["tags"])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
