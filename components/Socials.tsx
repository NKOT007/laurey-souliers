'use client';
import { useState } from 'react';
import { SHOP, waLink } from '@/lib/shop';
import { WaIcon } from './Shell';

/** Icônes seules : aucun lien n'est écrit à l'écran. */
export default function Socials() {
  const [snap, setSnap] = useState(false);
  return (
    <div className="socials">
      <div>
        <a className="wa" href={waLink(`Bonjour ${SHOP.name}`)} data-wa target="_blank" rel="noopener" aria-label="WhatsApp">
          <WaIcon size={26} />
        </a>
        <a className="fb" href={SHOP.facebook} target="_blank" rel="noopener" aria-label="Facebook">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 21.500v-8h2.700l.400-3.100h-3.100v-2c0-.9.3-1.500 1.600-1.500h1.700V4.100c-.3 0-1.300-.1-2.400-.1-2.400 0-4.100 1.500-4.100 4.200v2.200H7.700v3.100h2.700v8z" /></svg>
        </a>
        <button type="button" className="sc" aria-expanded={snap} aria-label="Snapchat" onClick={() => setSnap((v) => !v)}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff" stroke="#111" strokeWidth="1.200" strokeLinejoin="round" aria-hidden="true"><path d="M12 2.800c3.200 0 5.200 2.300 5.200 5.400v2.100c.5.200 1-.3 1.700-.100.8.300.7 1.200 0 1.600-.5.300-1.500.500-1.600 1-.1.700 1.300 3.100 3.500 3.700.5.100.5.700 0 1-.7.400-1.700.4-2 .8-.2.300 0 .9-.5 1.100-.6.200-1.500-.3-2.600 0-1.100.3-1.900 1.700-3.700 1.700s-2.600-1.400-3.700-1.700c-1.100-.3-2 .2-2.600 0-.5-.2-.3-.8-.5-1.100-.3-.4-1.300-.4-2-.8-.5-.3-.5-.9 0-1 2.200-.6 3.600-3 3.500-3.700-.1-.5-1.100-.7-1.600-1-.7-.4-.8-1.300 0-1.600.7-.2 1.200.3 1.700.1V8.200c0-3.100 2-5.400 5.200-5.400z" /></svg>
        </button>
      </div>
      {snap && <p role="status">Sur Snapchat, cherchez <strong>{SHOP.snapchat}</strong></p>}
    </div>
  );
}
