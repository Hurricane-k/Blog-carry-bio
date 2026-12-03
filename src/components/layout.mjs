import { escape } from '../lib/html.mjs';
import { messages, route } from '../i18n.mjs';
import { languageSwitcher } from './language-switcher.mjs';
import { footerLinks } from './footer-links.mjs';

export function layout({ lang, page, title, description, content, site, postSlugs, article }) {
  const t = messages[lang];
  const langHref = target => postSlugs ? route(target, `writing/${postSlugs[target]}`) : route(target, page || 'home');
  const pageUrl = page ? new URL(langHref(lang), site.url).href : null;
  const nav = Object.entries(t.nav).map(([key, label]) => `<a href="${route(lang, key)}"${page === key ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const fontFamilies = lang === 'zh'
    ? `family=IBM+Plex+Sans:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;600${page === 'publications' ? '&family=Rethink+Sans:wght@400;500;600' : ''}`
    : 'family=Rethink+Sans:wght@400;500;600';
  return `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#f3f1eb">
  <title>${escape(title)}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${escape(`https://fonts.googleapis.com/css2?${fontFamilies}&display=swap`)}">
  <link rel="stylesheet" href="/assets/styles/main.css">
  ${article?.whitePointExplorer ? '<link rel="stylesheet" href="/interactive/white-balance/explorer.css"><script type="module" src="/interactive/white-balance/explorer.js"></script>' : ''}
  ${article?.lensComparison ? '<script type="module" src="/interactive/lens-comparison.js"></script>' : ''}
  ${lang === 'en' && article ? '<link rel="stylesheet" href="/assets/styles/english-article.css">' : ''}
  <script src="/scripts/language-menu.js" defer></script>
  ${article?.hasMath || article?.hasDiagrams ? `<script src="/scripts/handout-renderers.js" defer></script>` : ''}
  ${article?.hasMath ? `<script src="/vendor/mathjax/tex-svg-full.js" defer></script>` : ''}
  ${article?.hasDiagrams ? `<script src="/vendor/mermaid/mermaid.min.js" defer></script>` : ''}
  ${site.languages.map(target => `<link rel="alternate" hreflang="${target === 'zh' ? 'zh-CN' : 'en'}" href="${langHref(target)}">`).join('\n  ')}
</head>
<body>
  <a class="skip-link" href="#main">${t.skip}</a>
  <header class="site-header"><div class="header-inner">
    <nav aria-label="${lang === 'zh' ? '主导航' : 'Main navigation'}">${nav}</nav>
    ${languageSwitcher({ lang, langHref })}
  </div></header>
  <main id="main" tabindex="-1" class="page-shell">${content}</main>
  <footer class="site-footer"><span>© ${new Date().getUTCFullYear()} ${escape(site.footerName || site.name)}</span><span>${t.footer}</span><div class="inline-links">${footerLinks(site.socialLinks, { pageUrl, lang })}</div></footer>
</body>
</html>`;
}
