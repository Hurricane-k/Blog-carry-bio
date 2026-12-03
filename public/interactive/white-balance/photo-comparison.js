// Linear sRGB to XYZ, with each component normalized to the shared D65 white.
const [[xr, xg, xb], [yr, yg, yb], [zr, zg, zb]] = [
  [.412453, .357580, .180423],
  [.212671, .715160, .072169],
  [.019334, .119193, .950227],
].map(row => {
  const white = row.reduce((sum, coefficient) => sum + coefficient, 0);
  return row.map(coefficient => coefficient / (white * 65535));
});
const labThreshold = (6 / 29) ** 3;
const labCurve = value => value > labThreshold ? Math.cbrt(value) : value * (841 / 108) + 4 / 29;
const clip16 = value => Math.max(0, Math.min(65535, value));

export async function preparePhotoComparison(root, photo, reference) {
  const response = await fetch(new URL(photo.asset, import.meta.url));
  if (!response.ok) throw new Error('Cannot load linear camera RGB');
  const buffer = await response.arrayBuffer();
  const { width, height, ccm } = photo;
  if (buffer.byteLength !== width * height * 6) throw new Error('Unexpected image size');

  const bytes = new DataView(buffer);
  const pixels = Uint16Array.from({ length: buffer.byteLength / 2 }, (_, i) => bytes.getUint16(i * 2, true));
  const encode = Uint8Array.from({ length: 65536 }, (_, i) => Math.round(255 * (i / 65535) ** (1 / 2.2)));
  const referenceLab = new Float64Array(pixels.length);
  const meanColorDifference = root.querySelector('#mean-color-difference');

  function renderer(id, isReference = false) {
    const canvas = root.querySelector(id);
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    const frame = context.createImageData(width, height);
    return ([r, b]) => {
      // Combine the diagonal white balance and the fixed CCM before looping over pixels.
      const [[rr, rg, rb], [gr, gg, gb], [br, bg, bb]] = ccm.map(row => [row[0] / r, row[1], row[2] / b]);
      const out = frame.data;
      let sum = 0;
      for (let src = 0, dst = 0; src < pixels.length; src += 3, dst += 4) {
        const red = pixels[src];
        const green = pixels[src + 1];
        const blue = pixels[src + 2];
        const sr = clip16(rr * red + rg * green + rb * blue);
        const sg = clip16(gr * red + gg * green + gb * blue);
        const sb = clip16(br * red + bg * green + bb * blue);
        out[dst] = encode[Math.round(sr)];
        out[dst + 1] = encode[Math.round(sg)];
        out[dst + 2] = encode[Math.round(sb)];
        out[dst + 3] = 255;

        // Measure the clipped linear colors before display gamma and quantization.
        const fx = labCurve(xr * sr + xg * sg + xb * sb);
        const fy = labCurve(yr * sr + yg * sg + yb * sb);
        const fz = labCurve(zr * sr + zg * sg + zb * sb);
        const lightness = 116 * fy - 16;
        const aStar = 500 * (fx - fy);
        const bStar = 200 * (fy - fz);
        if (isReference) {
          referenceLab[src] = lightness;
          referenceLab[src + 1] = aStar;
          referenceLab[src + 2] = bStar;
        } else {
          const dl = lightness - referenceLab[src];
          const da = aStar - referenceLab[src + 1];
          const db = bStar - referenceLab[src + 2];
          sum += Math.sqrt(dl * dl + da * da + db * db);
        }
      }
      context.putImageData(frame, 0, 0);
      if (!isReference) meanColorDifference.textContent = (sum / (width * height)).toFixed(2);
    };
  }

  renderer('#reference-photo', true)(reference);
  const renderSelected = renderer('#selected-photo');
  let pendingPoint;
  let pendingFrame = false;
  return point => {
    pendingPoint = point;
    if (pendingFrame) return;
    pendingFrame = true;
    requestAnimationFrame(() => {
      pendingFrame = false;
      renderSelected(pendingPoint);
    });
  };
}
