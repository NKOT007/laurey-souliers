'use client';
import { useRef, useState } from 'react';
import type { Category } from '@/lib/data';
import { api, json } from './Dashboard';

const ANGLES = ['Face', 'Profil', 'Arrière', 'Dessus'];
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
  const [mode, setMode] = useState<'angles' | 'sequence'>('angles');
  const [angles, setAngles] = useState<(Shot | null)[]>([null, null, null, null]);
  const [sequence, setSequence] = useState<Shot[]>([]);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const shot = (file: File): Shot => ({ file, url: URL.createObjectURL(file) });
  const shots = mode === 'angles' ? (angles.filter(Boolean) as Shot[]) : sequence;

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
      setAngles([null, null, null, null]); setSequence([]); form.current?.reset(); reload();
    } catch (x) {
      setError((x as Error).message);
    } finally { setProgress(''); }
  }

  return (
    <form onSubmit={publish} ref={form}>
      <h1>Publication express</h1>
      <div className="chips">
        <button type="button" className="chip" aria-pressed={mode === 'angles'} onClick={() => setMode('angles')}>4 angles</button>
        <button type="button" className="chip" aria-pressed={mode === 'sequence'} onClick={() => setMode('sequence')}>Séquence 360°</button>
      </div>
      {mode === 'angles' ? (
        <div className="shots">
          {ANGLES.map((label, i) => (
            <label key={label} className="shot">
              {angles[i] ? <img src={angles[i]!.url} alt={label} /> : <span>{label}</span>}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files?.[0]; if (f) setAngles((a) => a.map((v, j) => (j === i ? shot(f) : v))); }} />
            </label>
          ))}
        </div>
      ) : (
        <>
          <p className="muted small">Tournez autour de l’article et prenez 12 à 36 photos dans l’ordre. Elles sont classées par nom de fichier.</p>
          <label className="shot wide"><span>{sequence.length ? `${sequence.length} photos choisies` : 'Choisir les photos'}</span>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setSequence([...(e.target.files ?? [])].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })).slice(0, 36).map(shot))} />
          </label>
        </>
      )}
      <label className="field">Titre<input name="title" required maxLength={90} placeholder="Sandale noire à brides" /></label>
      <label className="field">Prix en FCFA (facultatif)<input name="price" inputMode="numeric" /></label>
      <label className="field">Tailles ou pointures (facultatif)<input name="sizes" placeholder="37 38 39 · S M L · 90B" /></label>
      <label className="field">Description courte (facultative)<textarea name="description" rows={3} maxLength={600} /></label>
      <label className="field">Famille
        <select name="categoryId"><option value="">Sans famille</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      {done && <p className="success" role="status">Publié en direct. <a className="link" href={`/produit/${done}`}>Voir la fiche</a></p>}
      <button className="btn" disabled={!!progress}>{progress || 'Publier en direct'}</button>
    </form>
  );
}
