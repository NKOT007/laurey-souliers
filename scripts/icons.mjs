// Génère les icônes PWA à partir du logo public/brand/app-icon.png
import sharp from 'sharp';
const source = 'public/brand/app-icon.png';
const { data } = await sharp(source).extract({ left: 512, top: 30, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
const background = { r: data[0], g: data[1], b: data[2], alpha: 1 };
const art = async (size) => sharp(source).resize(size, size).png().toBuffer();
const canvas = (size) => sharp({ create: { width: size, height: size, channels: 4, background } });
// « maskable » : Android découpe les bords, le logo est donc réduit.
for (const [name, size, ratio] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['maskable-512', 512, 0.86], ['apple-touch-icon', 180, 1]]) {
  const inner = Math.round(size * ratio);
  await canvas(size).composite([{ input: await art(inner) }]).png().toFile(`public/icons/${name}.png`);
}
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
for (const [name, size] of [['admin-192', 192], ['admin-512', 512], ['admin-maskable-512', 512], ['admin-apple', 180]]) {
  const safe = name.includes('maskable');
  const inner = Math.round(size * (safe ? 0.68 : 0.82));
  const bw = size * (safe ? 0.52 : 0.8), bh = size * (safe ? 0.14 : 0.2), bx = (size - bw) / 2, by = size * (safe ? 0.69 : 0.74);
  const band = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="#f1d684"/>${letters(size / 2, by + bh * 0.26, bh * 0.48)}</svg>`);
  await canvas(size).composite([
    { input: await art(inner), top: Math.round(size * (safe ? 0.08 : 0)), left: Math.round((size - inner) / 2) },
    { input: band },
  ]).png().toFile(`public/icons/${name}.png`);
}
console.log('Icônes générées.');
