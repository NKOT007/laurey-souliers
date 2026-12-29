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
        '@context': 'https://schema.org', '@type': 'ShoeStore', name: SHOP.name, url: SHOP.url, telephone: '+237699483138',
        image: `${SHOP.url}/icons/icon-512.png`, currenciesAccepted: 'XAF',
        address: { '@type': 'PostalAddress', addressLocality: 'Meiganga', addressRegion: 'Adamaoua', addressCountry: 'CM' },
        areaServed: SHOP.cities,
      }} />
      <div className="intro">
        <h1>Chaussures femme à Meiganga</h1>
        <p>Choisissez votre paire, commandez sur WhatsApp. Expédition possible dans les grandes villes du Cameroun.</p>
      </div>
      <Catalogue products={products} categories={categories} />
    </main>
  );
}
