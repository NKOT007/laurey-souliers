'use client';
import { useEffect, useRef, useState } from 'react';
import { track } from './track';

export default function Viewer({ images, title, productId }: { images: string[]; title: string; productId: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const full = (i: number) => `/api/images/${images[i]}`;

  if (!images.length) return <div className="stage empty">Photos à voir sur WhatsApp</div>;

  return (
    <div>
      <button type="button" className="stage" onClick={() => setZoom(true)} aria-label={`Agrandir la photo de ${title}`}>
        <img src={full(index)} alt={`${title}, photo ${index + 1}`} draggable={false} id="viewer-img" />
      </button>
      <div className="thumbs">
        {images.length > 1 && images.map((id, i) => (
          <button key={id} aria-pressed={i === index} aria-label={`Photo ${i + 1}`} onClick={() => setIndex(i)}><img src={`/api/images/${id}?t=1`} alt="" width={52} height={65} /></button>
        ))}
        <button className="link zoom-btn" onClick={() => setZoom(true)}>Zoom matières</button>
      </div>
      {zoom && <Zoom src={full(index)} alt={title} onClose={() => setZoom(false)} onOpen={() => track('zoom', productId)} />}
    </div>
  );
}

/** Zoom plein écran : pincement, double toucher, molette, déplacement au doigt. */
function Zoom({ src, alt, onClose, onOpen }: { src: string; alt: string; onClose: () => void; onOpen: () => void }) {
  const [t, setT] = useState({ s: 1, x: 0, y: 0 });
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const tap = useRef(0);
  const clamp = (s: number, x: number, y: number) => {
    const scale = Math.min(5, Math.max(1, s)), mx = (innerWidth * (scale - 1)) / 2, my = (innerHeight * (scale - 1)) / 2;
    return { s: scale, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  };
  useEffect(() => {
    onOpen();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="zoom" role="dialog" aria-modal="true" aria-label={`Zoom : ${alt}`}>
      <div
        className="zoom-area"
        onWheel={(e) => setT((v) => clamp(v.s - e.deltaY / 300, v.x, v.y))}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (pts.current.size === 1) {
            const now = Date.now();
            if (now - tap.current < 300) setT((v) => (v.s > 1 ? { s: 1, x: 0, y: 0 } : { s: 2.6, x: 0, y: 0 }));
            tap.current = now;
          }
        }}
        onPointerMove={(e) => {
          const prev = pts.current.get(e.pointerId);
          if (!prev) return;
          const before = [...pts.current.values()];
          pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const after = [...pts.current.values()];
          if (after.length === 2) {
            const d = (p: typeof after) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
            const ratio = d(after) / (d(before) || 1);
            setT((v) => clamp(v.s * ratio, v.x, v.y));
          } else setT((v) => clamp(v.s, v.x + e.clientX - prev.x, v.y + e.clientY - prev.y));
        }}
        onPointerUp={(e) => pts.current.delete(e.pointerId)}
        onPointerCancel={(e) => pts.current.delete(e.pointerId)}
      >
        <img src={src} alt={alt} draggable={false} style={{ transform: `translate(${t.x}px, ${t.y}px) scale(${t.s})` }} />
      </div>
      <div className="zoom-bar glass">
        <button onClick={() => setT((v) => clamp(v.s - 0.8, v.x, v.y))} aria-label="Dézoomer">−</button>
        <button onClick={() => setT((v) => clamp(v.s + 0.8, v.x, v.y))} aria-label="Zoomer">+</button>
        <button onClick={onClose}>Fermer</button>
      </div>
    </div>
  );
}
