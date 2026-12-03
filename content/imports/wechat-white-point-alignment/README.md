# 微信文章转换记录

原文：[论文速读 | 一切换镜头，照片颜色就变了？是白平衡的锅吗？](https://mp.weixin.qq.com/s/IOE0Pmjaxih0USlPKOWhzA)，作者 Carry，公众号「迁移函数」，发表于 2026-11-21。

`source.json` 记录原文、论文、演示代码和微信图片的来源。首图的交互对比使用作者提供的 DJI 主摄全图和 3× 长焦原图。网站使用论文图 7 的无水印光谱图。文末使用两组 DJI 原图，左列为裁切后的主摄图，右列可在白点对齐前后的 3× 长焦图之间切换。

中英文可编辑稿分别为：

- `content/zh/posts/multi-camera-white-point-alignment.md`
- `content/en/posts/multi-camera-white-point-alignment.md`

公式使用 Markdown 常见的 LaTeX 分隔符：行内 `$…$`，独立公式 `$$…$$`。原文的行向量右乘矩阵方向保留，没有补充最小二乘推导、角误差公式或公式编号。

按作者明确要求，中文开头那处不完整的句子保持原样，英文作直译，没有补全缺失的论述。转换矩阵段落中的重复 M 也保留。

网站继续使用已有 HTML 文章格式，没有为本篇引入通用 Markdown 框架。编辑 Markdown 后，运行这篇文章专用的转换脚本，再正常构建：

```sh
node scripts/import-wechat-white-point.mjs
node scripts/build.mjs
```

脚本只处理本篇使用的标题、段落、链接、图片、加粗和公式。生成的 JSON/HTML 与 Markdown 一起提交；Netlify 的正常构建直接读取 JSON/HTML。图片路径按网站根目录编写，本地 Markdown 编辑器如果不显示图片，可在网站预览中核对。
