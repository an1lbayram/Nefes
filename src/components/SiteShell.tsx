import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { BackToTop } from "./BackToTop";
import { ConsentManager } from "./consent/ConsentManager";
import { LocaleProvider } from "./LocaleProvider";
import { ServiceWorker } from "./ServiceWorker";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { TabBar } from "./TabBar";

/** Everything inside <body>, shared by the Turkish and English root layouts. */
export function SiteShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <LocaleProvider locale={locale}>
      <a className="skip-link" href="#icerik">
        {locale === "en" ? "Skip to content" : "İçeriğe geç"}
      </a>
      <SiteHeader locale={locale} />
      <main id="icerik" className="app-main">
        {children}
      </main>
      <SiteFooter locale={locale} />
      <BackToTop />
      <TabBar />
      <ServiceWorker />
      <ConsentManager />
    </LocaleProvider>
  );
}
