const comparison = document.querySelector('.hdr-comparison .comparison');
const slider = comparison.querySelector('input');
const figure = comparison.closest('.hdr-comparison');
const controls = figure.querySelector('.hdr-mode-controls');
const instructions = figure.querySelector('figcaption');
const hdrInstructions = instructions.textContent;

function update() {
  const value = slider.valueAsNumber;
  comparison.style.setProperty('--split', `${value}%`);
  slider.setAttribute('aria-valuetext', `${value}% apple HDR, ${100 - value}% experimental HDR`);
}

slider.disabled = false;
slider.addEventListener('input', update);

function move(event) {
  const bounds = comparison.getBoundingClientRect();
  slider.value = Math.round(Math.max(0, Math.min(100, (event.clientX - bounds.left) / bounds.width * 100)));
  update();
}

let activePointer = null;
comparison.addEventListener('pointerdown', event => {
  if (slider.disabled || !event.isPrimary || event.button !== 0) return;
  activePointer = event.pointerId;
  comparison.setPointerCapture(event.pointerId);
  slider.focus({ preventScroll: true });
  move(event);
});
comparison.addEventListener('pointermove', event => {
  if (!slider.disabled && event.pointerId === activePointer) move(event);
});
comparison.addEventListener('lostpointercapture', () => { activePointer = null; });

for (const button of controls.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    const sdr = button.dataset.mode === 'sdr';
    if (activePointer !== null) comparison.releasePointerCapture(activePointer);
    activePointer = null;
    comparison.dataset.mode = button.dataset.mode;
    comparison.querySelector('.sdr').hidden = !sdr;
    for (const layer of comparison.querySelectorAll('.hdr-layer')) layer.hidden = sdr;
    slider.disabled = sdr;
    instructions.textContent = sdr ? instructions.dataset.sdr : hdrInstructions;
    for (const mode of controls.querySelectorAll('button')) {
      mode.setAttribute('aria-pressed', String(mode === button));
    }
  });
}
controls.hidden = false;
update();
