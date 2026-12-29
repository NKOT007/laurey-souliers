import { hasDb, q } from '@/lib/db';
import { isUuid } from '@/lib/data';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasDb() || !isUuid(id)) return new Response('Introuvable', { status: 404 });
  const column = new URL(req.url).searchParams.has('t') ? 'thumb_webp' : 'full_webp'; // liste fermée
  const [row] = await q<{ data: Buffer }>(`SELECT ${column} AS data FROM product_images WHERE id = $1`, [id]);
  if (!row) return new Response('Introuvable', { status: 404 });
  return new Response(new Uint8Array(row.data), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' },
  });
}
