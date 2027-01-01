import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';

export const COOKIE = 'ls_admin';
export const MAX_AGE = 60 * 60 * 24 * 7;

export const configured = () =>
  (process.env.ADMIN_PASSWORD?.length ?? 0) >= 10 && (process.env.SESSION_SECRET?.length ?? 0) >= 32;

const sha = (s: string) => createHash('sha256').update(s).digest();
const sign = (v: string) =>
  createHmac('sha256', `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`).update(v).digest('hex');

export const passwordOk = (p: string) => configured() && timingSafeEqual(sha(p), sha(process.env.ADMIN_PASSWORD!));

export function newToken() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  return `${exp}.${sign(exp)}`;
}

export async function isAdmin() {
  const [exp, mac] = (await cookies()).get(COOKIE)?.value.split('.') ?? [];
  if (!configured() || !exp || !mac || Number(exp) < Date.now()) return false;
  const good = sign(exp);
  return mac.length === good.length && timingSafeEqual(Buffer.from(mac), Buffer.from(good));
}

/** Empreinte anonyme du visiteur, pour limiter les abus sans stocker l'adresse IP. */
export async function clientHash() {
  const h = await headers();
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0] ?? 'local';
  return createHash('sha256').update(`${ip}:${process.env.SESSION_SECRET ?? ''}`).digest('hex').slice(0, 24);
}

export function admin<A extends unknown[]>(handler: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    if (!(await isAdmin())) return NextResponse.json({ error: 'Session expirée, reconnectez-vous.' }, { status: 401 });
    try {
      const res = await handler(...args);
      const req = args[0];
      // Un changement de la gérante apparaît tout de suite dans la boutique.
      if (res.ok && req instanceof Request && req.method !== 'GET' && !req.url.includes('/api/admin/images')) revalidatePath('/', 'layout');
      return res;
    }
    catch (e) {
      console.error('admin', e);
      return NextResponse.json({ error: "L'enregistrement a échoué. Vérifiez la base de données puis réessayez." }, { status: 500 });
    }
  };
}
