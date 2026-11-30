# Carry 的个人网站

本地网站骨架：Home / Writing / Publications / About，中英双语。Publications 在两个语言版本中统一显示英文 APA 引用。暖灰米色背景、绿色辅助色，顶部右对齐导航。没有前端框架和第三方运行依赖，构建后是普通 HTML / CSS，可以放在 GitHub Pages 或 Netlify。

## 运行

Windows 上可以双击根目录的 `preview.cmd`。它会检查本地服务是否已经运行；没有运行时在后台启动，然后打开浏览器。支持已安装的 Node.js，也会尝试使用 Codex 自带的 Node.js。

这个入口不依赖聊天终端持续打开，但电脑重启或服务退出后仍需再次双击。它不会设置开机自启。运行日志保存在 `.preview/`，不会进入发布内容。

在已有 Node.js 的终端中，也可以用 `node scripts/start-preview.mjs` 启动后台预览。

若希望在终端中看到实时日志并用 Ctrl+C 停止，则使用下面的开发模式：

需要 Node.js 20 或更新版本。在项目目录打开终端：

```sh
node scripts/dev.mjs
```

打开 https://carrybio.netlify.app/en/ 。修改 `content/`、`src/`、`public/` 后会自动重新生成；刷新浏览器即可看到变化。按 Ctrl+C 停止。

预览在 `.preview/` 的独立临时目录构建，整站和内部链接检查通过后才切换到新版本。生成失败时继续显示上一版，手动构建或测试重写 `dist/` 也不会中断已打开的预览。

```sh
node scripts/build.mjs       # 生成 dist/
node --test tests/*.test.mjs # 检查链接、双语对应关系和内容转义
```

如果有 npm，也可以运行 `npm run dev` / `npm run build` / `npm test`。无需 npm install。

## 文件放在哪里

```text
content/                   你主要编辑的内容
  site.json                姓名、默认语言、社交链接
  publications.json        中英文共用的论文书目
  zh/                      中文内容
    home.json              首页左右两栏文案
    about.json             个人介绍
    posts/                 一篇文章一个 JSON 文件
  en/                      对应的英文内容，结构相同
src/
  components/              所有页面共享的导航、页脚、文章列表
  pages/                   各个页面的排版
  styles/main.css          字体、颜色、间距和响应式样式
  lib/                     公共内容处理函数
  i18n.mjs                 界面文字与网址规则
public/
  images/                  照片和文章图片
  favicon.svg              浏览器小图标
scripts/                   构建和本地预览
tests/                     基础检查
docs/content-guide.md      内容填写示例
dist/                      自动生成的成品，请勿手动编辑
```

## 从哪里开始填

1. 修改 `content/zh/home.json`：`title` 是左侧标题（数组中每项为一行），`intro` 是右侧说明，使用 `\n` 保留换行。页脚署名在 `content/site.json` 的 `footerName` 中修改。
2. 修改 `content/zh/about.json`：`intro` 是研究经历，使用 `\n` 保留换行，`outlook` 是末尾的一句话。英文内容在 `content/en/about.json`。
3. 参考 `docs/content-guide.md` 的文章格式，在 `posts/` 中新增自己的内容并填写日期。
4. 在英文目录补充对应翻译。暂时只写中文也可以。

当前 About 根据你提供的研究经历整理，Writing 已收录 8 篇传热学笔记及对应英文译文，以及 7 篇旧博客英文原稿和对应中文译文。示例文章已删除。

英文使用 Rethink Sans；中文页面使用 IBM Plex Sans 处理英文、Noto Sans SC 处理中文。按页面语言从 Google Fonts 加载对应字体；无法访问时仍有系统字体回退。后续可以改为本地托管字体。

英文模式的导航、标题、正文和论文引用统一使用 600 字重，由 `typography.css` 中的字重变量控制。

中英文排版分别定义在 `src/styles/typography.css`：英文正文 18px（长文行高约 28.8px）；中文正文 16px / 28px。四个栏目的左侧主标题统一为中英文 32px / 40px，Publications 的年份标题为 28px / 35px。文章页保留独立的标题尺度。实际使用 rem 单位，以尊重浏览器字号偏好。字号与行距变量独立于配色和布局。

论文数据和来源限制见 `docs/publications-sources.md`。旧的 `/zh/research/` 和 `/en/research/` 会转到对应的 Publications 页面。

## 发布说明

已附带 Netlify 部署配置：仓库根目录的 `netlify.toml` 指定 Node.js 22、构建命令 `node scripts/build.mjs` 和发布目录 `dist`。将源码放在 GitHub 仓库根目录后，由已连接的 Netlify 项目构建发布。此次仅准备本地配置，未修改远程仓库或线上站点。上传步骤和需要在 Netlify 确认的设置见 [部署说明](docs/netlify-deployment.md)。

`public/_redirects` 保留旧博客文章和目录的网址跳转。当前路径以 `/` 开始，若改用 GitHub Pages 的 `/repository/` 子路径，需要先增加 base-path 支持。

文章暂时使用结构化 JSON，支持段落、小标题、列表、引用、图片和代码块。没有富文本编辑器或 Markdown 解析器。内容与排版相互独立，后续可以接入 Markdown 或 CMS。
