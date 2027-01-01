'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

type Prompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Proposé seulement dans le navigateur, jamais dans l'application installée. */
export default function InstallButton({ name = 'Golden Shop', label = 'Installer', className = 'install' }: { name?: string; label?: string; className?: string }) {
  const [show, setShow] = useState(false);
  const [event, setEvent] = useState<Prompt | null>(null);
  const [help, setHelp] = useState<'ios' | 'other' | null>(null);

  useEffect(() => {
    const standalone = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    setShow(true);
    const before = (e: Event) => { e.preventDefault(); setEvent(e as Prompt); };
    const installed = () => { setShow(false); setHelp(null); };
    addEventListener('beforeinstallprompt', before);
    addEventListener('appinstalled', installed);
    return () => { removeEventListener('beforeinstallprompt', before); removeEventListener('appinstalled', installed); };
  }, []);

  async function install() {
    if (event) {
      await event.prompt();
      if ((await event.userChoice).outcome === 'accepted') setShow(false);
      setEvent(null);
      return;
    }
    // iPhone et iPad n'ont pas d'installation automatique : on explique les gestes.
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setHelp(ios ? 'ios' : 'other');
  }

  if (!show) return null;
  return (
    <>
      <button type="button" className={className} onClick={install}>{label}</button>
      {help && createPortal(
        <div className="overlay" onClick={() => setHelp(null)}>
          <aside className="sheet" role="dialog" aria-modal="true" aria-label="Installer l’application" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-head"><h2>Installer {name}</h2><button className="link" onClick={() => setHelp(null)}>Fermer</button></div>
            {help === 'ios' ? (
              <ol className="how">
                <li>Ouvrez cette page dans <strong>Safari</strong>.</li>
                <li>Touchez le bouton <strong>Partager</strong> (carré avec une flèche vers le haut).</li>
                <li>Choisissez <strong>Sur l’écran d’accueil</strong>, puis <strong>Ajouter</strong>.</li>
              </ol>
            ) : (
              <ol className="how">
                <li>Ouvrez cette page dans <strong>Chrome</strong>.</li>
                <li>Touchez le menu <strong>⋮</strong> en haut à droite.</li>
                <li>Choisissez <strong>Installer l’application</strong> ou <strong>Ajouter à l’écran d’accueil</strong>.</li>
              </ol>
            )}
          </aside>
        </div>, document.body)}
    </>
  );
}
