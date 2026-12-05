export function hdrAssembly(lang) {
  const zh = lang === 'zh';
  const assets = '/interactive/hdr-comparison/';
  return `<figure class="hdr-assembly">
    <button class="assembly-scene" type="button" data-stage="original" aria-label="${zh ? '展开 HDR 背后的三张图层' : 'Reveal three layers behind HDR'}" aria-describedby="assembly-status" disabled>
      <span class="assembly-frame assembly-back assembly-mask" lang="en" aria-hidden="true"><img src="${assets}IMG_4383_pizzaexpress_mask.png" alt="binary map" draggable="false" loading="lazy" decoding="async"><span class="assembly-caption assembly-back-label">binary map</span></span>
      <span class="assembly-frame assembly-back assembly-gainmap" lang="en" aria-hidden="true"><img src="${assets}gainmap_original_upright.png" alt="gain map (Apple)" draggable="false" loading="lazy" decoding="async"><span class="assembly-caption assembly-back-label">gain map (Apple)</span></span>
      <span class="assembly-frame assembly-back assembly-sdr" lang="en" aria-hidden="true"><img src="${assets}IMG_4383_SDR.JPG" alt="SDR" draggable="false" loading="lazy" decoding="async"><span class="assembly-caption assembly-back-label">SDR</span></span>
      <span class="assembly-frame assembly-front" lang="en">
        <img class="assembly-original" src="${assets}IMG_4383.JPG" alt="experimental HDR" draggable="false" decoding="async">
        <img class="assembly-result" src="${assets}IMG_4383_pizzaexpress_hdr.JPG" alt="experimental HDR" draggable="false" loading="lazy" decoding="async" aria-hidden="true">
        <span class="assembly-caption">experimental HDR</span>
      </span>
    </button>
    <figcaption id="assembly-status" aria-live="polite">${zh ? '点击图片，对 experimental HDR 进行拆解。' : 'Click the image to break down the experimental HDR.'}</figcaption>
  </figure>`;
}
