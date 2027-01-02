'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { fcfa, orderMessage, SHOP, waLink } from '@/lib/shop';
import Footer from './Footer';
import Guide from './Guide';
import InstallButton from './InstallButton';
import { Monogram } from './Logo';
import { track } from './track';

export type CartItem = { id: string; slug: string; title: string; price: number | null; size: string | null; image: string | null; qty: number };
const Ctx = createContext<{ add: (i: Omit<CartItem, 'qty'>, from?: HTMLElement | null) => Promise<void> }>({ add: async () => {} });
export const useCart = () => useContext(Ctx);
const same = (a: CartItem, b: { id: string; size: string | null }) => a.id === b.id && a.size === b.size;

export function WaIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.9 5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3a8.2 8.2 0 1 1 6.9 3.8Zm4.5-6.1c-.2-.1-1.500-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.3-2.900c-.2-.4.200-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300a3 3 0 0 0-.9 2.200c0 1.300 1 2.600 1.100 2.700.1.200 1.900 2.900 4.600 4.100 1.700.700 2.400.800 3.200.700.500-.1 1.500-.6 1.800-1.200.2-.6.200-1.100.1-1.200Z" />
    </svg>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  function back() {
    let from = false;
    try { sessionStorage.setItem('ls:restore', '1'); from = !!sessionStorage.getItem('ls:from'); } catch {}
    if (from && history.length > 1) router.back(); else router.push('/');
  }
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const cartRef = useRef<HTMLButtonElement>(null);
  const isAdmin = path.startsWith('/admin');

  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem('ls:cart') || '[]'); if (Array.isArray(v)) setItems(v); } catch {}
    setLoaded(true);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  useEffect(() => { if (loaded) try { localStorage.setItem('ls:cart', JSON.stringify(items)); } catch {} }, [items, loaded]);
  useEffect(() => {
    if (isAdmin) return;
    try { if (!sessionStorage.getItem('ls:visit')) { sessionStorage.setItem('ls:visit', '1'); track('visit'); } } catch {}
  }, [isAdmin]);

  async function add(item: Omit<CartItem, 'qty'>, from?: HTMLElement | null) {
    const target = cartRef.current;
    if (from && target && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
      const ghost = document.createElement('img');
      ghost.src = item.image || '/icons/icon-192.png';
      ghost.alt = '';
      ghost.className = 'ghost';
      const s = Math.min(a.width, 160);
      Object.assign(ghost.style, { width: `${s}px`, height: `${s}px`, left: `${a.left + a.width / 2 - s / 2}px`, top: `${a.top + a.height / 2 - s / 2}px` });
      document.body.appendChild(ghost);
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const anim = ghost.animate(
        [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.45}px, ${dy * 0.75}px) scale(.55)`, opacity: 1, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0.3 }],
        { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' },
      );
      await anim.finished.catch(() => {});
      ghost.remove();
    }
    setItems((l) => l.some((x) => same(x, item)) ? l.map((x) => (same(x, item) ? { ...x, qty: Math.min(9, x.qty + 1) } : x)) : [...l, { ...item, qty: 1 }]);
    track('add_to_cart', item.id);
  }

  if (isAdmin) return <>{children}</>;
  const count = items.reduce((s, i) => s + i.qty, 0);
  return (
    <Ctx.Provider value={{ add }}>
      <div className="splash" aria-hidden="true">
        <Monogram size={112} />
        <p>Bienvenue chez<strong>{SHOP.name}</strong></p>
      </div>
      <header className="bar glass">
        {path.startsWith('/produit')
          ? <button className="nav-back" onClick={back}>‹ Boutique</button>
          : <Link href="/" className="brand"><Monogram size={30} />{SHOP.name}</Link>}
        <InstallButton />
      </header>
      {children}
      <Footer />
      {path === '/' && <Guide />}
      <nav className="tabbar glass" aria-label="Menu principal">
        <Tab href="/" label="Accueil" on={path === '/'} d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />
        <Tab href="/rayons" label="Rayons" on={path === '/rayons'} d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
        <button ref={cartRef} className="tab cart" onClick={() => setOpen(true)} aria-label={`Panier, ${count} article(s)`}>
          <TabIcon d="M5.5 8h13l-.8 12.5H6.3zM9 8V6.5a3 3 0 0 1 6 0V8" />Panier{count > 0 && <b className="badge">{count}</b>}
        </button>
        <Tab href="/contact" label="Contact" on={path === '/contact'} d="M20 12a8 8 0 0 1-11.8 7L4 20l1.2-4A8 8 0 1 1 20 12z" />
        <Tab href="/a-propos" label="À propos" on={path === '/a-propos'} d="M12 3.5a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM12 11v5.500M12 7.500v.5" />
      </nav>
      <WaTracker />
      {open && <CartSheet items={items} setItems={setItems} close={() => setOpen(false)} />}
    </Ctx.Provider>
  );
}

function TabIcon({ d }: { d: string }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
function Tab({ href, label, d, on }: { href: string; label: string; d: string; on: boolean }) {
  return <Link href={href} className="tab" aria-current={on ? 'page' : undefined}><TabIcon d={d} />{label}</Link>;
}

function WaTracker() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-wa]');
      if (a) track('whatsapp_click', a.dataset.product);
    };
    document.addEventListener('click', on);
    return () => document.removeEventListener('click', on);
  }, []);
  return null;
}

function CartSheet({ items, setItems, close }: { items: CartItem[]; setItems: React.Dispatch<React.SetStateAction<CartItem[]>>; close: () => void }) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('Meiganga');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
  const [wa, setWa] = useState(SHOP.phones[0].wa);
  const total = items.reduce((s, i) => s + (i.price ?? 0) * i.qty, 0);
  const qty = (i: CartItem, d: number) => setItems((l) => l.map((x) => (same(x, i) ? { ...x, qty: Math.min(9, x.qty + d) } : x)).filter((x) => x.qty > 0));

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [close]);

  async function order() {
    setBusy(true); setError('');
    let url: string;
    try {
      const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items, name, city, wa }) });
      const data = await res.json();
      if (res.status === 409 || res.status === 400) { setError(data.error); setBusy(false); return; }
      if (!res.ok) throw new Error();
      url = data.url;
    } catch {
      // Réseau faible ou base indisponible : la commande part quand même sur WhatsApp.
      url = waLink(orderMessage(null, items, name.trim(), city), wa);
    }
    track('whatsapp_click');
    setSent(url); setBusy(false);
    window.location.href = url;
  }

  return (
    <div className="overlay" onClick={close}>
      <aside className="sheet" role="dialog" aria-modal="true" aria-label="Votre panier" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head"><h2>Votre panier</h2><button className="link" onClick={close}>Fermer</button></div>
        {sent ? (
          <div className="sent">
            <p>Votre récapitulatif est prêt. Envoyez le message dans WhatsApp pour que la boutique confirme.</p>
            <a className="btn wa" href={sent}><WaIcon /> Ouvrir WhatsApp</a>
            <button className="btn ghost-btn" onClick={() => { setItems([]); close(); }}>C’est envoyé, vider le panier</button>
          </div>
        ) : !items.length ? (
          <p className="muted">Votre panier est vide. Choisissez un article dans la collection.</p>
        ) : (
          <>
            <ul className="lines">
              {items.map((i) => (
                <li key={i.id + i.size}>
                  {i.image ? <img src={i.image} alt="" width={64} height={80} /> : <span />}
                  <div><strong>{i.title}</strong>{i.size && <span className="muted">Taille {i.size}</span>}<span>{fcfa(i.price)}</span></div>
                  <div className="qty"><button onClick={() => qty(i, -1)} aria-label="Retirer un article">−</button><span>{i.qty}</span><button onClick={() => qty(i, 1)} aria-label="Ajouter un article">+</button></div>
                </li>
              ))}
            </ul>
            <label className="field">Votre nom (facultatif)<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" /></label>
            <label className="field">Ville de livraison<select value={city} onChange={(e) => setCity(e.target.value)}>{[...SHOP.cities, 'Autre ville'].map((c) => <option key={c}>{c}</option>)}</select></label>
            <p className="total"><span>Total</span><strong>{total ? fcfa(total) : 'À confirmer'}</strong></p>
            <label className="field">Numéro de la boutique<select value={wa} onChange={(e) => setWa(e.target.value)}>{SHOP.phones.map((p) => <option key={p.wa} value={p.wa}>{p.label}</option>)}</select></label>
            <p className="muted order-note">{SHOP.delivery}</p>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="btn wa" onClick={order} disabled={busy}><WaIcon /> {busy ? 'Préparation…' : 'Passer la commande'}</button>
          </>
        )}
      </aside>
    </div>
  );
}
