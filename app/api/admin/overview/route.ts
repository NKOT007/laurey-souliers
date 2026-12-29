import { NextResponse } from 'next/server';
import { admin } from '@/lib/auth';
import { q } from '@/lib/db';
import { allProducts, listCategories } from '@/lib/data';

export const GET = admin(async () => {
  const [[kpi], orders, top, products, categories] = await Promise.all([
    q(`SELECT
         (SELECT count(*) FROM analytics_events WHERE type='visit' AND created_at > now() - interval '30 days')::int AS visits,
         (SELECT count(*) FROM analytics_events WHERE type='whatsapp_click' AND created_at > now() - interval '30 days')::int AS "waClicks",
         (SELECT count(DISTINCT session_id) FROM analytics_events WHERE type='whatsapp_click' AND created_at > now() - interval '30 days')::int AS "waSessions",
         (SELECT COALESCE(sum(total_fcfa),0) FROM orders WHERE status='confirmed_delivered' AND updated_at > now() - interval '30 days')::int AS sales,
         (SELECT COALESCE(sum(total_fcfa),0) FROM orders WHERE status<>'confirmed_delivered' AND created_at > now() - interval '30 days')::int AS pending,
         (SELECT count(*) FROM products WHERE published)::int AS active`),
    q(`SELECT id, reference, items, total_fcfa AS total, has_unpriced AS "hasUnpriced", customer_name AS name, city, status, created_at AS "createdAt"
       FROM orders ORDER BY created_at DESC LIMIT 100`),
    q(`SELECT p.id, p.title,
         count(*) FILTER (WHERE e.type='product_view')::int AS views,
         count(*) FILTER (WHERE e.type='rotation')::int AS rotations
       FROM analytics_events e JOIN products p ON p.id = e.product_id
       WHERE e.created_at > now() - interval '30 days' AND e.type IN ('product_view','rotation')
       GROUP BY p.id, p.title ORDER BY views DESC, rotations DESC LIMIT 5`),
    allProducts(),
    listCategories(),
  ]);
  return NextResponse.json({ kpi, orders, top, products, categories });
});
