import { hasDb, q } from './db';

export type Product = {
  id: string; slug: string; title: string; price: number | null; sizes: string[];
  description: string | null; categoryId: number | null; published: boolean;
  createdAt: string; images: string[];
};
export type Category = { id: number; name: string; visible: boolean };

const SELECT = `
  SELECT p.id, p.slug, p.title, p.price_fcfa AS price, p.sizes, p.description,
         p.category_id AS "categoryId", p.published, p.created_at::text AS "createdAt",
         COALESCE((SELECT array_agg(i.id::text ORDER BY i.position) FROM product_images i WHERE i.product_id = p.id), '{}') AS images
  FROM products p`;

/** La vitrine reste affichable si la base n'est pas encore reliée ou ne répond pas. */
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDb()) return fallback;
  try { return await fn(); } catch (e) { console.error('db', e); return fallback; }
}

export const listProducts = () => safe(() => q<Product>(`${SELECT} WHERE p.published ORDER BY p.created_at DESC LIMIT 300`), []);
export const getProduct = (slug: string) =>
  safe(async () => (await q<Product>(`${SELECT} WHERE p.published AND p.slug = $1`, [slug]))[0] ?? null, null);
export const listCategories = () =>
  safe(() => q<Category>(`SELECT id, name, visible FROM categories ORDER BY position, name`), []);
export const allProducts = () => q<Product>(`${SELECT} ORDER BY p.created_at DESC`);

export const img = (id: string, thumb = false) => `/api/images/${id}${thumb ? '?t=1' : ''}`;
export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'modele';
export const isUuid = (s: unknown): s is string => typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
