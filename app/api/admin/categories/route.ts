import { NextResponse } from 'next/server';
import { admin } from '@/lib/auth';
import { q } from '@/lib/db';
import { slugify } from '@/lib/data';

export const POST = admin(async (req: Request) => {
  const name = String((await req.json().catch(() => ({}))).name ?? '').trim().slice(0, 30);
  if (!name) return NextResponse.json({ error: 'Nom de famille vide.' }, { status: 400 });
  await q(`INSERT INTO categories (name, slug) VALUES ($1,$2) ON CONFLICT (slug) DO NOTHING`, [name, slugify(name)]);
  return NextResponse.json({ ok: true });
});

export const PATCH = admin(async (req: Request) => {
  const b = await req.json().catch(() => ({}));
  await q(`UPDATE categories SET visible=$2 WHERE id=$1`, [Number(b.id) || 0, Boolean(b.visible)]);
  return NextResponse.json({ ok: true });
});

export const DELETE = admin(async (req: Request) => {
  await q(`DELETE FROM categories WHERE id=$1`, [Number(new URL(req.url).searchParams.get('id')) || 0]);
  return NextResponse.json({ ok: true });
});
