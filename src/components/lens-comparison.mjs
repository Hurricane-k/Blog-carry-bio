const labels = {
  en: {
    main: 'Main camera',
    telephoto: '3× telephoto',
    zoom: 'Main-camera zoom',
    full: 'Full view',
    matched: 'Match telephoto view',
    cropped: 'Main camera (cropped)',
    align: 'Align telephoto white point',
    before: 'Before alignment',
    after: 'After alignment'
  },
  zh: {
    main: '主摄',
    telephoto: '3× 长焦',
    zoom: '主摄缩放',
    full: '完整视野',
    matched: '对齐长焦视野',
    cropped: '主摄（裁切）',
    align: '对齐长焦白点',
    before: '对齐前',
    after: '对齐后'
  }
};

export function insertLensComparison(html, lang) {
  const text = labels[lang];
  const withZoom = html.replace(/<div id="lens-comparison">\s*(<img [^>]+>)\s*(<img [^>]+>)\s*<\/div>/, (_, main, telephoto) => `
<div class="lens-comparison">
  <div class="lens-comparison-photos">
    <figure><div class="lens-comparison-frame lens-comparison-main">${main}</div><figcaption>${text.main}</figcaption></figure>
    <figure><div class="lens-comparison-frame">${telephoto}</div><figcaption>${text.telephoto}</figcaption></figure>
  </div>
  <div class="lens-comparison-controls" hidden>
    <label for="main-camera-zoom">${text.zoom}</label>
    <input type="range" id="main-camera-zoom" min="0" max="100" value="0" aria-describedby="main-camera-zoom-start main-camera-zoom-end">
    <div class="lens-comparison-endpoints">
      <span id="main-camera-zoom-start">${text.full}</span>
      <span id="main-camera-zoom-end">${text.matched}</span>
    </div>
  </div>
</div>`);
  return withZoom.replace(/<div id="white-point-results">\s*((?:<img [^>]+>\s*){6})<\/div>/, (_, images) => {
    const [beachMain, beachBefore, beachAfter, wavesMain, wavesBefore, wavesAfter] = images.match(/<img [^>]+>/g);
    const row = (main, before, after) => `
    <div class="lens-comparison-frame">${main}</div>
    <div class="lens-comparison-frame alignment-telephoto">${before}${after}</div>`;
    return `
<div class="lens-comparison alignment-comparison">
  <div class="alignment-controls" hidden>
    <button type="button" aria-pressed="false" aria-controls="white-point-results">${text.align}</button>
    <span class="alignment-status" data-after="${text.after}">${text.before}</span>
  </div>
  <div class="lens-comparison-photos" id="white-point-results">
    <div class="alignment-column-label">${text.cropped}</div>
    <div class="alignment-column-label">${text.telephoto}</div>
    ${row(beachMain, beachBefore, beachAfter)}
    ${row(wavesMain, wavesBefore, wavesAfter)}
  </div>
</div>`;
  });
}
