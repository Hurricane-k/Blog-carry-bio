# 旧博客其余文章迁移

从 `https://carrybio.netlify.app/` 的三页目录核对并迁入 7 篇英文原稿（`blog9`–`blog15`，2023-02-25 至 2023-04-13）。传热学系列已存在，此次不重新导入。

- `source/` 保存原始页面和目录；它们不放入发布目录。
- `catalog.json` 是旧站文章清单，`posts.json` 定义新网址、中文标题和双语目录摘要。
- `zh-blog*.json` 是按原文内容块对应的中文翻译。`{{0}}` 等占位符保护公式和代码；`null` 保留数字、书目信息或专有名词。
- `assets.json` 保存 36 张原始图片的来源、本地网址、字节数与 SHA-256；原图保存在 `public/images/legacy-blog/`，两个语言版本共用。图片内的英文文字保留。
- `manifest.json` 保存正文校验值、日期、标题、公式、代码与图表数量。
- 两种语言的开头说明统一在 `content/series/legacy-english.json` 维护。

英文正文的所有措辞、拼写、代码与公式都保留，没有润色。仅将图片改为本地路径、补充图片辅助标签，并给旧 HTML 中未加引号的 `align`／`color` 属性加引号，以适配新站。中文翻译覆盖正文、章节标题、表格标签及可编辑流程图，参考文献的原始书目信息保留。

正文沿用旧稿中的技术描述、当时的软件版本及链接。原稿中参数化设计的一个链接为空，仍按原样保留；本次没有替作者修订历史内容。

重新生成这 7 篇文章：

```powershell
node scripts/import-legacy-blog.mjs
```

此命令不会改动传热学文章。日常可直接编辑各语言 `posts/` 中的 HTML 和 JSON；若之后重新运行导入脚本，应先同步修改迁移源文件或备份手动编辑。

重新抓取目录与原稿用 `node scripts/download-legacy-blog.mjs`，重新下载图片用 `node scripts/download-legacy-assets.mjs`，只有这两项需要联网。正常导入与构建不需要联网。
