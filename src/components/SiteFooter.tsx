import Link from "next/link";
import { SITE } from "@/lib/site";
import { CreditLink } from "./CreditLink";
import { CookieSettingsButton } from "./consent/CookieSettingsButton";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap stack">
        <p>
          Nefes bir sağlık hizmeti değildir; hekim, eczacı veya kullanma talimatının yerini tutmaz. Dozu değiştirmeden önce
          hekimine ya da eczacına danış. Acil bir durumda <a href="tel:112">112</a>&apos;yi ara.
        </p>
        <nav aria-label="Alt bilgi">
          <ul>
            <li>
              <Link href="/gizlilik">Gizlilik ve KVKK</Link>
            </li>
            <li>
              <CookieSettingsButton />
            </li>
            <li>
              <Link href="/nikitabs">Nikitabs bilgisi</Link>
            </li>
            <li>
              <Link href="/resmi-destek">Resmî destek</Link>
            </li>
            <li>
              <a href={SITE.repo} rel="noopener">
                Kaynak kodu
              </a>
            </li>
          </ul>
        </nav>
        <p className="faint">
          Açık kaynak, MIT lisanslı. Nikitabs, Nobel İlaç&apos;ın tescilli markasıdır; Nefes&apos;in Nobel İlaç ile bir bağı yoktur.
        </p>
        <div className="footer-credit">
          <CreditLink placement="footer" live />
        </div>
      </div>
    </footer>
  );
}
