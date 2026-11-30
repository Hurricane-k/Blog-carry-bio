# 上传到 GitHub，再由 Netlify 发布

项目已附带根目录 `netlify.toml`，配置如下：

| 项目 | 值 |
| --- | --- |
| Base directory | `.`（仓库根目录） |
| Build command | `node scripts/build.mjs` |
| Publish directory | `dist` |
| Node.js | `22` |

文件配置会覆盖 Netlify 界面中相同的构建设置。不需要再运行 Hugo，也不需要上传构建后的 `dist/`。Netlify 会从源码重新生成网页。

## 替换仓库内容

1. 保留 `Hurricane-k/Blog-carry-bio` 仓库本身，用新项目文件替换其中的旧 Hugo 文件。新源码和 `netlify.toml` 应放在仓库根目录，不要再套一层 `personal_website/` 文件夹。
2. 上传以下目录及文件：

   ```text
   content/
   docs/
   public/
   scripts/
   src/
   tests/
   .gitignore
   netlify.toml
   package.json
   preview.cmd
   README.md
   ```

   不需要上传 `.preview/`、`dist/`、`node_modules/` 或 `release/`。旧仓库根目录的 Hugo `config.toml`、`themes/`、`layouts/`、`archetypes/` 等由新项目替换；`public/` 使用新项目提供的版本。

3. 将替换后的内容提交到 `main`。如使用 GitHub 网页上传，文件过多时可以分批提交；全部上传完成后，在 Netlify 重新部署最后一次提交。上传包必须先解压，不能只把 ZIP 文件放进仓库。

根目录文件很多时，推荐通过 Git 提交整个项目，而不是逐个上传。

## Netlify 端的一次确认

配置文件不能替你创建账户或连接仓库。这里尚未登录 Netlify，也没有修改线上站点。上传后在原 Netlify 项目中确认：

- 连接的仓库是 `Hurricane-k/Blog-carry-bio`。
- Production branch 是 `main`，自动构建已启用。
- 构建日志显示运行 `node scripts/build.mjs`，而不是旧的 Hugo 命令。
- 发布目录是 `dist`；项目应使用支持 Node.js 22 的构建镜像。如果仍保留非常旧的镜像，需要在 Netlify 项目配置中更新。

如果仓库原本已经正确连接且自动构建开启，提交后会触发构建。以 Netlify 显示发布成功为准，再访问 `https://carrybio.netlify.app/`。若之前暂停过构建，需要先恢复，或手动触发一次部署。

## 旧链接

`public/_redirects` 会复制到 `dist/_redirects`。原来的 15 个 `/posts/blogN/` 文章网址会以 HTTP 301 跳转到对应新文章：英文手稿跳到英文版，传热学手稿跳到中文版。旧目录页、About 和 Publications 也有对应跳转。

其他不存在的网址仍会显示真正的 404，不使用把所有网址都转成首页的规则。

## 发布后检查

访问首页、中英文 Writing、About、任意文章的图片和公式，并点击语言切换。最后测试一个旧网址，例如 `/posts/blog15/`。这些跳转由 Netlify 执行，普通本地预览服务不处理 `_redirects`。

GitHub Pages 项目子路径尚未适配；本配置用于 Netlify 站点根目录。

参考：[Netlify 文件配置](https://docs.netlify.com/build/configure-builds/file-based-configuration/)、[Node.js 版本](https://docs.netlify.com/build/configure-builds/manage-dependencies/)、[重定向规则](https://docs.netlify.com/manage/routing/redirects/overview/)。
