import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import ProductPanel from '@/components/ProductPanel';
import { getProduct } from '@/lib/data';
import { JsonLd } from '@/lib/jsonld';
import { SHOP } from '@/lib/shop';

export const revalidate = 300;
const load = cache(getProduct);
// Chaque fiche est fabriquée à la première visite puis servie depuis le cache.
export const generateStaticParams = () => [];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return { title: 'Modèle indisponible' };
  return {
    title: `${p.title} à Meiganga`,
    description: p.description ?? `${p.title}, chez ${SHOP.name}, Meiganga (Adamaoua).`,
    alternates: { canonical: `/produit/${p.slug}` },
    openGraph: p.images[0] ? { images: [`/api/images/${p.images[0]}`] } : undefined,
  };
}

export default async function Page({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) notFound();
  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Product', name: p.title, description: p.description ?? undefined,
        image: p.images.map((i) => `${SHOP.url}/api/images/${i}`), brand: { '@type': 'Brand', name: SHOP.name },
        ...(p.price != null && { offers: { '@type': 'Offer', price: p.price, priceCurrency: 'XAF', availability: 'https://schema.org/InStock', url: `${SHOP.url}/produit/${p.slug}` } }),
      }} />
      <ProductPanel product={p} />
    </>
  );
}
