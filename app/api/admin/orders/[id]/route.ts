import { NextResponse } from 'next/server';
import { admin } from '@/lib/auth';
import { q } from '@/lib/db';

export const PATCH = admin(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = Number((await params).id);
  const { status } = await req.json().catch(() => ({}));
  if (!Number.isInteger(id) || !['whatsapp_sent', 'discussing', 'confirmed_delivered'].includes(status))
    return NextResponse.json({ error: 'Statut inconnu.' }, { status: 400 });
  await q(`UPDATE orders SET status=$2, updated_at=now() WHERE id=$1`, [id, status]);
  return NextResponse.json({ ok: true });
});
