'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import ProductGrid, { remember, useRestoreScroll } from './ProductGrid';

/** Nombre d'articles montrés par rayon sur l'accueil. */
const TEASER = 3;
const more = (name: string) => `Voir plus ${/^[aeiouyéè]/i.test(name) ? 'd’' : 'de '}${name.toLowerCase()}`;
const scrollTo = (id: number) => document.getElementById(`rayon-${id}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });

export default function Catalogue({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  useEffect(() => setReady(true), []);
  useRestoreScroll(ready);

  const sections = useMemo(() => {
    const families = categories.filter((c) => c.visible);
    const list = families.map((c) => ({ id: c.id, name: c.name, items: products.filter((p) => p.categoryId === c.id) }));
    const others = products.filter((p) => !families.some((c) => c.id === p.categoryId));
    if (others.length) list.push({ id: -1, name: families.length ? 'Autres' : 'Les nouveautés', items: others });
    return list;
  }, [products, categories]);

  // La pastille suit le rayon affiché à l'écran.
  useEffect(() => {
    const spy = () => {
      let on = 0;
      for (const s of sections) if ((document.getElementById(`rayon-${s.id}`)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.45) on = s.id;
      setActive(on);
    };
    spy();
    addEventListener('scroll', spy, { passive: true });
    return () => removeEventListener('scroll', spy);
  }, [sections]);

  // Photo d'accueil : la dernière chaussure publiée, sinon le dernier article.
  const shoes = categories.find((c) => c.visible && /chauss/i.test(c.name));
  const hero = products.find((p) => p.categoryId === shoes?.id && p.images[0]) ?? products.find((p) => p.images[0]);

  return (
    <div id="collection">
      {sections.length > 1 && (
        <div className="cats">
          <div className="segments glass" role="group" aria-label="Nos rayons">
            <button aria-pressed={active === 0} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Tout</button>
            {sections.map((s) => <button key={s.id} aria-pressed={active === s.id} onClick={() => scrollTo(s.id)}>{s.name}</button>)}
          </div>
        </div>
      )}
      <div className="hero">
        <h1>Chic et belle<span>jusque dans le détail</span></h1>
        {hero && (
          <Link className="hero-photo" href={`/produit/${hero.slug}`} onClick={remember} aria-label={hero.title}>
            <img src={`/api/images/${hero.images[0]}`} alt={hero.title} fetchPriority="high" />
          </Link>
        )}
        <button className="hero-btn" onClick={() => sections[0] && scrollTo(sections[0].id)}>Découvrir la collection</button>
      </div>
      <div className="ribbon" aria-label="Livraison en 30 minutes à Meiganga, expédition partout">
        <div aria-hidden="true">{[0, 1].map((i) => <span key={i}>✦ Livraison en 30 min à Meiganga ✦ Expédition partout </span>)}</div>
      </div>
      {!products.length && <p className="empty">La collection se prépare. Demandez les modèles disponibles sur WhatsApp.</p>}
      {products.length > 0 && sections.map((s) => (
        <section key={s.id} className="aisle" id={`rayon-${s.id}`} aria-labelledby={`titre-${s.id}`}>
          <h2 className="title" id={`titre-${s.id}`}>{s.name}</h2>
          {s.items.length ? <ProductGrid layout="teaser" products={s.items.slice(0, TEASER)} /> : <p className="empty">Bientôt disponible.</p>}
          {s.items.length > TEASER && <Link className="btn ghost-btn more" href={`/rayons?r=${s.id}`}>{s.id === -1 ? 'Voir plus' : more(s.name)}</Link>}
        </section>
      ))}
    </div>
  );
}
