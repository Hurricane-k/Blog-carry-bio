import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout } from '../src/components/layout.mjs';
import { homePage } from '../src/pages/home.mjs';
import { writingPage } from '../src/pages/writing.mjs';
import { publicationsPage } from '../src/pages/publications.mjs';
import { aboutPage } from '../src/pages/about.mjs';
import { postPage } from '../src/pages/post.mjs';
import { escape } from '../src/lib/html.mjs';
import { messages, route } from '../src/i18n.mjs';
import { validateArticleHtml } from '../src/lib/article-html.mjs';
import { renderMarkdown } from '../src/lib/markdown.mjs';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const dist = path.join(root, 'dist');
const readJSON = async file => JSON.parse(await fs.readFile(path.join(root, 'content', file), 'utf8'));
const validSlug = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

export async function loadContent() {
  const site = await readJSON('site.json');
  if (!site.languages.length || !site.languages.every(lang => ['zh', 'en'].includes(lang)) || !site.languages.includes(site.defaultLanguage)) throw new Error('Invalid language configuration.');
  if (new Set(site.languages).size !== site.languages.length) throw new Error('Duplicate language.');
  const content = {};
  const series = new Map();
  const publications = await readJSON('publications.json');
  for (const lang of site.languages) {
    const posts = [];
    for (const file of (await fs.readdir(path.join(root, 'content', lang, 'posts'))).filter(file => file.endsWith('.json')).sort()) {
      const post = await readJSON(`${lang}/posts/${file}`);
      if (!validSlug(post.slug) || !validSlug(post.translationKey)) throw new Error(`Invalid post slug or translationKey: ${file}`);
      if (!post.title || !post.summary || !Array.isArray(post.sections)) throw new Error(`Missing post content: ${file}`);
      if (post.date && (!/^\d{4}-\d{2}-\d{2}$/.test(post.date) || Number.isNaN(Date.parse(post.date)) || new Date(post.date).toISOString().slice(0, 10) !== post.date)) throw new Error(`Invalid date: ${file}`);
      if (posts.some(item => item.slug === post.slug || item.translationKey === post.translationKey)) throw new Error(`Duplicate post slug or translationKey: ${file}`);
      if (post.series) {
        if (!validSlug(post.series)) throw new Error(`Invalid series: ${file}`);
        if (!series.has(post.series)) {
          const metadata = await readJSON(`series/${post.series}.json`).catch(error => {
            if (error.code === 'ENOENT') return {};
            throw error;
          });
          series.set(post.series, metadata);
        }
        post.preface = series.get(post.series).preface?.[lang] || '';
        if (typeof post.preface !== 'string') throw new Error(`Invalid series preface: ${file}`);
      }
      if (post.bodyFile) {
        if (post.bodyFile !== `${post.slug}.html`) throw new Error(`Invalid article body path: ${file}`);
        post.bodyHtml = validateArticleHtml(await fs.readFile(path.join(root, 'content', lang, 'posts', post.bodyFile), 'utf8'));
      } else if (post.markdownSource) {
        if (post.markdownSource !== `${post.slug}.md`) throw new Error(`Invalid Markdown path: ${file}`);
        post.bodyHtml = validateArticleHtml(renderMarkdown(await fs.readFile(path.join(root, 'content', lang, 'posts', post.markdownSource), 'utf8')));
      }
      posts.push(post);
    }
    posts.sort((a, b) => Number(Boolean(a.isExample)) - Number(Boolean(b.isExample)) || (b.date || '').localeCompare(a.date || '') || (a.series && a.series === b.series ? b.seriesNumber - a.seriesNumber : 0));
    content[lang] = { home: await readJSON(`${lang}/home.json`), about: await readJSON(`${lang}/about.json`), publications, posts };
  }
  return { site, content };
}

