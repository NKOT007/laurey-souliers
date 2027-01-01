'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import ProductGrid, { remember, useRestoreScroll } from './ProductGrid';

type Filters = { search: string; category: number; sort: 'new' | 'asc' | 'desc' };
const INITIAL: Filters = { search: '', category: 0, sort: 'new' };
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Catalogue({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [f, setF] = useState(INITIAL);
  const [ready, setReady] = useState(false);

  // 1) on remet les filtres, 2) puis la position de défilement exacte.
  useEffect(() => {
    try { const v = sessionStorage.getItem('ls:filters'); if (v) setF({ ...INITIAL, ...JSON.parse(v) }); } catch {}
    setReady(true);
  }, []);
  useRestoreScroll(ready);
  useEffect(() => { if (ready) try { sessionStorage.setItem('ls:filters', JSON.stringify(f)); } catch {} }, [f, ready]);

  const shown = useMemo(() => {
    const s = norm(f.search.trim());
    const list = products.filter((p) => (!f.category || p.categoryId === f.category) && (!s || norm(`${p.title} ${p.description ?? ''}`).includes(s)));
    if (f.sort === 'new') return list;
    const dir = f.sort === 'asc' ? 1 : -1;
    // Les modèles sans prix restent toujours à la fin.
    return [...list].sort((a, b) => (a.price == null ? 1 : b.price == null ? -1 : (a.price - b.price) * dir));
  }, [products, f]);

  const families = categories.filter((c) => c.visible);
  const pick = (category: number) => {
    setF((v) => ({ ...v, category }));
    // On remonte au début de la liste si elle est déjà dépassée.
    const list = document.getElementById('nouveautes');
    if (list && (category || list.getBoundingClientRect().top < 0)) requestAnimationFrame(() => list.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };
  const toList = () => document.getElementById('nouveautes')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  const current = families.find((c) => c.id === f.category);
  // Photo d'accueil : la dernière chaussure publiée, sinon le dernier article.
  const shoes = families.find((c) => /chauss/i.test(c.name));
  const hero = products.find((p) => p.categoryId === shoes?.id && p.images[0]) ?? products.find((p) => p.images[0]);

  return (
    <section id="collection" aria-label="Collection">
      {families.length > 0 && (
        <div className="cats">
          <div className="segments glass" role="group" aria-label="Nos rayons">
            {[{ id: 0, name: 'Tout' }, ...families].map((c) => (
              <button key={c.id} aria-pressed={f.category === c.id} onClick={() => pick(c.id)}>{c.name}</button>
            ))}
          </div>
        </div>
      )}
      <div className="hero">
        <h1>Chic et belle<span>jusque dans le détail</span></h1>
        {hero && (
          <Link className="hero-photo" href={`/produit/${hero.slug}`} onClick={remember} aria-label={hero.title}>
            <img src={`/api/images/${hero.images[0]}`} alt={hero.title} />
          </Link>
        )}
        <button className="hero-btn" onClick={toList}>Découvrir la collection</button>
      </div>
      <div className="ribbon" aria-label="Livraison en 30 minutes à Meiganga, expédition partout">
        <div aria-hidden="true">{[0, 1].map((i) => <span key={i}>✦ Livraison en 30 min à Meiganga ✦ Expédition partout </span>)}</div>
      </div>
      <h2 className="title" id="nouveautes">{current?.name ?? 'Les nouveautés'}</h2>
      {products.length > 6 && <div className="tools">
        <input type="search" placeholder="Rechercher un modèle" aria-label="Rechercher un modèle" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value })} />
        <select aria-label="Trier" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value as Filters['sort'] })}>
          <option value="new">Nouveautés</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option>
        </select>
      </div>}
      {!shown.length ? (
        <p className="empty">{products.length ? (f.search ? 'Aucun article ne correspond. Essayez un autre mot.' : 'Bientôt disponible. Demandez-nous les modèles sur WhatsApp.') : 'La collection se prépare. Demandez les modèles disponibles sur WhatsApp.'}</p>
      ) : (
        <ProductGrid products={shown} />
      )}
    </section>
  );
}
