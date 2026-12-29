import { isAdmin } from '@/lib/auth';
import { hasDb, q } from '@/lib/db';
import { isUuid } from '@/lib/data';

const TYPES = ['visit', 'product_view', 'rotation', 'zoom', 'add_to_cart', 'whatsapp_click'];

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  // Les passages de la gérante ne faussent pas les statistiques.
  if (hasDb() && TYPES.includes(b?.type) && !(await isAdmin())) {
    const product = isUuid(b.productId) ? b.productId : null;
    await q(
      `INSERT INTO analytics_events (type, product_id, session_id)
       VALUES ($1, (SELECT id FROM products WHERE id = $2::uuid), $3)`,
      [b.type, product, String(b.session ?? '').slice(0, 40)],
    ).catch((e) => console.error('events', e));
  }
  return new Response(null, { status: 204 });
}
