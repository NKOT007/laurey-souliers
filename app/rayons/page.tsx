import type { Metadata } from 'next';
import Rayons from '@/components/Rayons';
import { listCategories, listProducts } from '@/lib/data';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Nos rayons', alternates: { canonical: '/rayons' } };

export default async function Page() {
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);
  return <Rayons products={products} categories={categories} />;
}
