"use client";

import { usePathname } from "next/navigation";
import { switchPath } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

/**
 * Links to the same page in the other language. A plain <a> on purpose:
 * each language has its own root layout, so the switch is a full page load.
 */
export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname() ?? "/";
  const other = locale === "tr" ? "en" : "tr";
  return (
    <a className="lang-switch" href={switchPath(pathname, other)} hrefLang={other} lang={other} data-testid="language-switch">
      {other === "en" ? "English" : "Türkçe"}
    </a>
  );
}
