import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { admin } from '@/lib/auth';
import { pool } from '@/lib/db';
import { isUuid, slugify } from '@/lib/data';
import { parseProduct } from '@/lib/product-input';

export const POST = admin(async (req: Request) => {
  const body = await req.json().catch(() => null);
  const p = parseProduct(body);
  const images: string[] = Array.isArray(body?.images) ? body.images.filter(isUuid).slice(0, 36) : [];
  if (!p.title) return NextResponse.json({ error: 'Ajoutez un titre.' }, { status: 400 });
  if (!images.length) return NextResponse.json({ error: 'Ajoutez au moins une photo.' }, { status: 400 });

  const slug = `${slugify(p.title)}-${randomBytes(3).toString('hex')}`;
  const db = await pool().connect();
  try {
    await db.query('BEGIN');
    const { rows } = await db.query(
      `INSERT INTO products (slug, title, price_fcfa, sizes, description, category_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [slug, p.title, p.price, p.sizes, p.description, p.categoryId],
    );
    await db.query(
      `UPDATE product_images i SET product_id = $1, position = o.n FROM unnest($2::uuid[]) WITH ORDINALITY AS o(id, n)
       WHERE i.id = o.id AND i.product_id IS NULL`,
      [rows[0].id, images],
    );
    await db.query('COMMIT');
  } catch (e) {
    await db.query('ROLLBACK');
    throw e;
  } finally {
    db.release();
  }
  return NextResponse.json({ slug });
});
