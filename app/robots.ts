import type { MetadataRoute } from 'next';
import { SHOP } from '@/lib/shop';
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: ['/', '/api/images/'], disallow: ['/api/'] }, sitemap: `${SHOP.url}/sitemap.xml` };
}
