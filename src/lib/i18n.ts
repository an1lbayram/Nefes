/**
 * Two interface languages. Turkish lives at the root ("/kriz"), English
 * under "/en" with English slugs ("/en/crisis"). Hash ids stay the same.
 */
export const LOCALES = ["tr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "tr";

/** A string in both languages. */
export type Localized = Record<Locale, string>;

/** BCP 47 tags for Intl formatters. English uses the 24-hour clock and day-month order. */
export const INTL_LOCALE: Record<Locale, string> = { tr: "tr-TR", en: "en-GB" };
export const OG_LOCALE: Record<Locale, string> = { tr: "tr_TR", en: "en_GB" };

export function isLocale(value: unknown): value is Locale {
  return value === "tr" || value === "en";
}

/** Turkish path → English path. Longest prefixes first. */
const PATHS: [tr: string, en: string][] = [
  ["/panel/ilerleme", "/en/panel/progress"],
  ["/panel/ayarlar", "/en/panel/settings"],
  ["/panel/ozet", "/en/panel/summary"],
  ["/panel", "/en/panel"],
  ["/kriz", "/en/crisis"],
  ["/rehber", "/en/guide"],
  ["/resmi-destek", "/en/support"],
  ["/nikitabs", "/en/nikitabs"],
  ["/gizlilik", "/en/privacy"],
  ["/", "/en"],
];

export type RouteKey = "home" | "panel" | "progress" | "settings" | "summary" | "crisis" | "guide" | "support" | "nikitabs" | "privacy";

const KEYS: Record<RouteKey, string> = {
  home: "/",
  panel: "/panel",
  progress: "/panel/ilerleme",
  settings: "/panel/ayarlar",
  summary: "/panel/ozet",
  crisis: "/kriz",
  guide: "/rehber",
  support: "/resmi-destek",
  nikitabs: "/nikitabs",
  privacy: "/gizlilik",
};

/** The path of a page in a language, e.g. href("crisis", "en") → "/en/crisis". */
export function href(key: RouteKey, locale: Locale, hash?: string): string {
  const tr = KEYS[key];
  const path = locale === "tr" ? tr : PATHS.find(([t]) => t === tr)![1];
  return hash ? `${path}#${hash}` : path;
}

/** Which language a path belongs to. */
export function localeOfPath(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "tr";
}

/** The same page in the other language; unknown paths fall back to the home page. */
export function switchPath(pathname: string, to: Locale): string {
  const clean = pathname.replace(/\/+$/, "") || "/";
  const from = localeOfPath(clean);
  if (from === to) return clean;
  const pair = PATHS.find(([tr, en]) => (from === "tr" ? tr : en) === clean);
  if (!pair) return to === "tr" ? "/" : "/en";
  return to === "tr" ? pair[0] : pair[1];
}

/** Both language versions of a Turkish path, for hreflang alternates. */
export function alternatesFor(key: RouteKey): { tr: string; en: string } {
  return { tr: href(key, "tr"), en: href(key, "en") };
}
