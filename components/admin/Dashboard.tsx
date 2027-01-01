'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import { fcfa, SHOP, type Line } from '@/lib/shop';
import InstallButton from '../InstallButton';
import { Wordmark } from '../Logo';
import Publish from './Publish';
import Products from './Products';

type Order = { id: number; reference: string; items: Line[]; total: number; hasUnpriced: boolean; name: string | null; city: string | null; status: string; createdAt: string };
export type Overview = {
  kpi: { visits: number; waClicks: number; waSessions: number; sales: number; pending: number; active: number };
  orders: Order[]; top: { id: string; title: string; views: number; rotations: number }[];
  products: Product[]; categories: Category[];
};
export const STATUS: Record<string, string> = { whatsapp_sent: 'Envoyée sur WhatsApp', discussing: 'En discussion', confirmed_delivered: 'Confirmée et livrée' };
const VIEWS = { home: 'Accueil', publish: 'Publier', orders: 'Commandes', products: 'Modèles', more: 'Plus' };
const ICONS = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  publish: 'M12 5v14M5 12h14',
  orders: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  products: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};
type View = keyof typeof VIEWS;

export async function api(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  if (res.status === 401) { window.location.href = '/admin/connexion'; throw new Error('Session expirée.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Action impossible. Réessayez.');
  return data;
}
export const json = (method: string, body: object): RequestInit => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export default function Dashboard() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const [view, setView] = useState<View>('home');

  const load = useCallback(() => api('/api/admin/overview').then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); const t = setInterval(() => document.visibilityState === 'visible' && load(), 30000); return () => clearInterval(t); }, [load]);

  const go = (v: View) => { setView(v); window.scrollTo(0, 0); load(); };
  const logout = async () => { await fetch('/api/admin/logout', { method: 'POST' }); window.location.href = '/admin/connexion'; };
  const fresh = data?.orders.filter((o) => o.status === 'whatsapp_sent') ?? [];

  return (
    <div className="admin">
      <header className="bar glass">
        <button className="plain" onClick={() => go('home')} aria-label="Tableau de bord"><Wordmark size={30} /></button>
        <InstallButton name="GS Admin" label="Installer l’app admin" />
      </header>

      <main>
        {error && <p className="error" role="alert">{error}</p>}
        {/* Toujours présent : un envoi de photos continue même si on change d'écran. */}
        {data && <div hidden={view !== 'publish'}><Publish categories={data.categories} products={data.products} reload={load} /></div>}
        {!data ? !error && <p className="muted">Chargement…</p> : view === 'publish' ? null : view === 'home' ? (
          <>
            <h1>Les 30 derniers jours</h1>
            <dl className="kpis">
              <div><dt>Visites</dt><dd>{data.kpi.visits}</dd></div>
              <div><dt>Clics WhatsApp</dt><dd>{data.kpi.waClicks}</dd><small>{data.kpi.visits ? Math.min(100, Math.round((data.kpi.waSessions / data.kpi.visits) * 100)) : 0} % des visites</small></div>
              <div><dt>Ventes estimées</dt><dd>{fcfa(data.kpi.sales)}</dd><small>{fcfa(data.kpi.pending)} en cours</small></div>
              <div><dt>Modèles actifs</dt><dd>{data.kpi.active}</dd></div>
            </dl>
            <button className="btn" onClick={() => go('publish')}>Publier des articles</button>
            <h2>Palmarès</h2>
            {data.top.length ? (
              <table><thead><tr><th>Modèle</th><th>Vues</th></tr></thead>
                <tbody>{data.top.map((t) => <tr key={t.id}><td>{t.title}</td><td>{t.views}</td></tr>)}</tbody></table>
            ) : <p className="muted">Le classement apparaît dès les premières consultations.</p>}
          </>
        ) : view === 'orders' ? (
          <Orders orders={data.orders} reload={load} setError={setError} />
        ) : view === 'products' ? (
          <Products products={data.products} categories={data.categories} reload={load} />
        ) : (
          <>
            <h1>Plus</h1>
            <button className="btn ghost-btn" onClick={() => go('products')}>Gérer les rayons</button>
            <a className="btn ghost-btn" href={SHOP.url} target="_blank" rel="noopener">Voir la boutique</a>
            <button className="btn" onClick={logout}>Se déconnecter</button>
          </>
        )}
      </main>

      <nav className="tabbar glass" aria-label="Sections">
        {(Object.keys(VIEWS) as View[]).map((v) => (
          <button key={v} className={v === 'publish' ? 'tab add' : 'tab'} aria-current={view === v ? 'page' : undefined} onClick={() => go(v)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[v]} /></svg>
            {VIEWS[v]}
            {v === 'orders' && fresh.length > 0 && <b className="badge">{fresh.length}</b>}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Orders({ orders, reload, setError }: { orders: Order[]; reload: () => void; setError: (s: string) => void }) {
  return (
    <>
      <h1>Commandes WhatsApp</h1>
      {!orders.length && <p className="muted">Les commandes passées depuis la boutique apparaissent ici.</p>}
      {orders.map((o) => (
        <article key={o.id} className="row-block">
          <header><strong>{o.reference}</strong><time dateTime={o.createdAt}>{new Date(o.createdAt).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</time></header>
          <ul>{o.items.map((l, i) => <li key={i}>{l.qty} × {l.title}{l.size ? `, taille ${l.size}` : ''}</li>)}</ul>
          <p>{o.total ? fcfa(o.total) : 'Prix à confirmer'}{o.total > 0 && o.hasUnpriced ? ' + articles à confirmer' : ''}<br /><span className="muted">{[o.name, o.city].filter(Boolean).join(', ') || 'Cliente non renseignée'}</span></p>
          <label className="field">Statut
            <select value={o.status} onChange={(e) => api(`/api/admin/orders/${o.id}`, json('PATCH', { status: e.target.value })).then(reload).catch((x) => setError(x.message))}>
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </article>
      ))}
    </>
  );
}
