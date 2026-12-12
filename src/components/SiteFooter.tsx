import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { CreditLink } from "./CreditLink";
import { CookieSettingsButton } from "./consent/CookieSettingsButton";

export function SiteFooter({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return (
    <footer className="site-footer">
      <div className="wrap stack">
        {en ? (
          <p>
            Nefes is not a health service and does not replace a doctor, a pharmacist or the patient leaflet. Talk to your doctor or
            pharmacist before changing a dose. In an emergency in Türkiye, call <a href="tel:112">112</a>.
          </p>
        ) : (
          <p>
            Nefes bir sağlık hizmeti değildir; hekim, eczacı veya kullanma talimatının yerini tutmaz. Dozu değiştirmeden önce
            hekimine ya da eczacına danış. Acil bir durumda <a href="tel:112">112</a>&apos;yi ara.
          </p>
        )}
        <nav aria-label={en ? "Footer" : "Alt bilgi"}>
          <ul>
            <li>
              <Link href={href("privacy", locale)}>{en ? "Privacy" : "Gizlilik ve KVKK"}</Link>
            </li>
            <li>
              <CookieSettingsButton />
            </li>
            <li>
              <Link href={href("nikitabs", locale)}>{en ? "About Nikitabs" : "Nikitabs bilgisi"}</Link>
            </li>
            <li>
              <Link href={href("support", locale)}>{en ? "Official support" : "Resmî destek"}</Link>
            </li>
            <li>
              <a href={SITE.repo} rel="noopener">
                {en ? "Source code" : "Kaynak kodu"}
              </a>
            </li>
          </ul>
        </nav>
        <p className="faint">
          {en
            ? "Open source, MIT licensed. Nikitabs is a registered trademark of Nobel İlaç; Nefes has no connection with Nobel İlaç."
            : "Açık kaynak, MIT lisanslı. Nikitabs, Nobel İlaç'ın tescilli markasıdır; Nefes'in Nobel İlaç ile bir bağı yoktur."}
        </p>
        <div className="footer-credit">
          <CreditLink placement="footer" live />
        </div>
      </div>
    </footer>
  );
}
