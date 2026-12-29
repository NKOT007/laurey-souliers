import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource-variable/jost';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import Shell from '@/components/Shell';
import { SHOP } from '@/lib/shop';

const description = 'Boutique de chaussures femme à Meiganga (Adamaoua). Escarpins, sandales et ballerines, commande sur WhatsApp, expédition vers Ngaoundéré, Garoua, Bertoua, Yaoundé et Douala.';

export const metadata: Metadata = {
  metadataBase: new URL(SHOP.url),
  title: { default: 'LAUREY SOULIERS | Chaussures femme à Meiganga', template: '%s | LAUREY SOULIERS' },
  description,
  manifest: '/manifest.json',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Laurey', statusBarStyle: 'default' },
  openGraph: { type: 'website', locale: 'fr_CM', siteName: SHOP.name, description, images: ['/icons/icon-512.png'] },
};
export const viewport: Viewport = { themeColor: '#f6f1e8', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
