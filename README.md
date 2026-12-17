# 小胡小胡 · 个人博客

线上地址：<https://httcup.github.io/pro/>

一个不依赖构建工具的静态博客：左边是文章，右边是个人资料，分类和标签在侧栏。

写文章 = 往 `posts/` 里丢一个 `.md` 文件。

## 预览

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

> 直接双击 `index.html` 打开是不行的（浏览器禁止 `file://` 下的 fetch），必须走一个本地服务。

## 目录结构

```
.
├── index.html                 # 首页：文章列表 + 侧栏
├── post.html                  # 文章详情（?p=文件名）
├── archive.html               # 个人归档（按年份，侧栏不放入口，直接访问 /archive.html）
├── admin.html                 # 后台：上传 / 编辑 / 置顶文章（/admin.html）
├── config.js                  # ← 名字、头像、社交链接、导航都在这改
├── assets/
│   ├── style.css              # 全部样式（含深色模式）
│   ├── app.js                 # 列表渲染 / 筛选 / Markdown 渲染
│   ├── admin.css              # 后台样式
│   ├── admin.js               # 后台逻辑（GitHub API）
│   ├── marked.min.js          # Markdown 解析库（本地，无 CDN 依赖）
│   ├── qrcode.js              # 分享二维码生成（本地）
│   ├── html2canvas.min.js     # 分享「保存长图」（本地）
│   ├── avatar.jpg             # 头像
│   ├── wx-qr.png              # 公众号二维码（点社交链接弹出）
│   ├── favicon.png            # 站点图标（狗头头像，64px）
│   └── favicon.svg            # 旧版图标，可删
├── favicon.ico                # 根目录图标（16/32/48，浏览器书签默认会找它）
├── posts/
│   ├── index.json             # 文章索引（自动生成，别手改）
│   └── *.md                   # 你的文章
├── scripts/build_index.py     # 扫描 md 生成索引
└── .github/workflows/build-index.yml   # 推送 md 后自动更新索引
```

## 写一篇新文章

在 `posts/` 下新建 `my-post.md`，顶部加上：

```markdown
---
title: 文章标题
date: 2026-12-01
category: 随笔
tags: [写作, 生活]
summary: 列表里显示的一句话摘要
---

正文……
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 否 | 不写取正文第一个 `#` 标题，再不行用文件名 |
| `date` | 否 | `2026-12-01`，不写取 git 提交日期 |
| `category` | 否 | 单分类，缺省「未分类」 |
| `tags` | 否 | 多标签，`[a, b]` 或换行 `- a` |
| `summary` | 否 | 不写自动取正文首段 |
| `draft` | 否 | `true` 时不显示 |

**发布方式**：GitHub 网页打开 `posts/` → `Add file` → `Upload files` → 拖入 md → Commit。
Action 会自动重新生成 `posts/index.json`，十几秒后刷新首页就能看到。

本地也可以手动生成：

```bash
python3 scripts/build_index.py
```

## 分类与标签

侧栏的「文章分类」「标签」两个卡片就是筛选按钮，数据来自索引，**不需要手动维护**——分类和标签是你写文章时填的，出现几次就会自动统计几次。

筛选结果写在 URL 里，可以分享：`index.html#cat=技术`、`index.html#tag=Markdown`。

## 改个人资料

全部在 `config.js`：

```js
window.SITE = {
  title: "小胡小胡",
  name: "小胡小胡",
  avatar: "assets/avatar.jpg",
  bio: "记录工具、代码与日常。",
  description: "写点能留下来的东西。",

  // 社交链接：普通链接写 url；公众号写 type: "qr" 指向二维码图片
  social: [
    { name: "X (Twitter)", icon: "x", url: "https://x.com/" },
    { name: "邮箱", icon: "mail", url: "mailto:htt@163.com" },
    { name: "微信公众号 · 小胡小胡", icon: "wechat", type: "qr",
      qr: "assets/wx-qr.png", note: "微信扫一扫，或长按识别关注" }
  ],

  // 自己的站点
  sites: [
    { name: "书签收藏", icon: "bookmark", url: "https://xhxh.vip/" },
    { name: "阅读记录", icon: "weread", url: "https://book.139t.cn/" },
    { name: "工具箱", icon: "toolbox", url: "https://139t.cn" },
    { name: "随手记", icon: "pen", url: "https://n.139t.cn" },
    { name: "字帖工坊", icon: "brush", url: "https://zitie.139t.cn/" },
    { name: "无限白板", icon: "board", url: "https://board.139t.cn/" },
    { name: "临时剪切板", icon: "clipboard", url: "https://note.139t.cn/" },
    { name: "万年历・倒数日・预约倒计时", icon: "calendar", url: "https://time.139t.cn/" }
  ]
};
```

- 头像：换掉 `assets/avatar.jpg`，或直接把 `avatar` 写成图片 URL。
- 社交图标支持：`x`、`mail`、`wechat`、`github`、`link`、`rss`。
- 公众号二维码：替换 `assets/wx-qr.png`（约 200×200 最清晰），点击「微信公众号」会弹出大图，手机端可长按识别。
- 「我的站点」三个入口在 `sites` 里增删即可，`icon` 可选 `bookmark`、`toolbox`、`pen`、`link`。

## 部署

### GitHub Pages

仓库 Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`。

### Cloudflare Pages

新建项目 → 连接这个仓库 → 框架预设选 `None` → 构建命令留空 → 输出目录 `/`。

两种方式都不需要构建步骤，推上去就是最新版本。

## 后台管理

打开 `/admin.html`（如 `https://huuuuu.com/admin.html` 或 `https://httcup.github.io/pro/admin.html`），用 GitHub 令牌登录后可以：

- 文章管理：新建、编辑、删除文章，也可以直接上传 `.md` 文件
- 一键置顶 / 取消置顶（写入 front matter 的 `pinned: true`，置顶文章排在列表最前），支持草稿
- 分类与标签：查看每个分类/标签的文章数，重命名或删除会批量更新所有相关文章
- 资料与站点：修改站名、签名、介绍、页脚，上传头像；增删改排序社交链接（微信二维码可换图）；增删改排序「我的站点」
- 改动会直接提交到 `httcup/pro` 仓库（文章走 `posts/*.md`，站点配置走 `config.js`），GitHub Action 随后重建 `posts/index.json`，约半分钟后前台生效

令牌要求：GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens，仓库只选 `httcup/pro`，权限 `Contents` 设为 Read and write。令牌只保存在你自己浏览器的 localStorage 里，不会提交到仓库。

## 一点说明

正文是在浏览器里渲染的（所以没有构建），对搜索引擎不算友好；个人博客够用。

样式、间距、配色都在 `assets/style.css` 顶部的变量里，改那几个值就能换整体气质。
