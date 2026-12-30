'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Category, Product } from '@/lib/data';
import { fcfa, type Line } from '@/lib/shop';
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
const VIEWS = { home: 'Tableau de bord', publish: 'Publier', orders: 'Commandes', products: 'Modèles' };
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
  const [drop, setDrop] = useState<'' | 'bell' | 'me' | 'menu'>('');

  const load = useCallback(() => api('/api/admin/overview').then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)), []);
  useEffect(() => { load(); const t = setInterval(() => document.visibilityState === 'visible' && load(), 30000); return () => clearInterval(t); }, [load]);

  const go = (v: View) => { setView(v); setDrop(''); window.scrollTo(0, 0); load(); };
  const logout = async () => { await fetch('/api/admin/logout', { method: 'POST' }); window.location.href = '/admin/connexion'; };
  const fresh = data?.orders.filter((o) => o.status === 'whatsapp_sent') ?? [];
  const toggle = (d: typeof drop) => setDrop(drop === d ? '' : d);

  return (
    <div className="admin">
      <header className="bar glass">
        <button className="plain" onClick={() => go('home')} aria-label="Tableau de bord"><Wordmark size={30} /></button>
        <div className="bar-actions">
          <button className="icon-btn" onClick={() => toggle('bell')} aria-expanded={drop === 'bell'} aria-label={`Notifications : ${fresh.length} nouvelle(s) commande(s)`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4l2-2Zm4 4a2 2 0 0 0 4 0" /></svg>
            {fresh.length > 0 && <b className="badge">{fresh.length}</b>}
          </button>
          <button className="icon-btn avatar" onClick={() => toggle('me')} aria-expanded={drop === 'me'} aria-label="Profil Golden Shop">G</button>
          <button className="icon-btn" onClick={() => toggle('menu')} aria-expanded={drop === 'menu'} aria-label="Menu">
            <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
        {drop && (
          <div className="drop">
            {drop === 'bell' && (fresh.length ? fresh.slice(0, 6).map((o) => <button key={o.id} onClick={() => go('orders')}>Commande {o.reference}{o.city ? `, ${o.city}` : ''}</button>) : <p>Aucune nouvelle commande.</p>)}
            {drop === 'me' && <><p><strong>Golden Shop</strong><br />Gérante, Meiganga</p><button onClick={logout}>Se déconnecter</button></>}
            {drop === 'menu' && <>{(Object.keys(VIEWS) as View[]).map((v) => <button key={v} onClick={() => go(v)}>{VIEWS[v]}</button>)}<a href="/">Voir la boutique</a><button onClick={logout}>Se déconnecter</button></>}
          </div>
        )}
      </header>

      <nav className="tabs" aria-label="Sections">
        {(Object.keys(VIEWS) as View[]).map((v) => <button key={v} aria-current={view === v} onClick={() => go(v)}>{v === 'home' ? 'Accueil' : VIEWS[v]}</button>)}
      </nav>

      <main>
        {error && <p className="error" role="alert">{error}</p>}
        {!data ? !error && <p className="muted">Chargement…</p> : view === 'home' ? (
          <>
            <h1>Les 30 derniers jours</h1>
            <dl className="kpis">
              <div><dt>Visites</dt><dd>{data.kpi.visits}</dd></div>
              <div><dt>Clics WhatsApp</dt><dd>{data.kpi.waClicks}</dd><small>{data.kpi.visits ? Math.min(100, Math.round((data.kpi.waSessions / data.kpi.visits) * 100)) : 0} % des visites</small></div>
              <div><dt>Ventes estimées</dt><dd>{fcfa(data.kpi.sales)}</dd><small>{fcfa(data.kpi.pending)} en cours</small></div>
              <div><dt>Modèles actifs</dt><dd>{data.kpi.active}</dd></div>
            </dl>
            <button className="btn" onClick={() => go('publish')}>Publier un modèle</button>
            <h2>Palmarès</h2>
            {data.top.length ? (
              <table><thead><tr><th>Modèle</th><th>Vues</th><th>Rotations</th></tr></thead>
                <tbody>{data.top.map((t) => <tr key={t.id}><td>{t.title}</td><td>{t.views}</td><td>{t.rotations}</td></tr>)}</tbody></table>
            ) : <p className="muted">Le classement apparaît dès les premières consultations.</p>}
          </>
        ) : view === 'publish' ? (
          <Publish categories={data.categories} reload={load} />
        ) : view === 'orders' ? (
          <Orders orders={data.orders} reload={load} setError={setError} />
        ) : (
          <Products products={data.products} categories={data.categories} reload={load} />
        )}
      </main>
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
