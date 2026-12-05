const scene = document.querySelector('.assembly-scene');
const status = document.querySelector('#assembly-status');
const zh = document.documentElement.lang.startsWith('zh') || scene.closest('[lang="zh-CN"]');
const stages = ['original', 'split', 'edited'];
const hints = zh ? [
  '点击图片，在原始 HDR 背后展开 SDR、initial gain map 和 binary map。',
  '再次点击，将三张图片融合为修改后的 HDR。',
  'experimental HDR：点击返回原始 HDR，重新演示。'
] : [
  'Click to reveal SDR, initial gain map, and binary map behind the original HDR.',
  'Click again to merge the three images into the modified HDR.',
  'experimental HDR: click to return to the original HDR and replay.'
];
const actions = zh ? ['展开 HDR 背后的三张图层', '融合为修改后的 HDR', '返回原始 HDR'] : ['Reveal three layers behind HDR', 'Merge into modified HDR', 'Return to original HDR'];
let index = 0;

scene.disabled = false;
scene.addEventListener('click', () => {
  index = (index + 1) % stages.length;
  const stage = stages[index];
  scene.dataset.stage = stage;
  scene.setAttribute('aria-label', actions[index]);
  status.textContent = hints[index];
  scene.querySelector('.assembly-front-label').textContent = ['apple HDR', 'apple HDR', 'experimental HDR'][index];
  for (const frame of scene.querySelectorAll('.assembly-back')) {
    frame.setAttribute('aria-hidden', String(stage !== 'split'));
  }
  for (const image of scene.querySelectorAll('.assembly-front img')) {
    const visible = image.classList.contains(index === 2 ? 'assembly-result' : 'assembly-original');
    image.setAttribute('aria-hidden', String(!visible));
  }
});
