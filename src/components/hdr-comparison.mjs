export function hdrComparison(lang) {
  const zh = lang === 'zh';
  return `<figure class="hdr-comparison">
    <div class="comparison" style="--split: 50%">
      <img class="edited" src="/interactive/hdr-comparison/IMG_4383_pizzaexpress_hdr.JPG" alt="${zh ? '仅保留 PizzaExpress 发光字母 HDR 增益的店面照片' : 'PizzaExpress storefront with HDR gain limited to the illuminated lettering'}" draggable="false">
      <img class="original" src="/interactive/hdr-comparison/IMG_4383.JPG" alt="${zh ? '保留原始 HDR 增益图的同一张店面照片' : 'The same storefront with its original HDR gain map'}" draggable="false">
      <div class="divider" aria-hidden="true"><span class="handle"><svg viewBox="0 0 40 24"><path d="m13 5-7 7 7 7M27 5l7 7-7 7"/></svg></span></div>
      <span class="label label-original">${zh ? '原始 HDR' : 'Original HDR'}</span>
      <span class="label label-edited">PizzaExpress HDR</span>
      <input type="range" min="0" max="100" value="50" step="1" aria-label="${zh ? '图像对比分界线' : 'Image comparison split'}" aria-describedby="hdr-instructions" disabled>
    </div>
    <figcaption id="hdr-instructions">${zh ? '左右拖动分界线对比，聚焦后也可使用方向键。' : 'Drag the divider to compare, or use arrow keys when focused.'}</figcaption>
    <p class="display-note">${zh ? '请使用支持 HDR 的显示器和浏览器查看增益图的变化；两张照片的 SDR 底图保持不变。' : 'Use an HDR-capable display and browser to see the gain-map changes; both photos share the same SDR base.'}</p>
    <noscript><p>${zh ? '启用 JavaScript 后可拖动分界线。' : 'Enable JavaScript to move the divider.'}</p></noscript>
  </figure>`;
}
