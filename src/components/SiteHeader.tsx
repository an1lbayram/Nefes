import Link from "next/link";
import { CreditLink } from "./CreditLink";
import { Icon } from "./Icon";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap">
        <div className="brand-block">
          <Link href="/" className="brand" aria-label="Nefes ana sayfa">
            <Icon name="leaf" className="brand-mark" />
            Nefes
          </Link>
          <CreditLink placement="header" />
        </div>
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
