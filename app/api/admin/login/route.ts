import { NextResponse } from 'next/server';
import { clientHash, configured, COOKIE, MAX_AGE, newToken, passwordOk } from '@/lib/auth';
import { hasDb, q } from '@/lib/db';

export async function POST(req: Request) {
  if (!configured()) return NextResponse.json({ error: 'Ajoutez ADMIN_PASSWORD et SESSION_SECRET dans Vercel, puis redéployez.' }, { status: 503 });
  const client = await clientHash();
  if (hasDb()) {
    const [r] = await q<{ n: number }>(`SELECT count(*)::int AS n FROM analytics_events WHERE type='login_fail' AND session_id=$1 AND created_at > now() - interval '15 minutes'`, [client]).catch(() => [{ n: 0 }]);
    if (r.n >= 8) return NextResponse.json({ error: 'Trop d’essais. Réessayez dans 15 minutes.' }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  if (!passwordOk(String(body?.password ?? ''))) {
    await new Promise((r) => setTimeout(r, 600));
    if (hasDb()) await q(`INSERT INTO analytics_events (type, session_id) VALUES ('login_fail', $1)`, [client]).catch(() => {});
    return NextResponse.json({ error: 'Mot de passe incorrect.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, newToken(), { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: MAX_AGE });
  return res;
}
