import type { Metadata } from 'next';

// L'administration s'installe comme une application à part, avec sa propre icône.
export const metadata: Metadata = {
  title: { absolute: 'GS Admin' },
  manifest: '/admin.webmanifest',
  icons: { icon: '/icons/admin-192.png', apple: '/icons/admin-apple.png' },
  appleWebApp: { capable: true, title: 'GS Admin', statusBarStyle: 'default' },
  robots: { index: false, follow: false },
};
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
