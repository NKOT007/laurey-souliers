'use client';
import { useRef, useState } from 'react';
import type { Category } from '@/lib/data';
import { SHOP } from '@/lib/shop';
import { api, json } from './Dashboard';

const SLOTS = ['Photo 1', 'Photo 2', 'Photo 3', 'Photo 4'];
type Shot = { file: File; url: string };

/** Réduit la photo sur le téléphone avant l'envoi (réseau mobile). */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const r = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko()), 'image/jpeg', 0.88));
  } catch { return file; }
}

export default function Publish({ categories, reload }: { categories: Category[]; reload: () => void }) {
  const [photos, setPhotos] = useState<(Shot | null)[]>([null, null, null, null]);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const shots = photos.filter(Boolean) as Shot[];
  function choose(i: number, file: File) {
    const url = URL.createObjectURL(file);
    setPhotos((list) => list.map((s, j) => (j === i ? { file, url } : s)));
  }

  async function publish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(''); setDone('');
    if (!shots.length) { setError('Ajoutez au moins une photo.'); return; }
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const images: string[] = [];
      for (const [i, s] of shots.entries()) {
        setProgress(`Envoi de la photo ${i + 1} sur ${shots.length}…`);
        const body = new FormData();
        body.append('photo', await shrink(s.file), 'photo.jpg');
        images.push((await api('/api/admin/images', { method: 'POST', body })).id);
      }
      setProgress('Publication…');
      const { slug } = await api('/api/admin/products', json('POST', { ...fields, images }));
      setDone(slug);
      shots.forEach((s) => URL.revokeObjectURL(s.url));
      setPhotos([null, null, null, null]); form.current?.reset(); reload();
    } catch (x) {
      setError((x as Error).message);
    } finally { setProgress(''); }
  }

  return (
    <form onSubmit={publish} ref={form}>
      <h1>Publication express</h1>
      <div className="shots">
        {SLOTS.map((label, i) => {
          const s = photos[i];
          return (
            <label key={label} className="shot">
              {s ? <img src={s.url} alt={label} /> : <span>{label}</span>}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files?.[0]; if (f) choose(i, f); e.target.value = ''; }} />
            </label>
          );
        })}
      </div>
      <label className="field">Titre<input name="title" required maxLength={90} placeholder="Sandale noire à brides" /></label>
      <label className="field">Prix en FCFA (facultatif)<input name="price" inputMode="numeric" /></label>
      <label className="field">Tailles ou pointures (facultatif)<input name="sizes" placeholder="37 38 39 · S M L · 90B" /></label>
      <label className="field">Description courte (facultative)<textarea name="description" rows={3} maxLength={600} /></label>
      <label className="field">Famille
        <select name="categoryId"><option value="">Sans famille</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      {done && <p className="success" role="status">Publié en direct. <a className="link" href={`${SHOP.url}/produit/${done}`} target="_blank" rel="noopener">Voir la fiche</a></p>}
      <button className="btn" disabled={!!progress}>{progress || 'Publier en direct'}</button>
    </form>
  );
}
