import { escape } from '../lib/html.mjs';
import { apaCitation, sortPublications } from '../lib/publications.mjs';

export function publicationsPage({ data }) {
  const groups = new Map();
  for (const publication of sortPublications(data.publications)) {
    if (!groups.has(publication.year)) groups.set(publication.year, []);
    groups.get(publication.year).push(publication);
  }
  return `<div class="publications-page" lang="en">
    <section class="page-intro split"><h1>${escape(data.title)}</h1><p>${escape(data.intro)}</p></section>
    ${[...groups].map(([year, items]) => `<section class="split content-section" aria-labelledby="publications-${year}">
      <h2 id="publications-${year}">${year}</h2>
      <ol class="publication-list">${items.map(publication => `<li>${apaCitation(publication)}</li>`).join('')}</ol>
    </section>`).join('')}
  </div>`;
}
