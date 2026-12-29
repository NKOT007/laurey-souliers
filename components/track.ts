function session() {
  try {
    let s = sessionStorage.getItem('ls:sid');
    if (!s) sessionStorage.setItem('ls:sid', (s = Math.random().toString(36).slice(2) + Date.now().toString(36)));
    return s;
  } catch { return ''; }
}
export function track(type: string, productId?: string) {
  fetch('/api/events', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, productId, session: session() }) }).catch(() => {});
}
