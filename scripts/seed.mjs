// Catalogue de départ, ajouté une seule fois : ensuite tout se gère depuis /admin.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

export async function seed(db) {
  await db.query('CREATE TABLE IF NOT EXISTS seeds (key text PRIMARY KEY)');
  await db.query('BEGIN');
  const first = await db.query("INSERT INTO seeds VALUES ('golden-shop-1') ON CONFLICT DO NOTHING");
  if (first.rowCount) {
    for (const [i, name] of ['Chaussures', 'Sacs', 'Lingerie'].entries()) {
      await db.query('INSERT INTO categories (name, slug, position) VALUES ($1,$2,$3) ON CONFLICT (slug) DO NOTHING', [name, name.toLowerCase(), i]);
    }
    const { rows: [cat] } = await db.query("SELECT id FROM categories WHERE slug = 'chaussures'");
    for (const [slug, title] of [['sandale-noire-a-brides', 'Sandale noire à brides'], ['escarpin-leopard', 'Escarpin léopard']]) {
      const { rows: [p] } = await db.query('INSERT INTO products (slug, title, category_id) VALUES ($1,$2,$3) RETURNING id', [slug, title, cat.id]);
      const file = await readFile(new URL(`../seed/${slug.startsWith('sandale') ? 'sandale-noire' : slug}.jpg`, import.meta.url));
      const full = await sharp(file).webp({ quality: 84 }).toBuffer();
      const thumb = await sharp(file).resize(900, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      await db.query('INSERT INTO product_images (product_id, full_webp, thumb_webp) VALUES ($1,$2,$3)', [p.id, full, thumb]);
    }
  }
  // Photos portées pour les deux premières photos.
  const restyle = await db.query("INSERT INTO seeds VALUES ('golden-shop-photos') ON CONFLICT DO NOTHING");
  if (restyle.rowCount && !first.rowCount) {
    for (const [slug, name] of [['sandale-noire-a-brides', 'sandale-noire'], ['escarpin-leopard', 'escarpin-leopard']]) {
      const { rows: [p] } = await db.query('SELECT id FROM products WHERE slug = $1', [slug]);
      if (!p) continue;
      const file = await readFile(new URL(`../seed/${name}.jpg`, import.meta.url));
      const full = await sharp(file).webp({ quality: 84 }).toBuffer();
      const thumb = await sharp(file).resize(900, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      await db.query('DELETE FROM product_images WHERE product_id = $1', [p.id]);
      await db.query('INSERT INTO product_images (product_id, full_webp, thumb_webp) VALUES ($1,$2,$3)', [p.id, full, thumb]);
    }
  }
  await db.query('COMMIT');
}
