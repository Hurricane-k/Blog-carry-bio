export function hdrAssembly(lang) {
  const zh = lang === 'zh';
  const assets = '/interactive/hdr-comparison/';
  return `<section class="hdr-assembly" aria-labelledby="hdr-assembly-title">
    <h2 id="hdr-assembly-title">SDR + initial gain map = HDR</h2>
    <div class="assembly-equation">
      <figure><img src="${assets}IMG_4383_SDR.JPG" alt="${zh ? 'SDR 底图' : 'SDR base image'}" loading="lazy"><figcaption>SDR</figcaption></figure>
      <span class="assembly-symbol" aria-hidden="true">+</span>
      <figure><img src="${assets}gainmap_original_upright.png" alt="${zh ? '与照片对齐的原始灰度增益图' : 'Original grayscale gain map aligned with the photo'}" loading="lazy"><figcaption>initial gain map</figcaption></figure>
      <span class="assembly-symbol assembly-equals" aria-hidden="true">=</span>
      <figure class="assembly-result">
        <div class="assembly-result-images" style="--reveal: 100%">
          <img src="${assets}IMG_4383_SDR.JPG" alt="${zh ? '合成演示中的 SDR 底图' : 'SDR base in the assembly demonstration'}" loading="lazy">
          <img class="assembly-hdr" src="${assets}IMG_4383.JPG" alt="${zh ? '原始 apple HDR 照片' : 'Original apple HDR photo'}" loading="lazy">
        </div>
        <figcaption><output id="hdr-assembly-result">HDR</output></figcaption>
      </figure>
    </div>
    <div class="assembly-controls" hidden>
      <label for="hdr-assembly-progress">${zh ? '揭示 HDR' : 'Reveal HDR'}</label>
      <input id="hdr-assembly-progress" type="range" min="0" max="100" step="1" value="100" aria-describedby="hdr-assembly-note">
      <button type="button">${zh ? '播放演示' : 'Play demo'}</button>
    </div>
    <p id="hdr-assembly-note" class="assembly-note">${zh ? '拖动滑块或播放动画，查看 SDR 与 HDR 的切换。“+”表示应用增益图，并非直接相加像素值；动画仅演示这一关系，HDR 结果直接显示原始 JPEG。' : 'Drag the slider or play the animation to reveal HDR. “+” means applying the gain map, rather than adding pixel values. This animation illustrates the relationship; the HDR result displays the original JPEG.'}</p>
  </section>`;
}
