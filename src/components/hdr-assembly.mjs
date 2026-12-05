export function hdrAssembly(lang) {
  const zh = lang === 'zh';
  const assets = '/interactive/hdr-comparison/';
  return `<figure class="hdr-assembly">
    <button class="assembly-scene" type="button" data-stage="original" aria-label="${zh ? '展开 HDR 背后的三张图层' : 'Reveal three layers behind HDR'}" aria-describedby="assembly-status" disabled>
      <span class="assembly-frame assembly-back assembly-mask" aria-hidden="true"><img src="${assets}IMG_4383_pizzaexpress_mask.png" alt="binary map" draggable="false"><span>binary map</span></span>
      <span class="assembly-frame assembly-back assembly-gainmap" aria-hidden="true"><img src="${assets}gainmap_original_upright.png" alt="initial gain map" draggable="false"><span>initial gain map</span></span>
      <span class="assembly-frame assembly-back assembly-sdr" aria-hidden="true"><img src="${assets}IMG_4383_SDR.JPG" alt="SDR" draggable="false"><span>SDR</span></span>
      <span class="assembly-frame assembly-front">
        <img class="assembly-original" src="${assets}IMG_4383.JPG" alt="apple HDR" draggable="false">
        <img class="assembly-result" src="${assets}IMG_4383_pizzaexpress_hdr.JPG" alt="experimental HDR" draggable="false" aria-hidden="true">
        <span class="assembly-front-label">apple HDR</span>
      </span>
    </button>
    <figcaption id="assembly-status" aria-live="polite">${zh ? '点击图片，在原始 HDR 背后展开 SDR、initial gain map 和 binary map。' : 'Click to reveal SDR, initial gain map, and binary map behind the original HDR.'}</figcaption>
  </figure>`;
}
