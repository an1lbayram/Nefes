import type { Metadata } from "next";
import { alternatesFor, href, OG_LOCALE, type Locale, type RouteKey } from "./i18n";

const TEXT = {
  tr: {
    title: "Nefes · Nikitabs tedavi takibi ve sigarayı bırakma desteği",
    description:
      "Nikitabs tedavisini kullanma talimatındaki sınırlar içinde takip etmeye, sigarasız günlerini ve biriken tutarı görmeye yarayan ücretsiz, açık kaynak bir web uygulaması. Veriler yalnızca cihazında tutulur.",
  },
  en: {
    title: "Nefes · Nikitabs treatment tracker and support for quitting smoking",
    description:
      "A free, open-source web app for tracking Nikitabs treatment within the limits in its patient leaflet, and for seeing your smoke-free days and the money you keep. Your data stays on your device.",
  },
} as const;

export const SITE = {
  name: "Nefes",
  title: TEXT.tr.title,
  description: TEXT.tr.description,
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nefes-takip.vercel.app").replace(/\/$/, ""),
  repo: process.env.NEXT_PUBLIC_REPO_URL ?? "https://github.com/an1lbayram/nefes",
  locale: "tr_TR",
} as const;

export const siteText = (locale: Locale) => TEXT[locale];

/** Host name shown on share images, e.g. "nefes-takip.vercel.app". */
export const siteHost = () => new URL(SITE.url).host;

export const PUBLIC_ROUTES: { key: RouteKey; priority: number }[] = [
  { key: "home", priority: 1 },
  { key: "panel", priority: 0.9 },
  { key: "crisis", priority: 0.8 },
  { key: "guide", priority: 0.8 },
  { key: "support", priority: 0.8 },
  { key: "nikitabs", priority: 0.7 },
  { key: "privacy", priority: 0.4 },
];

/** Pages that hold only the visitor's own records and are kept out of search. */
export const PRIVATE_ROUTES: RouteKey[] = ["progress", "settings", "summary"];

/** Root metadata for a language's layout. */
export function rootMetadata(locale: Locale): Metadata {
  const t = TEXT[locale];
  return {
    metadataBase: new URL(SITE.url),
    title: { default: t.title, template: "%s · Nefes" },
    description: t.description,
    applicationName: SITE.name,
    keywords:
      locale === "en"
        ? ["Nikitabs", "cytisine", "quit smoking", "treatment tracker", "craving log", "Türkiye"]
        : ["Nikitabs", "sitizin", "sigarayı bırakma", "tedavi takibi", "ALO 171", "sigara bırakma polikliniği"],
    alternates: { canonical: href("home", locale), languages: { tr: "/", en: "/en", "x-default": "/" } },
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[locale === "tr" ? "en" : "tr"],
      siteName: SITE.name,
      title: t.title,
      description: t.description,
      url: href("home", locale),
    },
    twitter: { card: "summary_large_image", title: t.title, description: t.description },
    appleWebApp: { capable: true, title: SITE.name, statusBarStyle: "default" },
    formatDetection: { telephone: false },
    robots: { index: true, follow: true },
  };
}

/** Per-page metadata with canonical and hreflang links. */
export function pageMetadata(
  locale: Locale,
  key: RouteKey,
  { title, description, index = true }: { title?: string; description: string; index?: boolean },
): Metadata {
  const alt = alternatesFor(key);
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: alt[locale], languages: { tr: alt.tr, en: alt.en, "x-default": alt.tr } },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}
