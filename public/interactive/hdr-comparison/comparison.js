const comparison = document.querySelector('.hdr-comparison .comparison');
const slider = comparison.querySelector('input');

function update() {
  const value = slider.valueAsNumber;
  comparison.style.setProperty('--split', `${value}%`);
  const zh = document.documentElement.lang.startsWith('zh') || comparison.closest('[lang="zh-CN"]');
  slider.setAttribute('aria-valuetext', zh ? `${value}% 原始 HDR，${100 - value}% PizzaExpress HDR` : `${value}% original HDR, ${100 - value}% PizzaExpress HDR`);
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
  if (!event.isPrimary || event.button !== 0) return;
  activePointer = event.pointerId;
  comparison.setPointerCapture(event.pointerId);
  slider.focus({ preventScroll: true });
  move(event);
});
comparison.addEventListener('pointermove', event => {
  if (event.pointerId === activePointer) move(event);
});
comparison.addEventListener('lostpointercapture', () => { activePointer = null; });
update();
