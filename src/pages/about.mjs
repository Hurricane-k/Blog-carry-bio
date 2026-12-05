import { escape } from '../lib/html.mjs';

export function aboutPage({ lang, data }) {
  const intro = escape(data.intro).replace(/\bcolor science\b|色彩科学/gi, keyword => `<span class="rainbow-keyword">${keyword}</span>`);
  const updateDate = new Intl.DateTimeFormat('en-US', { month: '2-digit', day: '2-digit', year: 'numeric', timeZone: 'UTC' });
  return `<section class="page-intro split"><h1>${escape(data.title)}</h1>
    <div class="about-copy">
      <p>${intro}</p>
      <p lang="${escape(data.outlookLanguage || (lang === 'zh' ? 'zh-CN' : 'en'))}">${escape(data.outlook)}</p>
    </div>
  </section>${data.updates?.entries?.length ? `
  <section class="about-updates split" aria-labelledby="about-updates-title">
    <h2 id="about-updates-title"${data.updates.titleLanguage ? ` lang="${escape(data.updates.titleLanguage)}"` : ''}>${escape(data.updates.title)}</h2>
    <ol class="update-list" tabindex="0" aria-label="${lang === 'zh' ? '更新记录，可上下滚动查看' : 'Updates; scroll to see more'}">${data.updates.entries.map(entry => `<li${entry.language ? ` lang="${escape(entry.language)}"` : ''}><time datetime="${escape(entry.date)}" lang="en">${updateDate.format(new Date(`${entry.date}T00:00:00Z`))}</time><p>${escape(entry.text)}${entry.title ? ` “<strong>${escape(entry.title)}</strong>”` : ''}</p></li>`).join('')}</ol>
  </section>` : ''}`;
}
