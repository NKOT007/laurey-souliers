import { NextResponse, type NextRequest } from 'next/server';

/**
 * L'administration n'existe que sur son adresse réservée (variable ADMIN_HOST).
 * Sur la boutique, /admin répond « page introuvable ».
 */
export function proxy(req: NextRequest) {
  const admin = process.env.ADMIN_HOST?.trim().toLowerCase();
  if (!admin) return NextResponse.next();
  const host = (req.headers.get('host') ?? '').toLowerCase();
  const { pathname } = req.nextUrl;
  const isAdminPath = /^\/(api\/)?admin(\/|$|\.)/.test(pathname) || pathname === '/admin.webmanifest';
  if (host !== admin) {
    return isAdminPath ? NextResponse.rewrite(new URL('/introuvable', req.url), { status: 404 }) : NextResponse.next();
  }
  if (pathname === '/') return NextResponse.redirect(new URL('/admin', req.url));
  if (pathname === '/robots.txt') return new NextResponse('User-agent: *\nDisallow: /\n');
  const res = NextResponse.next();
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}
export const config = { matcher: ['/((?!_next/|icons/|decor/).*)'] };
