import { escape } from '../lib/html.mjs';
import { messages, route } from '../i18n.mjs';
import { languageSwitcher } from './language-switcher.mjs';
import { footerLinks } from './footer-links.mjs';

const navFonts = {
  zh: '/fonts/ibm-plex-sans/zYXzKVElMYYaJe8bpLHnCwDKr932-G7dytD-Dmu1syxeKYY.woff2',
  en: '/fonts/rethink-sans/AMOWz4SDuXOMCPfdoglY9JQEVFi3.woff2'
};

export function layout({ lang, page, title, description, content, site, postSlugs, article }) {
  const t = messages[lang];
  const langHref = target => postSlugs ? route(target, `writing/${postSlugs[target]}`) : route(target, page || 'home');
  const pageUrl = page ? new URL(langHref(lang), site.url).href : null;
  const nav = Object.entries(t.nav).map(([key, label]) => `<a href="${route(lang, key)}"${page === key ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="${lang === 'zh' ? 'zh-CN' : 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  ${article?.draft ? '<meta name="robots" content="noindex, nofollow">' : ''}
  <meta name="theme-color" content="#ffffff">
  <title>${escape(title)}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="${navFonts[lang]}" as="font" type="font/woff2" crossorigin>
  <style>
    #page-loader { position: fixed; inset: 0; z-index: 1000; display: grid; place-content: center; justify-items: center; gap: 1rem; background: #ffffff; color: #626962; font: 1rem/1.5 system-ui, sans-serif; }
    #page-loader[hidden] { display: none; }
    #page-loader img { display: block; width: min(240px, 60vw, 50vh); height: auto; image-rendering: pixelated; }
    #page-loader .loading-dots span { display: inline-block; animation: loading-bounce .9s ease-in-out infinite; }
    #page-loader .loading-dots span:nth-child(2) { animation-delay: .15s; }
    #page-loader .loading-dots span:nth-child(3) { animation-delay: .3s; }
    @keyframes loading-bounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-.35em); } }
    @media print { #page-loader { display: none; } }
  </style>
  <link rel="stylesheet" href="/fonts/site-fonts.css">
  <link rel="stylesheet" href="/assets/styles/main.css">
  <script type="speculationrules">
    { "prerender": [{ "where": { "selector_matches": ":is(.site-header nav, .post-list, .post-navigation) a[href^='/']:not([aria-current='page'])" }, "eagerness": "moderate" }] }
  </script>
  ${article?.whitePointExplorer ? '<link rel="stylesheet" href="/interactive/white-balance/explorer.css"><script type="module" src="/interactive/white-balance/explorer.js"></script>' : ''}
  ${article?.lensComparison ? '<script type="module" src="/interactive/lens-comparison.js"></script>' : ''}
  ${article?.hdrComparison ? '<link rel="stylesheet" href="/interactive/hdr-comparison/comparison.css"><script type="module" src="/interactive/hdr-comparison/assembly.js"></script><script src="/interactive/hdr-comparison/comparison.js" defer></script>' : ''}
  ${lang === 'en' && article ? '<link rel="stylesheet" href="/assets/styles/english-article.css">' : ''}
  <script src="/scripts/language-menu.js" defer></script>
  ${article?.hasMath || article?.hasDiagrams ? `<script src="/scripts/handout-renderers.js" defer></script>` : ''}
  ${article?.hasMath ? `<script src="/vendor/mathjax/tex-svg-full.js" defer></script>` : ''}
  ${article?.hasDiagrams ? `<script src="/vendor/mermaid/mermaid.min.js" defer></script>` : ''}
  ${site.languages.map(target => `<link rel="alternate" hreflang="${target === 'zh' ? 'zh-CN' : 'en'}" href="${langHref(target)}">`).join('\n  ')}
</head>
<body>
  <div id="page-loader" hidden role="status" aria-live="polite">
    <img data-src="/images/avatar/coffee-loop.webp" width="256" height="256" alt="" fetchpriority="high">
    <span aria-label="loading...">loading<span class="loading-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span></span>
  </div>
  <script>
    (() => {
      const loader = document.getElementById('page-loader');
      try {
        if (sessionStorage.getItem('site-loader-seen')) return;
        sessionStorage.setItem('site-loader-seen', '1');
      } catch {
        return;
      }
      if (document.readyState === 'complete') return;
      const dismiss = () => {
        loader.hidden = true;
        clearTimeout(timeout);
      };
      const timeout = setTimeout(dismiss, 10000);
      loader.hidden = false;
      window.addEventListener('load', dismiss, { once: true });
      window.addEventListener('pageshow', dismiss, { once: true });
      const image = loader.querySelector('img');
      image.addEventListener('error', dismiss, { once: true });
      image.src = image.dataset.src;
    })();
  </script>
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
