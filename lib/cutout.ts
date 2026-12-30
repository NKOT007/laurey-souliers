/**
 * Détourage sur le téléphone de la gérante (modèle U²-Net « p », licence Apache 2.0),
 * puis pose de l'article sur le fond beige de la boutique.
 */
const SIZE = 320;
const BG = '#ede4d6';
let session: Promise<any> | null = null;

async function load() {
  const ort = await import('onnxruntime-web/wasm');
  ort.env.wasm.wasmPaths = '/ort/';
  ort.env.wasm.numThreads = 1;
  return { ort, model: await ort.InferenceSession.create('/models/u2netp.onnx') };
}

const canvas = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });

/** Ne garde que les grandes formes : retire les petites taches du décor. */
function keepMain(mask: Float32Array) {
  const label = new Int32Array(mask.length), areas = [0];
  for (let i = 0; i < mask.length; i++) {
    if (label[i] || mask[i] <= 0.05) continue;
    const id = areas.length, stack = [i];
    let area = 0;
    label[i] = id;
    while (stack.length) {
      const p = stack.pop()!;
      if (mask[p] > 0.5) area++;
      const x = p % SIZE;
      for (const q of [x > 0 ? p - 1 : -1, x < SIZE - 1 ? p + 1 : -1, p - SIZE, p + SIZE]) {
        if (q >= 0 && q < mask.length && !label[q] && mask[q] > 0.05) { label[q] = id; stack.push(q); }
      }
    }
    areas.push(area);
  }
  const min = Math.max(...areas) * 0.08;
  for (let i = 0; i < mask.length; i++) if (!label[i] || areas[label[i]] <= min) mask[i] = 0;
}

export async function cutout(file: Blob): Promise<Blob> {
  const { ort, model } = await (session ??= load().catch((e) => { session = null; throw e; }));
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const r = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * r), h = Math.round(bmp.height * r);

  const small = canvas(SIZE, SIZE).getContext('2d', { willReadFrequently: true })!;
  small.drawImage(bmp, 0, 0, SIZE, SIZE);
  const px = small.getImageData(0, 0, SIZE, SIZE).data;
  let max = 1;
  for (let i = 0; i < px.length; i += 4) max = Math.max(max, px[i], px[i + 1], px[i + 2]);
  const input = new Float32Array(3 * SIZE * SIZE);
  const mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  for (let i = 0; i < SIZE * SIZE; i++) for (let c = 0; c < 3; c++) input[c * SIZE * SIZE + i] = (px[i * 4 + c] / max - mean[c]) / std[c];

  const out = await model.run({ [model.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, SIZE, SIZE]) });
  const raw = out[model.outputNames[0]].data as Float32Array;
  let lo = Infinity, hi = -Infinity;
  for (const v of raw) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const mask = Float32Array.from(raw, (v) => Math.min(1, Math.max(0, ((v - lo) / (hi - lo || 1) - 0.3) / 0.5)));
  keepMain(mask);

  const maskImage = new ImageData(SIZE, SIZE);
  for (let i = 0; i < mask.length; i++) maskImage.data[i * 4 + 3] = Math.round(mask[i] * 255);
  const maskCanvas = canvas(SIZE, SIZE);
  maskCanvas.getContext('2d')!.putImageData(maskImage, 0, 0);

  const item = canvas(w, h).getContext('2d', { willReadFrequently: true })!;
  item.drawImage(bmp, 0, 0, w, h);
  item.globalCompositeOperation = 'destination-in';
  item.drawImage(maskCanvas, 0, 0, w, h);

  // Cadre de l'article détouré
  const a = item.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0, count = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (a[(y * w + x) * 4 + 3] < 40) continue;
    count++;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (count < w * h * 0.01) throw new Error('Article non reconnu');

  const final = canvas(1200, 1500), g = final.getContext('2d')!;
  g.fillStyle = BG;
  g.fillRect(0, 0, 1200, 1500);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.min((1200 * 0.88) / bw, (1500 * 0.74) / bh);
  const dw = bw * k, dh = bh * k, dx = (1200 - dw) / 2, dy = (1500 - dh) / 2;
  g.save();
  g.translate(600, dy + dh - 4);
  g.scale(dw * 0.5, 34);
  const shade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, 'rgba(105,85,65,.34)');
  shade.addColorStop(1, 'rgba(105,85,65,0)');
  g.fillStyle = shade;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
  g.drawImage(item.canvas, x0, y0, bw, bh, dx, dy, dw, dh);
  return new Promise((ok, ko) => final.toBlob((b) => (b ? ok(b) : ko(new Error('Image illisible'))), 'image/jpeg', 0.9));
}
