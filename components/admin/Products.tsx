'use client';
import { useState } from 'react';
import type { Category, Product } from '@/lib/data';
import { fcfa } from '@/lib/shop';
import { api, json } from './Dashboard';

export default function Products({ products, categories, reload }: { products: Product[]; categories: Category[]; reload: () => void }) {
  const [edit, setEdit] = useState('');
  const [error, setError] = useState('');
  const run = (p: Promise<unknown>) => p.then(() => { setError(''); setEdit(''); reload(); }).catch((e) => setError(e.message));

  return (
    <>
      <h1>Modèles</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {!products.length && <p className="muted">Aucun modèle pour l’instant. Utilisez « Publier ».</p>}
      {[...categories, { id: 0, name: 'Sans famille' }].map((c) => {
        const list = products.filter((p) => (c.id ? p.categoryId === c.id : !categories.some((x) => x.id === p.categoryId)));
        if (!list.length) return null;
        return (
          <details key={c.id} className="group" open={list.length <= 8 || undefined}>
            <summary>{c.name}<span>{list.length}</span></summary>
            {list.map((p) => (
              <article key={p.id} className="row-block">
                <div className="model">
                  {p.images[0] && <img src={`/api/images/${p.images[0]}?t=1`} alt="" width={64} height={80} />}
                  <div><strong>{p.title}</strong><br /><span className="muted">{fcfa(p.price)}{p.published ? '' : ', masqué'}</span></div>
                </div>
                <div className="row-actions">
                  <button className="link" onClick={() => setEdit(edit === p.id ? '' : p.id)}>{edit === p.id ? 'Annuler' : 'Modifier'}</button>
                  <button className="link" onClick={() => run(api(`/api/admin/products/${p.id}`, json('PATCH', { published: !p.published })))}>{p.published ? 'Masquer' : 'Remettre en ligne'}</button>
                  <button className="link danger" onClick={() => confirm(`Supprimer « ${p.title} » et ses photos ?`) && run(api(`/api/admin/products/${p.id}`, { method: 'DELETE' }))}>Supprimer</button>
                </div>
                {edit === p.id && (
                  <form onSubmit={(e) => { e.preventDefault(); run(api(`/api/admin/products/${p.id}`, json('PATCH', Object.fromEntries(new FormData(e.currentTarget))))); }}>
                    <label className="field">Titre<input name="title" defaultValue={p.title} required maxLength={90} /></label>
                    <label className="field">Prix en FCFA<input name="price" inputMode="numeric" defaultValue={p.price ?? ''} /></label>
                    <label className="field">Pointures<input name="sizes" defaultValue={p.sizes.join(' ')} /></label>
                    <label className="field">Description<textarea name="description" rows={3} defaultValue={p.description ?? ''} maxLength={600} /></label>
                    <label className="field">Famille<select name="categoryId" defaultValue={p.categoryId ?? ''}><option value="">Sans famille</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                    <button className="btn">Enregistrer</button>
                  </form>
                )}
              </article>
            ))}
          </details>
        );
      })}

      <h2>Grandes familles</h2>
      <p className="muted small">Seules les familles cochées apparaissent dans la boutique.</p>
      {categories.map((c) => (
        <div key={c.id} className="family">
          <label><input type="checkbox" checked={c.visible} onChange={(e) => run(api('/api/admin/categories', json('PATCH', { id: c.id, visible: e.target.checked })))} /> {c.name}</label>
          <button className="link danger" onClick={() => confirm(`Supprimer la famille « ${c.name} » ?`) && run(api(`/api/admin/categories?id=${c.id}`, { method: 'DELETE' }))}>Supprimer</button>
        </div>
      ))}
      <form className="inline" onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget; run(api('/api/admin/categories', json('POST', { name: new FormData(f).get('name') })).then(() => f.reset())); }}>
        <input name="name" placeholder="Escarpins, Sandales…" aria-label="Nouvelle famille" maxLength={30} required />
        <button className="btn ghost-btn">Ajouter</button>
      </form>
    </>
  );
}
