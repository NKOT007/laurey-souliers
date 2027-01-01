import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { admin } from '@/lib/auth';
import { q } from '@/lib/db';

export const POST = admin(async (req: Request) => {
  const file = (await req.formData()).get('photo');
  if (!(file instanceof File) || file.size > 4_000_000) return NextResponse.json({ error: 'Photo manquante ou trop lourde.' }, { status: 400 });
  let full: Buffer, thumb: Buffer;
  try {
    // Réencodage en WebP : oriente la photo, retire les métadonnées (dont le GPS).
    const src = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 }).rotate();
    full = await src.clone().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    thumb = await src.clone().resize(900, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
  } catch {
    return NextResponse.json({ error: "Ce fichier n'est pas une photo lisible." }, { status: 400 });
  }
  await q(`DELETE FROM product_images WHERE product_id IS NULL AND created_at < now() - interval '1 day'`);
  const [row] = await q<{ id: string }>(`INSERT INTO product_images (full_webp, thumb_webp) VALUES ($1,$2) RETURNING id`, [full, thumb]);
  return NextResponse.json(row);
});
