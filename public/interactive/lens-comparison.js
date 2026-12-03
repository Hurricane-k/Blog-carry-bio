const slider = document.querySelector('#main-camera-zoom');
const main = document.querySelector('.lens-comparison-main img');

// At 1,056 px wide, the main-camera crop that matches the telephoto is
// about 370 px wide and begins at (344, 256) in the 1,056 × 791 frame.
const matchedZoom = 1056 / 370;
main.style.transformOrigin = '50.15% 49.85%';

function updateZoom() {
  const progress = slider.valueAsNumber / 100;
  main.style.transform = `scale(${1 + progress * (matchedZoom - 1)})`;
}

slider.addEventListener('input', updateZoom);
updateZoom();
slider.closest('.lens-comparison-controls').hidden = false;

const alignment = document.querySelector('.alignment-comparison');
if (alignment) {
  const controls = alignment.querySelector('.alignment-controls');
  const button = controls.querySelector('button');
  const status = controls.querySelector('.alignment-status');
  const before = status.textContent;

  button.addEventListener('click', () => {
    const aligned = alignment.classList.toggle('is-aligned');
    button.setAttribute('aria-pressed', String(aligned));
    status.textContent = aligned ? status.dataset.after : before;
  });
  controls.hidden = false;
}
