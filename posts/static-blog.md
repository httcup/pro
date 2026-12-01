---
title: 一个不用构建的静态博客是怎么跑起来的
date: 2026-11-26
category: 技术
tags: [前端, GitHub Pages, 静态站点]
summary: 没有 npm install，没有 build，改完 md 推上去就是内容。说一下这套东西的分工。
---

## 一句话结构

```
浏览器 → 读 posts/index.json（列表）
       → 读 posts/xxx.md（正文）→ marked 渲染
```

页面本身是静态的 HTML + CSS + JS，Markdown 在浏览器里解析。所以没有构建步骤，`git push` 之后 GitHub Pages 直接就是最新内容。

## 索引从哪来

浏览器要列出文章，就得知道有哪些文件。静态站点没法读目录，于是有一个 `posts/index.json`：

```json
{
  "count": 3,
  "categories": [{ "name": "技术", "count": 2 }],
  "posts": [
    { "slug": "hello", "title": "…", "date": "2026-12-01", "category": "随笔", "tags": ["写作"] }
  ]
}
```

它由 `scripts/build_index.py` 扫描 `posts/*.md` 生成，放在 GitHub Action 里跑：只要有 md 变动，就重新生成并提交一次。

换句话说，你只需要上传 `.md`，索引会自己跟上。

## 为什么不用现成的框架

Astro、Hexo、Hugo 都能做，而且更强大。但强大往往意味着依赖和版本问题：半年不动，回头再跑一次构建就报错。

这套东西的好处是**不会坏**：三个 HTML、一个 CSS、一个 JS，没有依赖。十年后打开还是能跑。

代价是 SEO 弱一些 —— 正文是 JS 渲染的。个人博客，能接受。

## 几个细节

- **深色模式**：`localStorage` 记住选择，图标跟着切；
- **筛选**：分类和标签写在 URL hash 里（`#cat=技术`），可以分享，也能前进后退；
- **图片**：文章里写相对路径，渲染时自动补成 `posts/` 前缀。

就这些。简单到没什么可维护的，这大概就是它最大的优点。
