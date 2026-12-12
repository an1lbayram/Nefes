import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";
import { CreditLink } from "./CreditLink";
import { Icon } from "./Icon";
import { LanguageSwitcher } from "./LanguageSwitcher";

const LINKS = {
  tr: [
    ["panel", "Panel"],
    ["crisis", "Zor an"],
    ["guide", "Rehber"],
    ["support", "Resmî destek"],
    ["nikitabs", "Nikitabs bilgisi"],
  ],
  en: [
    ["panel", "Dashboard"],
    ["crisis", "Craving help"],
    ["guide", "Guide"],
    ["support", "Official support"],
    ["nikitabs", "About Nikitabs"],
  ],
} as const;

export function SiteHeader({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return (
    <header className="site-header">
      <div className="wrap">
        <div className="brand-block">
          <Link href={href("home", locale)} className="brand" aria-label={en ? "Nefes home" : "Nefes ana sayfa"}>
            <Icon name="leaf" className="brand-mark" />
            Nefes
          </Link>
          <CreditLink placement="header" />
        </div>
        <nav aria-label={en ? "Site" : "Site"}>
          <div className="header-links">
            {LINKS[locale].map(([key, label]) => (
              <Link key={key} href={href(key, locale)}>
                {label}
              </Link>
            ))}
          </div>
        </nav>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
