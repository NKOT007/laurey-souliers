import type { MetadataRoute } from 'next';
import { listProducts } from '@/lib/data';
import { SHOP } from '@/lib/shop';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [{ url: SHOP.url }, ...(await listProducts()).map((p) => ({ url: `${SHOP.url}/produit/${p.slug}`, lastModified: new Date(p.createdAt) }))];
}
