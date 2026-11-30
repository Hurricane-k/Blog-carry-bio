import { escape } from './html.mjs';

export function apaAuthors(authors) {
  const names = authors.map(({ given, family }) => {
    const initials = given.trim().split(/\s+/).map(word => word.split('-').map(part => `${part[0]}.`).join('-')).join(' ');
    return `${family}, ${initials}`;
  });
  if (names.length === 1) return names[0];
  if (names.length === 2) return names.join(', & ');
  if (names.length > 20) return `${names.slice(0, 19).join(', ')}, … ${names.at(-1)}`;
  return `${names.slice(0, -1).join(', ')}, & ${names.at(-1)}`;
}

export function sortPublications(publications) {
  return [...publications].sort((a, b) => b.year - a.year || b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export function apaCitation(p) {
  const title = /[.!?]$/.test(p.title) ? p.title : `${p.title}.`;
  const volume = p.volume ? `, <em>${escape(p.volume)}</em>${p.issue ? `(${escape(p.issue)})` : ''}` : '';
  const location = p.articleNumber ? `Article ${p.articleNumber}` : p.pages.replace(/(\d)-(\d)/g, '$1–$2');
  return `${escape(apaAuthors(p.authors))} (${escape(p.year)}). ${escape(title)} <em>${escape(p.journal)}</em>${volume}${location ? `, ${escape(location)}` : ''}.`;
}
