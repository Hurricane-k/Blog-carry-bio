const assembly = document.querySelector('.hdr-assembly');
const progress = assembly.querySelector('input');
const result = assembly.querySelector('.assembly-result-images');
const output = assembly.querySelector('output');
const play = assembly.querySelector('button');
const label = play.textContent;
const zh = document.documentElement.lang.startsWith('zh') || assembly.closest('[lang="zh-CN"]');
let animation = null;

function update() {
  const value = progress.valueAsNumber;
  result.style.setProperty('--reveal', `${value}%`);
  output.value = value === 100 ? 'HDR' : value === 0 ? 'SDR' : 'SDR / HDR';
  progress.setAttribute('aria-valuetext', zh ? `已揭示 ${value}% HDR` : `${value}% HDR revealed`);
}

function stop() {
  cancelAnimationFrame(animation);
  animation = null;
  play.textContent = label;
  play.setAttribute('aria-pressed', 'false');
}

progress.addEventListener('input', () => { stop(); update(); });
play.addEventListener('click', () => {
  if (animation !== null) { stop(); return; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    progress.value = '100';
    update();
    return;
  }
  progress.value = '0';
  update();
  play.textContent = zh ? '暂停' : 'Pause';
  play.setAttribute('aria-pressed', 'true');
  const start = performance.now();
  function frame(now) {
    progress.value = String(Math.min(100, Math.round((now - start) / 20)));
    update();
    if (progress.valueAsNumber < 100) animation = requestAnimationFrame(frame);
    else stop();
  }
  animation = requestAnimationFrame(frame);
});
play.setAttribute('aria-pressed', 'false');
assembly.querySelector('.assembly-controls').hidden = false;
update();
