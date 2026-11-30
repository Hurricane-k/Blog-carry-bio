export function languageSwitcher({ lang, langHref }) {
  const label = lang === 'zh' ? '选择语言' : 'Select language';
  return `<details class="language-switcher">
    <summary class="language-toggle" aria-label="${label}" title="${label}">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="9.5"/>
        <ellipse cx="12" cy="12" rx="4.5" ry="9.5"/>
        <path d="M2.5 12h19"/>
      </svg>
    </summary>
    <nav class="language-menu" aria-label="${label}">
      <a href="${langHref('en')}" lang="en" hreflang="en"${lang === 'en' ? ' aria-current="true"' : ''}>English</a>
      <a href="${langHref('zh')}" lang="zh-CN" hreflang="zh-CN"${lang === 'zh' ? ' aria-current="true"' : ''}>简体中文</a>
    </nav>
  </details>`;
}
