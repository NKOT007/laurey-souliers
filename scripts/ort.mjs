// Copie le moteur de détourage dans public/ pour le servir depuis la boutique.
import { copyFile, mkdir } from 'node:fs/promises';
await mkdir('public/ort', { recursive: true });
for (const f of ['ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']) await copyFile(`node_modules/onnxruntime-web/dist/${f}`, `public/ort/${f}`);
