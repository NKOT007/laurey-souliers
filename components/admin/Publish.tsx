'use client';
import { useEffect, useRef, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import { SHOP } from '@/lib/shop';
import { api, json } from './Dashboard';

type Shot = { key: string; file: File; url: string };

/** Réduit la photo sur le téléphone avant l'envoi (réseau mobile). */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const r = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * r); c.height = Math.round(bmp.height * r);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return await new Promise((ok, ko) => c.toBlob((b) => (b ? ok(b) : ko()), 'image/jpeg', 0.88));
  } catch { return file; }
}

/** « Chaussures » + 12 → « Chaussure 12 », à la suite de ce qui existe déjà. */
function naming(category: Category, products: Product[]) {
  const base = category.name.replace(/s$/i, '');
  const used = products.map((p) => (p.title.startsWith(`${base} `) ? Number(p.title.slice(base.length + 1)) || 0 : 0));
  const first = Math.max(0, ...used) + 1;
  return (i: number) => `${base} ${first + i}`;
}

export default function Publish({ categories, products, reload }: { categories: Category[]; products: Product[]; reload: () => void }) {
  const [categoryId, setCategoryId] = useState('');
  const [shots, setShots] = useState<Shot[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const busy = !!progress;

  // Évite de fermer l'application pendant l'envoi.
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    const lock = (navigator as any).wakeLock?.request('screen').catch(() => null);
    return () => { removeEventListener('beforeunload', warn); lock?.then((l: any) => l?.release()); };
  }, [busy]);

  function add(files: File[]) {
    setError(''); setDone(0);
    setShots((list) => [...list, ...files.map((file, i) => ({ key: `${Date.now()}-${i}-${file.name}`, file, url: URL.createObjectURL(file) }))]);
  }
  function remove(shot: Shot) {
    URL.revokeObjectURL(shot.url);
    setShots((list) => list.filter((s) => s !== shot));
  }

  async function publish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(''); setDone(0);
    const category = categories.find((c) => String(c.id) === categoryId);
    if (!category) { setError('Choisissez le rayon.'); return; }
    if (!shots.length) { setError('Choisissez au moins une photo.'); return; }
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const title = naming(category, products);
    const batch = [...shots];
    let sent = 0, reason = '';
    setProgress({ done: 0, total: batch.length });
    // De la dernière à la première : la boutique affiche ainsi les photos dans l'ordre choisi.
    for (let i = batch.length - 1; i >= 0; i--) {
      const s = batch[i];
      try {
        const body = new FormData();
        body.append('photo', await shrink(s.file), 'photo.jpg');
        const { id } = await api('/api/admin/images', { method: 'POST', body });
        await api('/api/admin/products', json('POST', { ...fields, categoryId, title: title(i), images: [id] }));
        sent++;
        remove(s);
      } catch (x) {
        reason = (x as Error).message;
        // Réseau coupé : inutile d'insister sur les photos suivantes.
        if (!navigator.onLine) break;
      }
      setProgress({ done: batch.length - i, total: batch.length });
    }
    setProgress(null); setDone(sent); reload();
    const left = batch.length - sent;
    if (left) setError(`${left} photo${left > 1 ? 's' : ''} non publiée${left > 1 ? 's' : ''} (${reason}). Appuyez de nouveau sur Publier.`);
    else form.current?.reset();
  }

  const n = shots.length;
  return (
    <form onSubmit={publish} ref={form}>
      <h1>Publier des articles</h1>
      <p className="muted">Une photo = un article. Choisissez-en autant que vous voulez d’un coup.</p>

      <div className="choices" role="group" aria-label="Rayon">
        {categories.map((c) => (
          <button type="button" key={c.id} disabled={busy} aria-pressed={categoryId === String(c.id)} onClick={() => { setCategoryId(String(c.id)); setError(''); }}>{c.name}</button>
        ))}
      </div>

      <label className="pick">
        <span>{n ? 'Ajouter d’autres photos' : 'Choisir les photos'}</span>
        <input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => { add([...(e.target.files ?? [])]); e.target.value = ''; }} />
      </label>

      {n > 0 && (
        <>
          <p><strong>{n} photo{n > 1 ? 's' : ''}</strong></p>
          <ul className="picked">
            {shots.map((s) => (
              <li key={s.key}>
                <img src={s.url} alt="" loading="lazy" decoding="async" />
                {!busy && <button type="button" aria-label="Retirer cette photo" onClick={() => remove(s)}>×</button>}
              </li>
            ))}
          </ul>
        </>
      )}

      <label className="field">Prix en FCFA, le même pour toutes (facultatif)<input name="price" inputMode="numeric" /></label>
      <label className="field">Tailles ou pointures (facultatif)<input name="sizes" placeholder="37 38 39 · S M L · 90B" /></label>

      {progress && (
        <div role="status">
          <progress value={progress.done} max={progress.total} />
          <p>{progress.done} sur {progress.total}. Laissez l’application ouverte.</p>
        </div>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {done > 0 && <p className="success" role="status">{done} article{done > 1 ? 's' : ''} en ligne. <a className="link" href={SHOP.url} target="_blank" rel="noopener">Voir la boutique</a></p>}
      <button className="btn" disabled={busy}>{busy ? 'Envoi en cours…' : n > 1 ? `Publier les ${n} articles` : 'Publier'}</button>
    </form>
  );
}
