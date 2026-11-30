# 传热学笔记迁移记录

来源为 Carry 的旧博客 `https://carrybio.netlify.app/`，对应 `posts/blog1/` 至 `posts/blog8/`，原始发布日期为 2023 年 2 月 7 日至 19 日。

- `source/blog1.html` 至 `source/blog8.html`：旧站完整 HTML 存档，仅用于核对，不发布到网页。
- `manifest.json`：原始网址、日期、正文 SHA-256、公式及流程图数量。
- `en-1.json` 至 `en-8.json`：英文逐段译文；`{{0}}` 等占位符在导入时插回原始公式。
- 中文正文保存在 `content/zh/posts/heat-transfer-*.html`，与旧页面正文逐字节相同。
- 英文正文保存在 `content/en/posts/heat-transfer-*.html`，是迁移时新做的翻译；旧站没有独立英文译文。

日期、正文顺序、列表编号、强调、删除线、参考书目和全部数学表达式均保留。按后续要求，中文版文章标题译为“传热学笔记（1）”至“传热学笔记（8）”；原始英文标题保存在 `originalTitle`，英文版仍使用原始标题。没有修订原文的笔误、知识性表述或公式。英文译文忠实保留原文含义，可能沿用原文的技术问题。目录摘要是为新站列表编写的简短说明，不作为原文正文显示。

这 8 篇没有外链图片，共有 5 张 Mermaid 流程图；中文保留原图表源文，英文对应翻译图中标签。公式使用 MathJax 3.2.2，流程图使用 Mermaid 10.9.3，固定版本脚本和许可证位于 `public/vendor/`，不依赖旧站或第三方 CDN 才能显示。原文本身无法解析的公式会回退为原始 TeX，不会被静默修改。

重新生成这组文章：

```powershell
node scripts/import-heat-transfer.mjs
```

导入脚本只更新这组文章，不改其他内容。日常编辑可直接修改各语言的文章 HTML；如需日后重新导入，应同步修改英文译文 JSON 或保留编辑备份，避免覆盖。

仅在需要重新抓取旧站时运行 `node scripts/download-heat-transfer.mjs`。如需重新下载固定版本渲染库，运行 `node scripts/download-heat-transfer.mjs --renderers`。这两项需要联网，正常构建与导入不需要联网。
