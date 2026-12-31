import Catalogue from '@/components/Catalogue';
import { listCategories, listProducts } from '@/lib/data';
import { JsonLd } from '@/lib/jsonld';
import { SHOP } from '@/lib/shop';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);
  return (
    <main className="home">
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'ClothingStore', name: SHOP.name, url: SHOP.url, slogan: SHOP.slogan,
        telephone: SHOP.phones.map((p) => `+${p.wa}`),
        image: `${SHOP.url}/icons/icon-512.png`, currenciesAccepted: 'XAF',
        address: { '@type': 'PostalAddress', addressLocality: 'Meiganga', addressRegion: 'Adamaoua', addressCountry: 'CM' },
      }} />
      <Catalogue products={products} categories={categories}>
        <div className="intro">
          <h1>Boutique.</h1>
          <p>La féminité jusque dans le détail. Livrée à {SHOP.city} en 30 minutes.</p>
        </div>
      </Catalogue>
    </main>
  );
}
