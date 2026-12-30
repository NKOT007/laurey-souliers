import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource-variable/jost';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import Shell from '@/components/Shell';
import { SHOP } from '@/lib/shop';

const description = 'Golden Shop, Meiganga : chaussures, sacs et lingerie pour femmes. Commande sur WhatsApp, livraison à Meiganga et expédition partout aux frais du client.';

export const metadata: Metadata = {
  metadataBase: new URL(SHOP.url),
  title: { default: 'Golden Shop | Chaussures, sacs et lingerie à Meiganga', template: '%s | Golden Shop' },
  description,
  manifest: '/manifest.json',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Golden Shop', statusBarStyle: 'default' },
  openGraph: { type: 'website', locale: 'fr_CM', siteName: SHOP.name, description, images: ['/icons/icon-512.png'] },
};
export const viewport: Viewport = { themeColor: '#fdf1f2', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
