import { NextResponse } from 'next/server';
import { admin } from '@/lib/auth';
import { q } from '@/lib/db';
import { isUuid } from '@/lib/data';
import { parseProduct } from '@/lib/product-input';

type Ctx = { params: Promise<{ id: string }> };
const bad = () => NextResponse.json({ error: 'Modèle inconnu.' }, { status: 404 });

export const PATCH = admin(async (req: Request, { params }: Ctx) => {
  const { id } = await params;
  if (!isUuid(id)) return bad();
  const b = await req.json().catch(() => ({}));
  if (typeof b.published === 'boolean') {
    await q(`UPDATE products SET published=$2, updated_at=now() WHERE id=$1`, [id, b.published]);
  } else {
    const p = parseProduct(b);
    if (!p.title) return NextResponse.json({ error: 'Ajoutez un titre.' }, { status: 400 });
    await q(`UPDATE products SET title=$2, price_fcfa=$3, sizes=$4, description=$5, category_id=$6, updated_at=now() WHERE id=$1`,
      [id, p.title, p.price, p.sizes, p.description, p.categoryId]);
  }
  return NextResponse.json({ ok: true });
});

export const DELETE = admin(async (_req: Request, { params }: Ctx) => {
  const { id } = await params;
  if (!isUuid(id)) return bad();
  await q(`DELETE FROM products WHERE id=$1`, [id]);
  return NextResponse.json({ ok: true });
});
