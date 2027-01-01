'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import { fcfa } from '@/lib/shop';

type Filters = { search: string; category: number; sort: 'new' | 'asc' | 'desc' };
const INITIAL: Filters = { search: '', category: 0, sort: 'new' };
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function Catalogue({ products, categories }: { products: Product[]; categories: Category[] }) {
  const tools = useRef<HTMLDivElement>(null);
  const [f, setF] = useState(INITIAL);
  const [ready, setReady] = useState(false);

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

  const families = categories.filter((c) => c.visible);
  const remember = () => { try { sessionStorage.setItem('ls:scroll', String(window.scrollY)); sessionStorage.setItem('ls:from', '1'); } catch {} };
  const toList = () => document.getElementById('nouveautes')?.scrollIntoView({ block: 'start', behavior: 'smooth' });

  const pick = (category: number) => {
    setF((v) => ({ ...v, category: v.category === category ? 0 : category }));
    if (category !== f.category) requestAnimationFrame(toList);
  };
  const current = families.find((c) => c.id === f.category);
  // Photo d'accueil : la dernière chaussure publiée, sinon le dernier article.
  const shoes = families.find((c) => /chauss/i.test(c.name));
  const hero = products.find((p) => p.categoryId === shoes?.id && p.images[0]) ?? products.find((p) => p.images[0]);

  // Les articles apparaissent en douceur quand on arrive dessus.
  const grid = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const items = grid.current?.querySelectorAll('li');
    if (!items?.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    items.forEach((li) => { if (li.getBoundingClientRect().top > innerHeight) { li.classList.add('wait'); io.observe(li); } });
    return () => { io.disconnect(); items.forEach((li) => li.classList.remove('wait')); };
  }, [shown]);

  return (
    <section id="collection" aria-label="Collection">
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
      {families.length > 0 && (
        <>
          <h2 className="title">Nos rayons</h2>
          <div className="wins" role="group" aria-label="Catégories">
            {families.map((c) => {
              const cover = products.find((p) => p.categoryId === c.id && p.images[0]);
              return (
                <button key={c.id} aria-pressed={f.category === c.id} onClick={() => pick(c.id)}>
                  <i>{cover ? <img src={`/api/images/${cover.images[0]}?t=1`} alt="" /> : <b>✦</b>}</i>
                  {c.name}
                </button>
              );
            })}
          </div>
        </>
      )}
      <h2 className="title" id="nouveautes">{current?.name ?? 'Les nouveautés'}</h2>
      {current && <p className="all"><button onClick={() => setF({ ...f, category: 0 })}>Voir tous les articles</button></p>}
      {products.length > 6 && <div className="tools" ref={tools}>
        <input type="search" placeholder="Rechercher un modèle" aria-label="Rechercher un modèle" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value })} />
        <select aria-label="Trier" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value as Filters['sort'] })}>
          <option value="new">Nouveautés</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option>
        </select>
      </div>}
      {!shown.length ? (
        <p className="empty">{products.length ? (f.search ? 'Aucun article ne correspond. Essayez un autre mot.' : 'Bientôt disponible. Demandez-nous les modèles sur WhatsApp.') : 'La collection se prépare. Demandez les modèles disponibles sur WhatsApp.'}</p>
      ) : (
        <ul className="grid" ref={grid}>
          {shown.map((p, i) => (
            <li key={p.id}>
              <Link href={`/produit/${p.slug}`} onClick={remember}>
                <div className="frame">
                  {p.images[0] && <img src={`/api/images/${p.images[0]}?t=1`} alt={p.title} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />}
                </div>
                <h3>{p.title}</h3>
                <p>{fcfa(p.price)}</p>
                <span className="want">Je le veux</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
