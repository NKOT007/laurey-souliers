'use client';
import { useEffect, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import ProductGrid, { useRestoreScroll } from './ProductGrid';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Rayons({ products, categories }: { products: Product[]; categories: Category[] }) {
  const families = categories.filter((c) => c.visible);
  const [id, setId] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => { setId(Number(new URLSearchParams(location.search).get('r')) || 0); setReady(true); }, []);
  useRestoreScroll(ready);
  const pick = (n: number) => { setId(n); setSearch(''); history.replaceState(null, '', n ? `/rayons?r=${n}` : '/rayons'); };
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'new' | 'asc' | 'desc'>('new');
  // « Autres » : les articles sans rayon visible.
  const others = products.filter((p) => !families.some((c) => c.id === p.categoryId));
  const current = id === -1 && others.length ? { id: -1, name: 'Autres' } : families.find((c) => c.id === id);
  const all = id === -1 ? others : products.filter((p) => p.categoryId === current?.id);
  const s = norm(search.trim());
  let shown = s ? all.filter((p) => norm(p.title).includes(s)) : all;
  // Les modèles sans prix restent toujours à la fin.
  if (sort !== 'new') shown = [...shown].sort((a, b) => (a.price == null ? 1 : b.price == null ? -1 : (a.price - b.price) * (sort === 'asc' ? 1 : -1)));
  return (
    <main className="home page">
      <h1>Nos rayons</h1>
      <div className="wins" role="group" aria-label="Rayons">
        {families.map((c) => {
          const cover = products.find((p) => p.categoryId === c.id && p.images[0]);
          return (
            <button key={c.id} aria-pressed={id === c.id} onClick={() => pick(c.id)}>
              <i>{cover ? <img src={`/api/images/${cover.images[0]}?t=1`} alt="" /> : <b>✦</b>}</i>
              {c.name}
            </button>
          );
        })}
      </div>
      {!current ? <p className="empty">Touchez un rayon pour voir ses articles.</p>
        : !all.length ? <p className="empty">Bientôt disponible. Demandez-nous les modèles sur WhatsApp.</p>
        : <>
          <h2 className="title">{current.name}</h2>
          {all.length > 6 && <div className="tools">
            <input type="search" placeholder="Rechercher" aria-label="Rechercher un article" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select aria-label="Trier" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="new">Nouveautés</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option>
            </select>
          </div>}
          {shown.length ? <ProductGrid products={shown} /> : <p className="empty">Aucun article ne correspond.</p>}
        </>}
    </main>
  );
}
