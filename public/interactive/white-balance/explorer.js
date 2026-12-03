import { angularError, insideLimit, contour } from './chromaticity-math.js';
import { preparePhotoComparison } from './photo-comparison.js';
import { copy } from './explorer-copy.js';

const labels = copy[document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'];
const root = document.getElementById('white-point-explorer');
const data = JSON.parse(document.getElementById('chromaticity-data').textContent);
const svg = root.querySelector('#chromaticity-plot');
const reference = data.reference_RG_BG;
const [r0, b0] = reference;
const bounds = { minR: r0 - .12, maxR: r0 + .12, minB: b0 - .12, maxB: b0 + .12 };
const plot = { left: 88, top: 30, size: 650 };
const project = ([r, b]) => [plot.left + (r - bounds.minR) / .24 * plot.size, plot.top + (bounds.maxB - b) / .24 * plot.size];
const unproject = ([x, y]) => [bounds.minR + (x - plot.left) / plot.size * .24, bounds.maxB - (y - plot.top) / plot.size * .24];
const path = points => points.map((p, i) => `${i ? 'L' : 'M'}${project(p).map(v => v.toFixed(3)).join(',')}`).join(' ');
const [gx, gy] = project(reference);
const contours = [1, 2, 3].map(degrees => contour(reference, degrees));
let markup = `<title>${labels.chart} · ${data.image}</title><desc>${labels.chartDescription}</desc><defs><clipPath id="chromaticity-clip"><rect x="${plot.left}" y="${plot.top}" width="${plot.size}" height="${plot.size}"/></clipPath></defs>`;
markup += `<path d="${path(contours[2])}Z" fill="var(--soft-green)" fill-opacity=".42"/>`;
for (const axis of ['r', 'b']) {
  const low = axis === 'r' ? bounds.minR : bounds.minB;
  const high = axis === 'r' ? bounds.maxR : bounds.maxB;
  for (let tick = Math.ceil(low / .05) * .05; tick <= high; tick += .05) {
    const [x, y] = axis === 'r' ? project([tick, bounds.minB]) : project([bounds.minR, tick]);
    markup += axis === 'r'
      ? `<line x1="${x}" y1="${plot.top}" x2="${x}" y2="${plot.top + plot.size}" stroke="var(--line)"/><text class="chart-label" x="${x}" y="${plot.top + plot.size + 36}" text-anchor="middle">${tick.toFixed(2)}</text>`
      : `<line x1="${plot.left}" y1="${y}" x2="${plot.left + plot.size}" y2="${y}" stroke="var(--line)"/><text class="chart-label" x="${plot.left - 16}" y="${y + 8}" text-anchor="end">${tick.toFixed(2)}</text>`;
  }
}
markup += `<path d="M${plot.left},${plot.top}V${plot.top + plot.size}H${plot.left + plot.size}" fill="none" stroke="var(--muted)" stroke-width="1.5"/><text class="chart-label axis-label" x="${plot.left + plot.size / 2}" y="770" text-anchor="middle">R / G</text><text class="chart-label axis-label" x="${plot.left - 16}" y="22" text-anchor="end">B / G</text>`;
contours.forEach((points, i) => {
  markup += `<path d="${path(points)}" fill="none" stroke="var(--muted)" stroke-opacity="${.85 - i * .18}" stroke-width="2"/>`;
  const right = points.reduce((a, b) => a[0] > b[0] ? a : b);
  const [x, y] = project(right);
  markup += `<text class="chart-label" x="${x + 12}" y="${y + 6}">${i + 1}°</text>`;
});
const locus = data.locus.map(p => [p.RG, p.BG]);
markup += `<path d="${path(locus)}" clip-path="url(#chromaticity-clip)" fill="none" stroke="var(--green)" stroke-width="3"/>`;
for (const direction of ['a', 'b', 'c', 'd']) {
  const outer = data.points.find(p => p.direction === direction && p.degrees === 3);
  const [x, y] = project(outer.xy);
  const color = ['a', 'b'].includes(direction) ? 'var(--along)' : 'var(--across)';
  if (['c', 'd'].includes(direction)) markup += `<line x1="${gx}" y1="${gy}" x2="${gx + (x - gx) * 1.19}" y2="${gy + (y - gy) * 1.19}" stroke="${color}" stroke-width="2" stroke-dasharray="7 6"/>`;
  markup += `<text class="direction-label" x="${gx + (x - gx) * 1.3}" y="${gy + (y - gy) * 1.3 + 9}" text-anchor="middle" fill="${color}">${direction}</text>`;
}
data.points.forEach((p, i) => {
  const [x, y] = project(p.xy);
  const color = ['a', 'b'].includes(p.direction) ? 'var(--along)' : 'var(--across)';
  markup += `<g class="sample" data-sample="${i}" tabindex="0" role="button" aria-label="${labels.sampleLabel(p.direction, p.degrees)}"><circle class="sample-hit" cx="${x}" cy="${y}" r="15" fill="transparent"/><circle cx="${x}" cy="${y}" r="5.5" fill="${color}" pointer-events="none"/></g>`;
});
markup += `<path d="M${gx - 10},${gy}H${gx + 10}M${gx},${gy - 10}V${gy + 10}" fill="none" stroke="var(--ink)" stroke-width="3" pointer-events="none"/><text class="chart-label axis-label" x="${gx - 12}" y="${gy + 32}" text-anchor="end">GT</text>`;
markup += `<g id="selection-marker" pointer-events="none"><line id="selection-line" x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy}" stroke="var(--selection)" stroke-dasharray="5 5" stroke-width="2"/><circle id="selection-halo" cx="${gx}" cy="${gy}" r="11" fill="none" stroke="var(--selection)" stroke-width="2.5"/><circle id="selection-dot" cx="${gx}" cy="${gy}" r="4" fill="var(--selection)"/></g>`;
svg.innerHTML = markup;

let selected = [...reference];
let renderPhoto;
let dragging = false;
let dragPointer = null;
let dragOrigin = null;
const hint = root.querySelector('#selection-hint');
root.querySelector('#explorer-image').textContent = `NIKON D40 · ${data.image.split('_')[1]}`;
root.querySelector('#reference-coordinates').textContent = `R/G = ${r0.toFixed(6)} · B/G = ${b0.toFixed(6)}`;
root.querySelector('#reference-locus').textContent = labels.locusReadout(Math.round(data.nearest_locus_temperature_K), data.nearest_locus_angular_separation_deg.toFixed(4));

function announce() {
  root.querySelector('#selection-announcement').textContent = `R/G ${selected[0].toFixed(6)}, B/G ${selected[1].toFixed(6)}. ${labels.error} ${angularError(selected, reference).toFixed(3)}°.`;
}

function select(point, label = '') {
  if (!insideLimit(point, reference)) {
    hint.textContent = labels.outside;
    return false;
  }
  selected = [...point];
  renderPhoto?.(selected);
  const error = angularError(selected, reference);
  root.querySelector('#selected-rg').textContent = selected[0].toFixed(6);
  root.querySelector('#selected-bg').textContent = selected[1].toFixed(6);
  root.querySelector('#selected-error').textContent = `${error.toFixed(3)}°`;
  hint.textContent = label || (error < 1e-9 ? labels.atReference : labels.hasSelection);
  const [x, y] = project(selected);
  for (const id of ['selection-dot', 'selection-halo']) {
    root.querySelector(`#${id}`).setAttribute('cx', x);
    root.querySelector(`#${id}`).setAttribute('cy', y);
  }
  root.querySelector('#selection-line').setAttribute('x2', x);
  root.querySelector('#selection-line').setAttribute('y2', y);
  return true;
}

function fromPointer(event) {
  const sample = event.target.closest('[data-sample]');
  if (sample) {
    const p = data.points[Number(sample.dataset.sample)];
    return select(p.xy, labels.sampleHint(p.direction, p.degrees));
  }
  // Inverse SVG matrix also handles responsive scaling and viewBox letterboxing.
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return select(unproject([p.x, p.y]));
}

svg.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  if (!fromPointer(event)) return;
  dragging = true;
  dragPointer = event.pointerId;
  dragOrigin = [event.clientX, event.clientY];
  svg.setPointerCapture(event.pointerId);
  svg.focus({ preventScroll: true });
  event.preventDefault();
});
svg.addEventListener('pointermove', event => {
  if (dragging && event.pointerId === dragPointer && Math.hypot(event.clientX - dragOrigin[0], event.clientY - dragOrigin[1]) >= 3) fromPointer(event);
});
function endDrag(event) {
  if (event.pointerId !== dragPointer) return;
  dragging = false;
  dragPointer = null;
  dragOrigin = null;
  announce();
}
svg.addEventListener('pointerup', endDrag);
svg.addEventListener('pointercancel', endDrag);
svg.addEventListener('lostpointercapture', endDrag);
svg.addEventListener('keydown', event => {
  const sample = event.target.closest('[data-sample]');
  if (sample && ['Enter', ' '].includes(event.key)) {
    event.preventDefault();
    const p = data.points[Number(sample.dataset.sample)];
    select(p.xy, labels.sampleHint(p.direction, p.degrees));
    announce();
    return;
  }
  const step = event.shiftKey ? .005 : .001;
  const offsets = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
  if (event.key === 'Home' || offsets[event.key]) {
    event.preventDefault();
    select(event.key === 'Home' ? reference : selected.map((v, i) => v + offsets[event.key][i]));
    announce();
  }
});
root.querySelector('#reset-white-point').addEventListener('click', () => { select(reference); announce(); });
root.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => {
  const p = data.points.find(p => p.direction === button.dataset.direction && p.degrees === 3);
  select(p.xy, labels.sampleHint(p.direction, p.degrees));
  announce();
}));
select(reference);
const photoStatus = root.querySelector('#photo-status');
preparePhotoComparison(root, data.photo, reference).then(render => {
  renderPhoto = render;
  renderPhoto(selected);
  photoStatus.hidden = true;
}).catch(error => {
  photoStatus.textContent = labels.photoError;
  console.error(error);
});