export async function build({ outputDir = dist } = {}) {
  // Read and validate source before touching generated output.
  const { site, content } = await loadContent();
  const output = path.resolve(outputDir);
  const previewRoot = path.join(root, '.preview');
  const isPreviewBuild = path.dirname(output) === previewRoot && /^build-[a-z0-9-]+$/i.test(path.basename(output));
  if (output !== dist && !isPreviewBuild) throw new Error('Unsafe output path.');
  // Only generated output directories are allowed; source always stays outside them.
  await fs.rm(output, { recursive: true, force: true, maxRetries: 5, retryDelay: 80 });
  await fs.mkdir(output, { recursive: true });
  const write = async (url, html) => {
    const target = path.join(output, url, 'index.html');
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, html);
  };
  for (const lang of site.languages) {
    const data = content[lang];
    const t = messages[lang];
    const renderers = { home: homePage, writing: writingPage, publications: publicationsPage, about: aboutPage };
    for (const [page, render] of Object.entries(renderers)) {
      const pageData = data[page];
      const title = page === 'home' ? t.homeTitle : page === 'writing' ? t.writing : pageData.title;
      await write(route(lang, page), layout({ lang, page, site, title, description: pageData?.intro || t.writingIntro, content: render({ lang, data: pageData, posts: data.posts.filter(post => !post.draft), site }) }));
    }
    // Preserve bookmarks to the former Research section.
    await write(`/${lang}/research/`, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=/${lang}/publications/"><title>Publications</title></head><body><main id="main"><a href="/${lang}/publications/">Publications</a><a href="#main">${t.skip}</a></main></body></html>`);
  }
  // Generate an explicit original-language fallback for every untranslated article.
  const keys = [...new Set(Object.values(content).flatMap(data => data.posts.map(post => post.translationKey)))];
  for (const key of keys) {
    const versions = Object.fromEntries(site.languages.map(lang => [lang, content[lang].posts.find(post => post.translationKey === key)]));
    const originalLang = site.languages.find(lang => versions[lang]);
    const original = versions[originalLang];
    const postSlugs = Object.fromEntries(site.languages.map(lang => [lang, (versions[lang] || original).slug]));
    for (const lang of site.languages) {
      const post = versions[lang] || original;
      if (!versions[lang] && content[lang].posts.some(item => item.slug === post.slug)) throw new Error(`Fallback URL collision: ${lang}/${post.slug}`);
      const navigationPosts = (versions[lang] ? content[lang].posts : content[originalLang].posts.map(item => content[lang].posts.find(translated => translated.translationKey === item.translationKey) || item)).filter(item => !item.draft);
      await write(route(lang, `writing/${post.slug}`), layout({ lang, page: 'writing', site, postSlugs, title: post.title, description: post.summary, article: post, content: postPage({ lang, post, posts: navigationPosts, originalLanguage: versions[lang] ? null : originalLang === 'zh' ? 'zh-CN' : 'en' }) }));
    }
  }
  await fs.cp(path.join(root, 'public'), output, { recursive: true, filter: file => !file.endsWith('README.md') });
  await fs.mkdir(path.join(output, 'assets', 'styles'), { recursive: true });
  await fs.cp(path.join(root, 'src', 'styles'), path.join(output, 'assets', 'styles'), { recursive: true });
  await fs.writeFile(path.join(output, 'index.html'), `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=/${site.defaultLanguage}/"><title>${escape(messages[site.defaultLanguage].homeTitle)}</title></head><body><p><a href="/zh/">中文</a> / <a href="/en/">English</a></p></body></html>`);
  await fs.writeFile(path.join(output, '404.html'), layout({ lang: site.defaultLanguage, page: null, site, title: '404', description: 'Page not found', content: '<section class="not-found"><h1>404</h1><p>这一页还不存在。<br>This page does not exist.</p><a href="/zh/">返回首页</a> / <a href="/en/">Home</a></section>' }));
  console.log(`Built ${site.languages.length} languages and ${keys.length} articles into ${path.relative(root, output)}/.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--output')) throw new Error('Usage: node scripts/build.mjs [--output generated-directory]');
  await build(args.length ? { outputDir: args[1] } : {});
}
