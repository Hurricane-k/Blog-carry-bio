export function hdrAssembly(lang) {
  const zh = lang === 'zh';
  const assets = '/interactive/hdr-comparison/';
  return `<figure class="hdr-assembly">
    <button class="assembly-scene" type="button" data-stage="original" aria-label="${zh ? '拆分原始 HDR' : 'Split original HDR'}" aria-describedby="assembly-status" disabled>
      <span class="assembly-frame assembly-original"><img src="${assets}IMG_4383.JPG" alt="apple HDR" draggable="false"><span>apple HDR</span></span>
      <span class="assembly-frame assembly-part assembly-sdr" aria-hidden="true"><img src="${assets}IMG_4383_SDR.JPG" alt="SDR" draggable="false"><span>SDR</span></span>
      <span class="assembly-frame assembly-part assembly-gainmap" aria-hidden="true"><img src="${assets}gainmap_original_upright.png" alt="original gain map" draggable="false"><span>original gain map</span></span>
      <span class="assembly-frame assembly-part assembly-mask" aria-hidden="true"><img src="${assets}IMG_4383_pizzaexpress_mask.png" alt="binary mask" draggable="false"><span>binary mask</span></span>
      <span class="assembly-frame assembly-result" aria-hidden="true"><img src="${assets}IMG_4383_pizzaexpress_hdr.JPG" alt="experimental HDR" draggable="false"><span>experimental HDR</span></span>
    </button>
    <figcaption id="assembly-status" aria-live="polite">${zh ? '点击图片，拆分为 SDR、original gain map 和 binary mask。' : 'Click the image to split it into SDR, original gain map, and binary mask.'}</figcaption>
  </figure>`;
}
