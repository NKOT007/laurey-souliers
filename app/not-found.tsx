import Link from 'next/link';
export default function NotFound() {
  return <main className="home"><div className="intro"><h1>Ce modèle n’est plus en ligne</h1><p><Link className="link" href="/">Voir la collection</Link></p></div></main>;
}
