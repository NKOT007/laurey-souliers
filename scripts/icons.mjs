// Génère les icônes PWA à partir de public/brand/monogram.svg
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
const svg = await readFile('public/brand/monogram.svg');
for (const [name, size, ratio] of [['icon-192', 192, 0.72], ['icon-512', 512, 0.72], ['maskable-512', 512, 0.56], ['apple-touch-icon', 180, 0.68]]) {
  const inner = Math.round(size * ratio);
  const mark = await sharp(svg, { density: 72 * (inner / 64) }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: '#0f4a37' } }).composite([{ input: mark }]).png().toFile(`public/icons/${name}.png`);
}
console.log('Icônes générées.');
// Mêmes icônes avec le bandeau « ADMIN » pour l'application de la gérante.
// Les lettres sont tracées, pour ne dépendre d'aucune police installée.
const letters = (x, y, h) => {
  const w = h * 0.62, g = h * 0.3, s = h * 0.17;
  const paths = [
    `M0 ${h}L${w / 2} 0L${w} ${h}M${w * 0.18} ${h * 0.66}H${w * 0.82}`,
    `M0 0V${h}H${w * 0.4}Q${w} ${h} ${w} ${h / 2}Q${w} 0 ${w * 0.4} 0Z`,
    `M0 ${h}V0L${w / 2} ${h * 0.55}L${w} 0V${h}`,
    `M${w / 2} 0V${h}`,
    `M0 ${h}V0L${w} ${h}V0`,
  ];
  const total = 5 * w + 4 * g;
  return `<g transform="translate(${x - total / 2} ${y})" fill="none" stroke="#0f3b2e" stroke-width="${s}" stroke-linejoin="round" stroke-linecap="round">${paths.map((d, i) => `<path transform="translate(${i * (w + g)} 0)" d="${d}"/>`).join('')}</g>`;
};
for (const [name, size, top, ratio] of [['admin-192', 192, 0.7, 0.56], ['admin-512', 512, 0.7, 0.56], ['admin-maskable-512', 512, 0.62, 0.42], ['admin-apple', 180, 0.7, 0.56]]) {
  const inner = Math.round(size * ratio);
  const mark = await sharp(svg, { density: 72 * (inner / 64) }).resize(inner, inner).png().toBuffer();
  const safe = name.includes('maskable');
  const bw = size * (safe ? 0.66 : 0.88), bh = size * 0.2, bx = (size - bw) / 2, by = size * top;
  const band = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="#f1d684"/>${letters(size / 2, by + bh * 0.26, bh * 0.48)}</svg>`);
  await sharp({ create: { width: size, height: size, channels: 4, background: '#0f4a37' } })
    .composite([{ input: mark, top: Math.round(size * (safe ? 0.2 : 0.09)), left: Math.round((size - inner) / 2) }, { input: band }]).png().toFile(`public/icons/${name}.png`);
}
