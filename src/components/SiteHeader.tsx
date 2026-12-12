import Link from "next/link";
import { Icon } from "./Icon";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap">
        <Link href="/" className="brand" aria-label="Nefes ana sayfa">
          <Icon name="leaf" className="brand-mark" />
          Nefes
        </Link>
        <nav aria-label="Site">
          <div className="header-links">
            <Link href="/panel">Panel</Link>
            <Link href="/kriz">Zor an</Link>
            <Link href="/rehber">Rehber</Link>
            <Link href="/resmi-destek">Resmî destek</Link>
            <Link href="/nikitabs">Nikitabs bilgisi</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
