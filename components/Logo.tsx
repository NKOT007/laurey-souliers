/** Monogramme L + Y formant un escarpin. Remplacer ce tracé par le fichier officiel si nécessaire. */
export function Monogram({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path strokeWidth="3.2" d="M14 8v31c0 6 3 9 8 11 9 4 21 6 33 4-5-3-11-6-16-11-4-4-8-6-13-4-5 2-8 0-8-5" />
      <path strokeWidth="2.2" d="M18 46l-3 12" />
      <path strokeWidth="2.2" d="M28 9l11 15L52 9M39 24v14" />
    </svg>
  );
}
export function Wordmark({ size = 34 }: { size?: number }) {
  return (
    <span className="wordmark">
      <Monogram size={size} />
      <span>LAUREY SOULIERS</span>
    </span>
  );
}
