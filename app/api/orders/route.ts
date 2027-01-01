import { NextResponse } from 'next/server';
import { clientHash } from '@/lib/auth';
import { q } from '@/lib/db';
import { isUuid } from '@/lib/data';
import { orderMessage, SHOP, waLink, type Line } from '@/lib/shop';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const wanted: { id: string; size: string | null; qty: number }[] = Array.isArray(body?.items) ? body.items.slice(0, 20) : [];
  if (!wanted.length || !wanted.every((i) => isUuid(i?.id))) return NextResponse.json({ error: 'Panier vide.' }, { status: 400 });

  const client = await clientHash();
  const [{ n }] = await q<{ n: number }>(`SELECT count(*)::int AS n FROM orders WHERE client_hash = $1 AND created_at > now() - interval '10 minutes'`, [client]);
  if (n >= 30) return NextResponse.json({ error: 'Trop de commandes en peu de temps.' }, { status: 429 });

  // Titres et prix relus dans Neon : le navigateur ne fixe jamais un prix.
  const rows = await q<{ id: string; slug: string; title: string; price: number | null; sizes: string[] }>(
    `SELECT id, slug, title, price_fcfa AS price, sizes FROM products WHERE published AND id = ANY($1::uuid[])`,
    [wanted.map((i) => i.id)],
  );
  const lines: (Line & { id: string })[] = wanted.flatMap((w) => {
    const p = rows.find((r) => r.id === w.id);
    if (!p) return [];
    const size = typeof w.size === 'string' && p.sizes.includes(w.size) ? w.size : null;
    return [{ id: p.id, slug: p.slug, title: p.title, price: p.price, size, qty: Math.min(9, Math.max(1, Math.trunc(Number(w.qty)) || 1)) }];
  });
  if (!lines.length) return NextResponse.json({ error: "Ces articles ne sont plus disponibles." }, { status: 409 });

  const name = String(body.name ?? '').trim().slice(0, 60);
  const city = SHOP.cities.includes(body.city) || body.city === 'Autre ville' ? body.city : '';
  const reference = `GS-${Date.now().toString(36).slice(-5).toUpperCase()}${Math.floor(Math.random() * 36).toString(36).toUpperCase()}`;
  await q(
    `INSERT INTO orders (reference, items, total_fcfa, has_unpriced, customer_name, city, client_hash) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [reference, JSON.stringify(lines), lines.reduce((s, l) => s + (l.price ?? 0) * l.qty, 0), lines.some((l) => l.price == null), name || null, city || null, client],
  );
  return NextResponse.json({ reference, url: waLink(orderMessage(reference, lines, name, city), SHOP.phones.find((p) => p.wa === body.wa)?.wa) });
}
