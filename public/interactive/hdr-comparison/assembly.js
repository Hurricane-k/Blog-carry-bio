const scene = document.querySelector('.assembly-scene');
const status = document.querySelector('#assembly-status');
const zh = document.documentElement.lang.startsWith('zh') || scene.closest('[lang="zh-CN"]');
const stages = ['original', 'split', 'edited'];
const hints = zh ? [
  '点击图片，拆分为 SDR、original gain map 和 binary mask。',
  '再次点击，将三张图片融合为修改后的 HDR。',
  'experimental HDR：点击返回原始 HDR，重新演示。'
] : [
  'Click the image to split it into SDR, original gain map, and binary mask.',
  'Click again to merge the three images into the modified HDR.',
  'experimental HDR: click to return to the original HDR and replay.'
];
const actions = zh ? ['拆分原始 HDR', '融合为修改后的 HDR', '返回原始 HDR'] : ['Split original HDR', 'Merge into modified HDR', 'Return to original HDR'];
let index = 0;

scene.disabled = false;
scene.addEventListener('click', () => {
  index = (index + 1) % stages.length;
  const stage = stages[index];
  scene.dataset.stage = stage;
  scene.setAttribute('aria-label', actions[index]);
  status.textContent = hints[index];
  for (const frame of scene.querySelectorAll('.assembly-frame')) {
    const visible = stage === 'split' ? frame.classList.contains('assembly-part') : frame.classList.contains(stage === 'original' ? 'assembly-original' : 'assembly-result');
    frame.setAttribute('aria-hidden', String(!visible));
  }
});
