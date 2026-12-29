'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/data';
import { ASK, fcfa, SHOP, waLink } from '@/lib/shop';
import { useCart, WaIcon } from './Shell';
import { track } from './track';
import Viewer from './Viewer';

export default function ProductPanel({ product: p }: { product: Product }) {
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0] : null);
  const [warn, setWarn] = useState(false);
  const [busy, setBusy] = useState(false);
  const { add } = useCart();
  const router = useRouter();

  useEffect(() => { window.scrollTo(0, 0); track('product_view', p.id); }, [p.id]);

  function back() {
    let from = false;
    try { sessionStorage.setItem('ls:restore', '1'); from = !!sessionStorage.getItem('ls:from'); } catch {}
    if (from && history.length > 1) router.back(); else router.push('/#collection');
  }
  async function addToCart() {
    if (p.sizes.length && !size) { setWarn(true); return; }
    setBusy(true);
    await add({ id: p.id, slug: p.slug, title: p.title, price: p.price, size, image: p.images[0] ? `/api/images/${p.images[0]}?t=1` : null }, document.getElementById('viewer-img'));
    setTimeout(back, 250);
  }

  return (
    <main className="product">
      <button className="link back" onClick={back}>Retour à la collection</button>
      <Viewer images={p.images} title={p.title} productId={p.id} />
      <div className="info">
        <h1>{p.title}</h1>
        <p className="price">{fcfa(p.price)}</p>
        <h2>Pointures</h2>
        {p.sizes.length ? (
          <div className="chips wrap" role="group" aria-label="Choisir une pointure">
            {p.sizes.map((s) => <button key={s} className="chip size" aria-pressed={size === s} onClick={() => { setSize(s); setWarn(false); }}>{s}</button>)}
          </div>
        ) : <p className="muted">{ASK}</p>}
        {warn && <p className="error" role="alert">Choisissez d’abord votre pointure.</p>}
        <h2>Description</h2>
        <p>{p.description ?? <span className="muted">{ASK}</span>}</p>
        <div className="actions">
          <button className="btn" onClick={addToCart} disabled={busy}>{busy ? 'Ajouté au panier' : 'Ajouter au panier'}</button>
          <a className="btn wa" data-wa data-product={p.id} target="_blank" rel="noopener"
            href={waLink(`Bonjour ${SHOP.name}, je suis intéressée par « ${p.title} »${size ? ` en ${size}` : ''}. ${SHOP.url}/produit/${p.slug}`)}>
            <WaIcon /> Demander conseil
          </a>
        </div>
      </div>
    </main>
  );
}
