# RGB spectral reconstruction article / RGB 光谱重建文章

Source / 原文: <https://mp.weixin.qq.com/s/KVtnYOiPbbyMiZPaMHuB0g>

Published by Carry on 2026-11-22 in 「迁移函数」. The Chinese article keeps the original wording, paragraph order, emphasis, captions, and references. Its 65 nonempty paragraphs/headings were compared directly with the source in the browser, with no textual differences after removing whitespace. The image of the equation is transcribed to LaTeX. The English copy is a full paragraph-by-paragraph translation.

作者 Carry，2026-11-22 发布于「迁移函数」。中文保留原文措辞、段落顺序、强调、图注和参考资料。已在浏览器中逐段核对全部 65 个非空段落及标题，忽略排版空白后无文字差异。公式图片改用同义 LaTeX 排版；英文为全文逐段翻译。

## Figures / 配图

The owner authorized removing their watermark and explicitly approved deterministic pixel processing. Removing the URL watermark parameter did not produce clean images. An AI editing trial was rejected because it changed experimental colors; no generated image is used on the website.

Five figures were extracted directly from the paper cited by the original article, preserving curves, labels, and experimental photographs. The sixth figure (the workflow schematic) retains its original pixels except for the watermark in its blank bottom-right margin. The original downloaded figures are archived in `original-images/`; the cited paper is `paper.pdf`. Final website images are in `public/images/spectral-reconstruction/`.

已获作者去除水印及使用局部像素处理的授权。下载链接的水印参数无效；图像编辑试稿因改变实验颜色被弃用，网站未使用生成式重绘图片。五张配图直接从原文引用的论文提取；流程图仅清除右下角空白边缘的水印，其余像素不变。下载原图保存在 `original-images/`，论文保存在 `paper.pdf`。

To reproduce the figure preparation / 重做配图处理（仅需本地创作工具，不增加网站依赖）：

```text
node scripts/download-wechat-spectral-images.mjs
python scripts/prepare-spectral-figures.py
node scripts/build.mjs
```

The Python step requires Pillow and `pdftoppm`. Ordinary website builds need only Node.js; prepared figures and HTML are already included.

Python 步骤需要 Pillow 和 `pdftoppm`。日常网站构建只需要 Node.js，成品配图与 HTML 已包含在项目中。
