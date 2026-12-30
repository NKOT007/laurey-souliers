'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import { fcfa } from '@/lib/shop';

type Filters = { search: string; category: number; sort: 'new' | 'asc' | 'desc' };
const INITIAL: Filters = { search: '', category: 0, sort: 'new' };
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Catalogue({ products, categories, children }: { products: Product[]; categories: Category[]; children?: React.ReactNode }) {
  const tools = useRef<HTMLDivElement>(null);
  const [f, setF] = useState(INITIAL);
  const [ready, setReady] = useState(false);
  const grid = useRef<HTMLUListElement>(null);

  // 1) on remet les filtres, 2) puis la position de défilement exacte.
  useEffect(() => {
    try { const v = sessionStorage.getItem('ls:filters'); if (v) setF({ ...INITIAL, ...JSON.parse(v) }); } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      if (!sessionStorage.getItem('ls:restore')) return;
      const y = Number(sessionStorage.getItem('ls:scroll'));
      requestAnimationFrame(() => requestAnimationFrame(() => {
        window.scrollTo({ top: y, behavior: 'instant' });
        sessionStorage.removeItem('ls:restore');
      }));
    } catch {}
  }, [ready]);
  useEffect(() => { if (ready) try { sessionStorage.setItem('ls:filters', JSON.stringify(f)); } catch {} }, [f, ready]);

  const shown = useMemo(() => {
    const s = norm(f.search.trim());
    const list = products.filter((p) => (!f.category || p.categoryId === f.category) && (!s || norm(`${p.title} ${p.description ?? ''}`).includes(s)));
    if (f.sort === 'new') return list;
    const dir = f.sort === 'asc' ? 1 : -1;
    // Les modèles sans prix restent toujours à la fin.
    return [...list].sort((a, b) => (a.price == null ? 1 : b.price == null ? -1 : (a.price - b.price) * dir));
  }, [products, f]);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { e.target.classList.toggle('lift', e.intersectionRatio > 0.6); if (e.isIntersecting) e.target.classList.add('seen'); }), { threshold: [0, 0.6, 1], rootMargin: '-6% 0px -10% 0px' });
    grid.current?.querySelectorAll('li').forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [shown]);

  const families = categories.filter((c) => c.visible);
  const remember = () => { try { sessionStorage.setItem('ls:scroll', String(window.scrollY)); sessionStorage.setItem('ls:from', '1'); } catch {} };

  const pick = (category: number) => {
    setF((v) => ({ ...v, category }));
    if (category) requestAnimationFrame(() => tools.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  };

  return (
    <section id="collection" aria-label="Collection">
      {families.length > 0 && (
        <div className="chips cats glass" role="group" aria-label="Catégories">
          {[{ id: 0, name: 'Tout' }, ...families].map((c) => (
            <button key={c.id} className="chip" aria-pressed={f.category === c.id} onClick={() => pick(c.id)}>{c.name}</button>
          ))}
        </div>
      )}
      {children}
      <div className="tools" ref={tools}>
        <input type="search" placeholder="Rechercher un modèle" aria-label="Rechercher un modèle" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value })} />
        <select aria-label="Trier" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value as Filters['sort'] })}>
          <option value="new">Nouveautés</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option>
        </select>
      </div>
      {!shown.length ? (
        <p className="empty">{products.length ? (f.search ? 'Aucun article ne correspond. Essayez un autre mot.' : 'Bientôt disponible. Demandez-nous les modèles sur WhatsApp.') : 'La collection se prépare. Demandez les modèles disponibles sur WhatsApp.'}</p>
      ) : (
        <ul className="grid" ref={grid}>
          {shown.map((p, i) => (
            <li key={p.id}>
              <Link href={`/produit/${p.slug}`} onClick={remember}>
                <div className="frame">
                  {p.images[0] && <img src={`/api/images/${p.images[0]}?t=1`} alt={p.title} width={600} height={750} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />}
                </div>
                <h3>{p.title}</h3>
                <p>{fcfa(p.price)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
