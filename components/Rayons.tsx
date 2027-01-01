'use client';
import { useEffect, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import ProductGrid, { useRestoreScroll } from './ProductGrid';

export default function Rayons({ products, categories }: { products: Product[]; categories: Category[] }) {
  const families = categories.filter((c) => c.visible);
  const [id, setId] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => { setId(Number(new URLSearchParams(location.search).get('r')) || 0); setReady(true); }, []);
  useRestoreScroll(ready);
  const pick = (n: number) => { setId(n); history.replaceState(null, '', n ? `/rayons?r=${n}` : '/rayons'); };
  const current = families.find((c) => c.id === id);
  const shown = products.filter((p) => p.categoryId === current?.id);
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
        : shown.length ? <><h2 className="title">{current.name}</h2><ProductGrid products={shown} /></>
        : <p className="empty">Bientôt disponible. Demandez-nous les modèles sur WhatsApp.</p>}
    </main>
  );
}
