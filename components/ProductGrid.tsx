'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { Product } from '@/lib/data';
import { fcfa } from '@/lib/shop';

/** Mémorise l'endroit quitté pour y revenir depuis la fiche. */
export const remember = () => { try { sessionStorage.setItem('ls:scroll', String(window.scrollY)); sessionStorage.setItem('ls:from', '1'); } catch {} };

export function useRestoreScroll(ready: boolean) {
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
}

export default function ProductGrid({ products, layout = 'compact' }: { products: Product[]; layout?: 'compact' | 'teaser' }) {
  const grid = useRef<HTMLUListElement>(null);
  // Les articles apparaissent en douceur quand on arrive dessus.
  useEffect(() => {
    const items = grid.current?.querySelectorAll('li');
    if (!items?.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    items.forEach((li) => { if (li.getBoundingClientRect().top > innerHeight) { li.classList.add('wait'); io.observe(li); } });
    return () => { io.disconnect(); items.forEach((li) => li.classList.remove('wait')); };
  }, [products]);
  return (
    <ul className={`grid ${layout}`} ref={grid}>
      {products.map((p, i) => (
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
  );
}
