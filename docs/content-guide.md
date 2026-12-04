# 填内容

所有 JSON 必须使用英文双引号，不支持注释或末尾多余的逗号。正文作为纯文本处理，不执行 HTML。

已迁入的传热学系列是一个例外：文章 JSON 的 `bodyFile` 指向同目录的 HTML 正文。构建时只允许标题、段落、列表、强调、页内链接和流程图容器等有限标签，禁止脚本及事件属性。日常新增文章仍可使用下方的纯文本 JSON 格式。迁移来源和维护方式见 `content/imports/heat-transfer/README.md`。

## 新文章

在 `content/zh/posts/` 新建 `my-first-post.json`：

```json
{
  "slug": "my-first-post",
  "translationKey": "my-first-post",
  "title": "我的第一篇文章",
  "summary": "一句话介绍这篇文章。",
  "date": "2026-11-29",
  "topic": "学习记录",
  "isExample": false,
  "sections": [
    { "paragraphs": ["第一段。", "第二段。"] },
    {
      "title": "一个小标题",
      "paragraphs": ["这一节的正文。"],
      "list": ["第一点", "第二点"],
      "quote": "一段引用。",
      "code": "print('hello')",
      "image": {
        "src": "/images/example.jpg",
        "alt": "描述图片内容，方便使用屏幕阅读器的读者",
        "caption": "图片说明"
      }
    }
  ]
}
```

只保留需要的字段即可。图片示例路径需要换成实际存在的文件。

`slug` 是网址的一部分，使用小写英文字母、数字和连字符。日期格式为 `YYYY-MM-DD`；日期为空时不显示日期。正式文章按日期从新到旧排列，示例放在最后。移除一篇文章，删除对应文件再构建即可。

未完成的文章可以设置 `"draft": true`：文章仍可通过网址预览，并显示草稿标记，但不进入文章列表或上一篇／下一篇导航，页面也标记为不索引。它不是私密页面，知道网址的人仍可访问。完成后移除该字段即可出现在列表中。PizzaExpress HDR 草稿使用 `"hdrComparison": true` 在正文中插入原始照片与编辑后照片的交互对比，控件沿用网站字体和配色。

每篇文章底部自动显示上一篇（更早）与下一篇（更新）的标题和链接，并保留当前界面语言。最早、最新的文章只显示存在的方向；同日发布的传热学笔记按系列编号衔接。新增文章后重新构建，导航会自动更新。

系列文章的共同开头说明放在 `content/series/`：例如 `heat-transfer.json` 的 `preface.zh` 和 `preface.en` 会分别显示在所有 `series: "heat-transfer"` 文章的标题下方，只需修改一处。

## 双语

在 `content/en/posts/` 创建英文版本。两篇文章的 `translationKey` 必须相同；`slug` 可以不同。语言按钮会打开对应的文章，而不是跳回首页。

暂时没有翻译时，另一个语言网址会保留原文，并明确提示暂无翻译。未翻译的文章不会混入另一语言的文章列表；可以通过原文的语言按钮访问。

导航栏目名保留英文 Home / Writing / Publications / About。Publications 的正文在两个语言版本中都使用英文，其余界面文字随语言切换。

## 论文

向共享的 `content/publications.json` 中的 `publications` 数组添加核对后的英文书目：

```json
{
  "year": 2026,
  "date": "2026-11-30",
  "title": "Article title in sentence case",
  "authors": [{ "given": "Ruikai", "family": "He" }],
  "journal": "Journal Title",
  "volume": "1",
  "issue": "1",
  "pages": "1-10",
  "articleNumber": ""
}
```

以上仅为结构示例，请替换成真实书目信息。系统按正式出版年份、日期倒序排列，并按年份分组；日期只有年月时可以填 `YYYY-MM`。采用文章编号的期刊填 `articleNumber`，没有页码则将 `pages` 留空。书目使用 APA 样式，按当前要求不显示、也不存储 DOI。

两个语言版本共享这一份书目，不需要翻译或维护两份。之后直接修改 `content/publications.json` 即可维护论文条目。来源与 Google Scholar 访问限制见 `docs/publications-sources.md`。

## 配色和排版

`src/styles/main.css` 顶部的变量集中控制背景、正文、辅助文字、绿色和分隔线颜色。公共导航与页脚在 `src/components/layout.mjs`，不需要每个页面分别修改。
