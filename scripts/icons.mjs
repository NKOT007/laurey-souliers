// Génère les icônes PWA à partir de public/brand/monogram.svg
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
const svg = await readFile('public/brand/monogram.svg');
for (const [name, size, ratio] of [['icon-192', 192, 0.72], ['icon-512', 512, 0.72], ['maskable-512', 512, 0.56], ['apple-touch-icon', 180, 0.68]]) {
  const inner = Math.round(size * ratio);
  const mark = await sharp(svg, { density: 72 * (inner / 64) }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: '#0f0d0b' } }).composite([{ input: mark }]).png().toFile(`public/icons/${name}.png`);
}
console.log('Icônes générées.');
