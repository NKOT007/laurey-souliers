'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

const KEY = 'gs:guide';
const EVENT = 'gs:guide';
export const replayGuide = () => window.dispatchEvent(new Event(EVENT));

const STEPS = [
  { target: '.segments', title: 'Nos rayons', text: 'Touchez Chaussures, Sacs ou Lingerie.' },
  { target: '.grid .frame', title: 'Ouvrez un article', text: 'Touchez sa photo pour la voir en grand et choisir votre taille.' },
  { target: '.tabbar .cart', title: 'Votre panier', text: 'Vos articles sont ici. Vous commandez ensuite sur WhatsApp.' },
  { target: '.install', title: 'Gardez la boutique', text: 'Touchez Installer pour l’ajouter à votre écran d’accueil.' },
];
type Box = { left: number; top: number; width: number; height: number };

/** Guide montré à la première ouverture : il éclaire l'endroit où appuyer. */
export default function Guide() {
  const [steps, setSteps] = useState<typeof STEPS>([]);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  const step = steps[i];

  const start = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setI(0);
    // « Installer » n'existe pas dans l'application installée : l'étape disparaît.
    setSteps(STEPS.filter((s) => document.querySelector(s.target)));
  }, []);
  const stop = useCallback(() => {
    try { localStorage.setItem(KEY, '1'); } catch {}
    setSteps([]); setBox(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    addEventListener(EVENT, start);
    let seen = false;
    try { seen = !!localStorage.getItem(KEY); } catch {}
    // On laisse d'abord finir l'animation de bienvenue.
    const splash = !document.documentElement.classList.contains('nosplash');
    const t = seen ? undefined : setTimeout(start, splash ? 2000 : 700);
    return () => { removeEventListener(EVENT, start); clearTimeout(t); };
  }, [start]);

  useEffect(() => {
    if (!step) return;
    const el = document.querySelector<HTMLElement>(step.target);
    if (!el) return;
    const place = () => {
      const r = el.getBoundingClientRect(), pad = 6;
      setBox({ left: r.left - pad, top: r.top - pad, width: r.width + pad * 2, height: Math.min(r.height, innerHeight * 0.46) + pad * 2 });
    };
    window.scrollTo({ top: step.target === '.grid .frame' ? window.scrollY + el.getBoundingClientRect().top - 140 : 0, behavior: 'instant' });
    place();
    next.current?.focus({ preventScroll: true });
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && stop();
    addEventListener('resize', place);
    addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { removeEventListener('resize', place); removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [step, stop]);

  if (!step || !box) return null;
  const last = i === steps.length - 1;
  return (
    <div className="coach" role="dialog" aria-modal="true" aria-label="Guide de la boutique">
      <div className="coach-hole" style={box} />
      <div className={box.top > innerHeight * 0.55 ? 'coach-card top' : 'coach-card'}>
        <p className="step">Étape {i + 1} sur {steps.length}</p>
        <h2>{step.title}</h2>
        <p>{step.text}</p>
        <button ref={next} className="btn" onClick={() => (last ? stop() : setI(i + 1))}>{last ? 'Commencer' : 'Continuer'}</button>
        <button className="link" onClick={stop}>{last ? 'Fermer' : 'Passer le guide'}</button>
      </div>
    </div>
  );
}
