export const SHOP = {
  name: 'LAUREY SOULIERS',
  city: 'Meiganga',
  region: 'Adamaoua',
  phone: '+237 699 48 31 38',
  wa: '237699483138',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://laurey-souliers.vercel.app',
  cities: ['Meiganga', 'Ngaoundéré', 'Garoua', 'Bertoua', 'Yaoundé', 'Douala'],
};
export const ASK = 'À voir sur WhatsApp';
export const waLink = (text: string) => `https://wa.me/${SHOP.wa}?text=${encodeURIComponent(text)}`;
export const fcfa = (n: number | null | undefined) =>
  n == null ? ASK : `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')} FCFA`;

export type Line = { title: string; size: string | null; qty: number; price: number | null; slug: string };

export function orderMessage(ref: string | null, lines: Line[], name: string, city: string) {
  const total = lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0);
  const open = lines.some((l) => l.price == null);
  return [
    `Bonjour ${SHOP.name}, je souhaite commander${ref ? ` (réf. ${ref})` : ''} :`,
    '',
    ...lines.map((l) => `• ${l.qty} × ${l.title}, pointure ${l.size ?? 'à confirmer'}, ${l.price == null ? 'prix à confirmer' : fcfa(l.price * l.qty)}`),
    '',
    total ? `Total${open ? ' (hors articles à confirmer)' : ''} : ${fcfa(total)}` : 'Total : à confirmer',
    name ? `Nom : ${name}` : null,
    city ? `Ville : ${city}` : null,
  ].filter((x) => x !== null).join('\n');
}
