export const SHOP = {
  name: 'Golden Shop',
  slogan: 'Chic et belle, l’élégance dans le détail',
  delivery: 'Livraison à Meiganga en 30 minutes. Expédition partout, aux frais du client.',
  facebook: 'https://www.facebook.com/laurey.larose',
  snapchat: 'Laureine ngo',
  city: 'Meiganga',
  region: 'Adamaoua',
  // Les deux numéros reçoivent les commandes.
  phones: [
    { label: '683 54 66 95', wa: '237683546695' },
    { label: '698 48 31 38', wa: '237698483138' },
  ],
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://golden-shop-meiganga.vercel.app',
  cities: ['Meiganga', 'Ngaoundéré', 'Garoua', 'Bertoua', 'Yaoundé', 'Douala'],
};
export const ASK = 'À voir sur WhatsApp';
export const waLink = (text: string, wa: string = SHOP.phones[0].wa) => `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
export const fcfa = (n: number | null | undefined) =>
  n == null ? ASK : `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')} FCFA`;

export type Line = { title: string; size: string | null; qty: number; price: number | null; slug: string };

export function orderMessage(ref: string | null, lines: Line[], name: string, city: string) {
  const total = lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0);
  const open = lines.some((l) => l.price == null);
  return [
    `Bonjour ${SHOP.name}, je souhaite commander${ref ? ` (réf. ${ref})` : ''} :`,
    '',
    ...lines.map((l) => `• ${l.qty} × ${l.title}${l.size ? `, taille ${l.size}` : ''}, ${l.price == null ? 'prix à confirmer' : fcfa(l.price * l.qty)}`),
    '',
    total ? `Total${open ? ' (hors articles à confirmer)' : ''} : ${fcfa(total)}` : 'Total : à confirmer',
    name ? `Nom : ${name}` : null,
    city ? `Ville : ${city}` : null,
  ].filter((x) => x !== null).join('\n');
}
