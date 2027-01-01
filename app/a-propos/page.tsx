import type { Metadata } from 'next';
import { Monogram } from '@/components/Logo';
import Replay from '@/components/Replay';
import { SHOP } from '@/lib/shop';

export const metadata: Metadata = { title: 'À propos', alternates: { canonical: '/a-propos' } };

export default function Page() {
  return (
    <main className="home page">
      <h1>À propos</h1>
      <section className="card glass">
        <Monogram size={84} />
        <h2>{SHOP.name}</h2>
        <p>{SHOP.slogan}.</p>
        <p className="muted">Chaussures, sacs et lingerie pour femmes. La féminité jusque dans le détail.</p>
      </section>
      <section className="card glass">
        <h2>Comment commander</h2>
        <ol className="how">
          <li>Choisissez un article et votre taille.</li>
          <li>Ajoutez-le au panier.</li>
          <li>Envoyez la commande sur WhatsApp : la boutique confirme.</li>
        </ol>
        <Replay />
      </section>
    </main>
  );
}
