'use client';
import { useRouter } from 'next/navigation';

export default function Replay() {
  const router = useRouter();
  return <button className="btn ghost-btn" onClick={() => { try { localStorage.removeItem('gs:guide'); } catch {} router.push('/'); }}>Revoir le guide</button>;
}
