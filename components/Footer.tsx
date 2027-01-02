import { SHOP } from '@/lib/shop';
import { Monogram } from './Logo';
import Socials from './Socials';

export default function Footer() {
  return (
    <footer className="foot">
      <Monogram size={56} />
      <p className="foot-name">{SHOP.name}</p>
      <p className="foot-slogan">{SHOP.slogan}</p>
      <Socials />
      <address>
        <p>{SHOP.city}, {SHOP.region}, Cameroun</p>
        <p className="foot-phones">{SHOP.phones.map((p) => <a key={p.wa} href={`tel:+${p.wa}`}>{p.label}</a>)}</p>
        <p>{SHOP.delivery}</p>
      </address>
      <p className="foot-end">© {new Date().getFullYear()} {SHOP.name}</p>
    </footer>
  );
}
