import { escape } from '../lib/html.mjs';

export function homePage({ data }) {
  return `<section class="home-intro" aria-labelledby="home-title">
    <div class="split intro-grid"><h1 id="home-title">${data.title.map(line => `<span>${escape(line)}</span>`).join('')}</h1>
      <div class="intro-copy"><p>${escape(data.intro)}</p></div></div>
  </section>${data.station ? `
  <section class="home-section split" aria-labelledby="home-station-title">
    <h2 id="home-station-title">${escape(data.station.title)}</h2>
    <div class="intro-copy"><p>${escape(data.station.intro)}</p></div>
  </section>` : ''}`;
}
