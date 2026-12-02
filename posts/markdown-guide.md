---
title: 写文章的格式说明
date: 2026-11-18
category: 技术
tags: [Markdown, 使用说明]
summary: front matter 有哪些字段、目录怎么放、图片怎么写，都在这篇里。忘了就回来翻。
draft: true
---

## 一个文件就是一篇文章

在 `posts/` 下新建 `随便什么名字.md`，文件名会成为链接里的 `?p=`，建议用英文和短横线，比如 `my-first-post.md`。

## 开头的那段配置

文件最上面用两条 `---` 夹起来的部分叫 front matter：

```markdown
---
title: 文章标题
date: 2026-12-01
category: 随笔
tags: [写作, 生活]
summary: 列表里显示的一句话摘要
---

正文从这里开始。
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 否 | 不写就用正文第一个 `#` 标题 |
| `date` | 否 | `2026-12-01`，不写取 git 提交日期 |
| `category` | 否 | 只有一个分类，缺省是「未分类」 |
| `tags` | 否 | 可以有多个：`[a, b]` 或换行写 `- a` |
| `summary` | 否 | 列表里的摘要，不写自动取首段 |
| `draft` | 否 | `true` 时不出现在列表里 |

## 图片

两种都行：

```markdown
![](images/demo.jpg)          <!-- 放在 posts/images/ 下 -->
![说明](https://example.com/a.jpg)
```

第一种会把相对路径自动补成 `posts/images/demo.jpg`。

## 链接别的文章

直接写文件名，渲染时会自动转成文章页链接：

```markdown
[上一篇的说明](static-blog.md)
```

## 写完怎么发

在 GitHub 网页上打开 `posts/` → **Add file → Upload files** → 拖进去 → Commit。

等十几秒 Action 跑完，刷新首页就有了。
