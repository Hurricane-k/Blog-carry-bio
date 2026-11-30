# Carry’s personal website · Carry 的个人网站

[English](#english) · [简体中文](#简体中文)

## English

A bilingual personal website combining writing, research publications, and an introduction, with four sections: **Home / Writing / Publications / About**. Publications use the same English APA-style bibliography in both languages. The design uses a warm gray-beige background, green accents, and navigation aligned to the top right.

The site uses a small Node.js static generator without a frontend framework. No package installation is required. The generated site consists of static HTML, CSS, JavaScript, and images. MathJax and Mermaid are bundled locally to render article formulas and diagrams.

### Run locally

Requires **Node.js 20 or later**. Netlify is configured to use Node.js 22.

On Windows, double-click `preview.cmd`. It reuses an existing local preview or starts one in the background, then opens the browser. It uses an installed Node.js runtime, or attempts to locate the runtime bundled with Codex.

Alternatively, start the background preview from a terminal in the project root:

```sh
node scripts/start-preview.mjs
```

The background preview does not require the chat terminal to remain open. Start it again after restarting the computer or if the service exits. It does not enable automatic startup. Logs are stored in `.preview/` and are excluded from deployment.

To keep build logs in the terminal and stop the server with Ctrl+C:

```sh
node scripts/dev.mjs
```

Open [the local preview](http://127.0.0.1:4321/). Changes to `content/`, `src/`, or `public/` trigger a rebuild; refresh the browser to see them.

Preview builds use separate temporary directories inside `.preview/`. A new version replaces the current preview only after the build and internal-link checks succeed. A failed rebuild keeps the previous version available, and rebuilding `dist/` manually does not interrupt the preview.

```sh
node scripts/build.mjs        # Generate dist/
node --test tests/*.test.mjs  # Check content, links, translations, and preview behavior
```

If npm is available, `npm run dev`, `npm run build`, and `npm test` are also supported. There is no need to run `npm install`.

### Project structure

```text
content/
  site.json                 Site identity, default language, and social links
  publications.json         Shared English publication bibliography
  series/                   Shared manuscript notes for article series
  imports/                  Archived sources and translation records
  zh/
    home.json               Homepage text and the Base station section
    about.json              Introduction and update timeline
    posts/                  Article metadata (JSON) and imported bodies (HTML)
  en/                       English content with the same structure
src/
  components/               Shared navigation, footer, and article navigation
  pages/                    Page templates
  styles/                   Typography, colors, layout, and responsive styles
  lib/                      Shared content utilities
  i18n.mjs                  Interface text and route helpers
public/
  images/                   Article images and other pictures
  vendor/                   Local MathJax and Mermaid libraries and licenses
  _redirects                Netlify redirects for old blog URLs
scripts/                    Build, preview, and migration scripts
tests/                      Automated checks
docs/                       Content and deployment guides
netlify.toml                Netlify build configuration
dist/                       Generated output; do not edit manually
```

### Edit content

1. Edit `content/zh/home.json` and `content/en/home.json`. Each item in the `title` array is one heading line; `intro` preserves line breaks written as `\n`. The `station` object supplies the second homepage section. Change the footer name through `footerName` in `content/site.json`.
2. Edit the corresponding `about.json` files for the research introduction (`intro`), closing sentence (`outlook`), and dated entries in `updates.entries`.
3. Add articles under each language’s `posts/` directory using the format in the [content guide](docs/content-guide.md). Use the same `translationKey` for matching language versions. Articles can be written in one language first; the other-language URL displays an explicit original-language fallback until a translation is available.
4. Maintain shared opening notes for article series in `content/series/` and social links in `content/site.json`.

Writing currently contains **8 Chinese heat-transfer handouts with English translations**, plus **7 original English blog posts with Chinese translations**. Example articles have been removed. Imported articles retain their original dates, code, and formulas; original images are stored locally. See the [heat-transfer migration record](content/imports/heat-transfer/README.md) and [other blog migration record](content/imports/legacy-blog/README.md).

New articles can use structured JSON for paragraphs, headings, lists, quotations, images, and code. Imported articles use an accompanying HTML body with a restricted set of allowed tags and attributes. There is currently no rich-text editor or Markdown parser. Each article automatically links to the previous (older) and next (newer) article in the current language; the earliest and latest entries show only the available direction.

Update `content/publications.json` to maintain the shared bibliography. Entries are grouped by year, newest first, and do not include DOI identifiers. See the [publication sources](docs/publications-sources.md) for source details and verification limits. The former `/zh/research/` and `/en/research/` routes redirect to Publications.

### Typography and appearance

English pages use **Rethink Sans**. Chinese pages use **IBM Plex Sans** for Latin text and **Noto Sans SC** for Chinese. Fonts load from Google Fonts, with system-font fallbacks when unavailable. They can be hosted locally in a future update.

Language-specific typography is defined in `src/styles/typography.css`:

| Setting | English | Chinese |
| --- | --- | --- |
| Body text / line height | 18px / approximately 28.8px | 16px / 28px |
| Main left-column heading / line height | 32px / 40px | 32px / 40px |
| Publication year / line height | 28px / 35px | 28px / 35px |

English navigation, headings, body text, and citations use font weight 600. Article titles have their own size scale. Actual CSS sizes use `rem` to respect browser font preferences. Colors and layout are defined separately in `src/styles/main.css`.

### Deploy

The root `netlify.toml` configures:

| Netlify setting | Value |
| --- | --- |
| Base directory | `.` — repository root |
| Build command | `node scripts/build.mjs` |
| Publish directory | `dist` |
| Node.js | `22` |

Upload the source files to the repository root, with `netlify.toml` beside `package.json`. Do not upload `.preview/`, `node_modules/`, `release/`, or generated `dist/`; Netlify builds `dist/` itself. A Netlify project must be connected to the repository and deployment branch, with automatic builds enabled. Preparing these files does not itself configure the account connection or publish the site.

The [deployment guide](docs/netlify-deployment.md) explains replacing the old Hugo source and checking the Netlify settings. `public/_redirects` preserves old article and index URLs.

The site currently assumes hosting at the domain root, as on Netlify. Deploying to a GitHub Pages project path such as `/repository/` requires additional base-path support.

## 简体中文

一个把博客、研究论文和个人介绍放在一起的中英双语网站，包含 **Home / Writing / Publications / About** 四个栏目。Publications 在两个语言版本中统一显示英文 APA 样式书目。暖灰米色背景、绿色辅助色，顶部右对齐导航。

网站使用小型 Node.js 静态生成器，没有前端框架，不需要安装 npm 依赖。构建结果是静态 HTML、CSS、JavaScript 和图片。文章公式与图表使用本地提供的 MathJax 和 Mermaid 渲染。

### 本地运行

Windows 上可以双击根目录的 `preview.cmd`。它会检查本地服务是否已经运行；没有运行时在后台启动，然后打开浏览器。支持已安装的 Node.js，也会尝试使用 Codex 自带的 Node.js。

这个入口不依赖聊天终端持续打开，但电脑重启或服务退出后仍需再次双击。它不会设置开机自启。运行日志保存在 `.preview/`，不会进入发布内容。

在已有 Node.js 的终端中，也可以用 `node scripts/start-preview.mjs` 启动后台预览。

若希望在终端中看到实时日志并用 Ctrl+C 停止，则使用下面的开发模式：

需要 Node.js 20 或更新版本，Netlify 已配置使用 Node.js 22。在项目目录打开终端：

```sh
node scripts/dev.mjs
```

打开[本地预览](http://127.0.0.1:4321/)。修改 `content/`、`src/`、`public/` 后会自动重新生成；刷新浏览器即可看到变化。按 Ctrl+C 停止。

预览在 `.preview/` 的独立临时目录构建，整站和内部链接检查通过后才切换到新版本。生成失败时继续显示上一版，手动构建或测试重写 `dist/` 也不会中断已打开的预览。

```sh
node scripts/build.mjs       # 生成 dist/
node --test tests/*.test.mjs # 检查链接、双语对应关系和内容转义
```

如果有 npm，也可以运行 `npm run dev` / `npm run build` / `npm test`。无需 npm install。

### 项目结构

```text
content/                   你主要编辑的内容
  site.json                姓名、默认语言、社交链接
  publications.json        中英文共用的论文书目
  series/                   系列文章共用的手稿说明
  imports/                  原稿存档和翻译记录
  zh/                      中文内容
    home.json              首页文案及“基站”区块
    about.json             个人介绍及更新时间线
    posts/                 文章元数据（JSON）与迁移正文（HTML）
  en/                      对应的英文内容，结构相同
src/
  components/              所有页面共享的导航、页脚、文章列表
  pages/                   各个页面的排版
  styles/main.css          字体、颜色、间距和响应式样式
  lib/                     公共内容处理函数
  i18n.mjs                 界面文字与网址规则
public/
  images/                  照片和文章图片
  vendor/                   本地 MathJax、Mermaid 及其许可证
  _redirects                旧博客网址的 Netlify 跳转规则
  favicon.svg              浏览器小图标
scripts/                   构建和本地预览
tests/                     基础检查
docs/content-guide.md      内容填写示例
netlify.toml               Netlify 构建配置
dist/                      自动生成的成品，请勿手动编辑
```

### 修改内容

1. 修改 `content/zh/home.json`：`title` 是左侧标题（数组中每项为一行），`intro` 是右侧说明，使用 `\n` 保留换行；`station` 控制首页第二段内容。页脚署名在 `content/site.json` 的 `footerName` 中修改。英文内容在 `content/en/home.json`。
2. 修改 `content/zh/about.json`：`intro` 是研究经历，使用 `\n` 保留换行；`outlook` 是末尾的一句话；`updates.entries` 是带日期的更新记录。英文内容在 `content/en/about.json`。
3. 参考 `docs/content-guide.md` 的文章格式，在 `posts/` 中新增自己的内容并填写日期。
4. 在英文目录补充对应翻译，使用相同的 `translationKey`。暂时只写中文也可以；另一语言的网址会明确提示并保留原文，直到补上译文。系列文章共用的开头说明在 `content/series/` 中维护，社交链接在 `content/site.json` 中维护。

当前 About 根据你提供的研究经历整理，Writing 已收录 8 篇传热学笔记及对应英文译文，以及 7 篇旧博客英文原稿和对应中文译文。示例文章已删除。

迁入文章保留原始日期、代码与公式，原图保存在本地。详情见[传热学迁移记录](content/imports/heat-transfer/README.md)和[其他博客迁移记录](content/imports/legacy-blog/README.md)。每篇文章底部自动显示当前语言的上一篇（更早）和下一篇（更新）；首尾文章只显示存在的方向。

新文章可使用结构化 JSON，支持段落、小标题、列表、引用、图片和代码块。迁入文章使用配套 HTML 正文，只允许有限的标签和属性。目前没有富文本编辑器或 Markdown 解析器。

### 字体和外观

英文使用 Rethink Sans；中文页面使用 IBM Plex Sans 处理英文、Noto Sans SC 处理中文。按页面语言从 Google Fonts 加载对应字体；无法访问时仍有系统字体回退。后续可以改为本地托管字体。

英文模式的导航、标题、正文和论文引用统一使用 600 字重，由 `typography.css` 中的字重变量控制。

中英文排版分别定义在 `src/styles/typography.css`：英文正文 18px（长文行高约 28.8px）；中文正文 16px / 28px。四个栏目的左侧主标题统一为中英文 32px / 40px，Publications 的年份标题为 28px / 35px。文章页保留独立的标题尺度。实际使用 rem 单位，以尊重浏览器字号偏好。字号与行距变量独立于配色和布局。

论文书目在 `content/publications.json` 中维护，按年份从新到旧分组，不包含 DOI。来源和核验限制见[论文来源说明](docs/publications-sources.md)。旧的 `/zh/research/` 和 `/en/research/` 会转到对应的 Publications 页面。

### 部署

仓库根目录的 `netlify.toml` 指定 Node.js 22、构建命令 `node scripts/build.mjs` 和发布目录 `dist`。将源码放在仓库根目录，让 `netlify.toml` 与 `package.json` 位于同一层。不需要上传 `.preview/`、`node_modules/`、`release/` 或生成的 `dist/`，Netlify 会自行构建 `dist/`。

Netlify 项目还需要连接到相应仓库和部署分支，并启用自动构建。准备这些文件本身不会完成账户关联或发布网站。上传步骤和需要检查的 Netlify 设置见[部署指南](docs/netlify-deployment.md)。

`public/_redirects` 保留旧博客文章和目录的网址跳转。当前路径以 `/` 开始，若改用 GitHub Pages 的 `/repository/` 子路径，需要先增加 base-path 支持。

