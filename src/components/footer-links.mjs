import { escape, safeUrl } from '../lib/html.mjs';

const githubIcon = `<svg viewBox="0 0 16 16" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false">
  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
</svg>`;

const emailIcon = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
  <rect x="3" y="5" width="18" height="14" rx="2"/>
  <path d="m3 7 9 6 9-6"/>
</svg>`;

const linkedinIcon = `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false">
  <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/>
  <circle cx="7.5" cy="7.5" r="1.2"/>
  <path d="M6.5 10.5h2V18h-2zm4 0h2v1c.6-.8 1.3-1.2 2.3-1.2 2.1 0 2.7 1.3 2.7 3.3V18h-2v-4c0-1.2-.3-1.9-1.4-1.9-1.1 0-1.6.8-1.6 2V18h-2Z"/>
</svg>`;

export function footerLinks(links, { pageUrl, lang }) {
  const socialLinks = links.map(link => {
    const icon = link.icon === 'github' ? githubIcon : link.icon === 'email' ? emailIcon : null;
    return icon
      ? `<a class="footer-icon-link" href="${safeUrl(link.url)}" aria-label="${escape(link.label)}" title="${escape(link.label)}">${icon}</a>`
      : `<a href="${safeUrl(link.url)}">${escape(link.label)}</a>`;
  }).join('');
  const label = lang === 'zh' ? '分享到 LinkedIn' : 'Share on LinkedIn';
  const share = pageUrl ? `<a class="footer-icon-link linkedin-share" href="${safeUrl(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`)}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}">${linkedinIcon}</a>` : '';
  return socialLinks + share;
}
