export function hdrAssembly(lang) {
  const zh = lang === 'zh';
  const assets = '/interactive/hdr-comparison/';
  return `<figure class="hdr-assembly" aria-label="${zh ? '结合语义信息处理增益图，得到实验性 HDR 效果' : 'Semantic information guides gain-map processing to produce an experimental HDR effect'}">
    <div class="assembly-diagram">
      <span class="assembly-semantic-label">Semantic information</span>
      <img class="assembly-card assembly-semantic" src="${assets}gainmap_edited_upright.png" alt="${zh ? '结合语义信息处理后的增益图，仅保留发光字母的增益' : 'Gain map processed using semantic information, retaining gain on the illuminated lettering'}" tabindex="0" loading="lazy">
      <img class="assembly-card assembly-gainmap" src="${assets}gainmap_original_upright.png" alt="${zh ? 'Apple 原始增益图' : 'Original gain map from Apple'}" tabindex="0" loading="lazy">
      <img class="assembly-card assembly-sdr" src="${assets}IMG_4383_SDR.JPG" alt="${zh ? 'SDR 底图' : 'SDR base image'}" tabindex="0" loading="lazy">
      <svg class="assembly-arrow" viewBox="0 0 100 70" aria-hidden="true"><path d="M3 20H64V4L97 35 64 66V50H3Z"/></svg>
      <img class="assembly-card assembly-result" src="${assets}IMG_4383_pizzaexpress_hdr.JPG" alt="${zh ? '应用语义处理后增益图的实验性 HDR 照片' : 'Experimental HDR photo using the semantically processed gain map'}" tabindex="0" loading="lazy">
      <svg class="assembly-brace" viewBox="0 0 400 32" preserveAspectRatio="none" aria-hidden="true"><path d="M2 2Q2 17 28 17H172Q200 17 200 30Q200 17 228 17H372Q398 17 398 2"/></svg>
      <span class="assembly-source-caption">SDR / Gain Map from Apple</span>
      <span class="assembly-result-caption">Experimental HDR Effect</span>
    </div>
  </figure>`;
}
