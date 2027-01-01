'use client';
import { useState } from 'react';
import InstallButton from '../InstallButton';
import { Monogram } from '../Logo';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError('');
    const password = new FormData(e.currentTarget).get('password');
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }).catch(() => null);
    if (res?.ok) { window.location.href = '/admin'; return; }
    setError((await res?.json().catch(() => null))?.error ?? 'Connexion impossible. Vérifiez le réseau.');
    setBusy(false);
  }
  return (
    <main className="login">
      <form onSubmit={submit} className="panel glass">
        <Monogram size={64} />
        <h1>Espace Golden Shop</h1>
        <label className="field">Mot de passe<input type="password" name="password" required autoComplete="current-password" autoFocus /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
        <InstallButton name="GS Admin" label="Installer l’app admin" className="btn ghost-btn" />
      </form>
    </main>
  );
}
