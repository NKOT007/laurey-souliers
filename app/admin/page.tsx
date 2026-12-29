import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Dashboard from '@/components/admin/Dashboard';
import { isAdmin } from '@/lib/auth';

export const metadata: Metadata = { title: 'Administration', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Page() {
  if (!(await isAdmin())) redirect('/admin/connexion');
  return <Dashboard />;
}
