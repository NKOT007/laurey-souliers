import type { Metadata } from 'next';
import { WaIcon } from '@/components/Shell';
import { SHOP, waLink } from '@/lib/shop';

export const metadata: Metadata = { title: 'Contact', alternates: { canonical: '/contact' } };

export default function Page() {
  return (
    <main className="home page">
      <h1>Contact</h1>
      {SHOP.phones.map((p) => (
        <section key={p.wa} className="card glass">
          <h2>{p.label}</h2>
          <a className="btn wa" data-wa target="_blank" rel="noopener" href={waLink(`Bonjour ${SHOP.name}, j'ai une question.`, p.wa)}><WaIcon /> Écrire sur WhatsApp</a>
          <a className="btn ghost-btn" href={`tel:+${p.wa}`}>Appeler</a>
        </section>
      ))}
      <section className="card glass">
        <h2>Livraison</h2>
        <p>{SHOP.delivery}</p>
        <p className="muted">{SHOP.city}, région de l’{SHOP.region}, Cameroun</p>
      </section>
    </main>
  );
}
