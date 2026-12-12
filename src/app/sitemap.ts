import type { MetadataRoute } from "next";
import { alternatesFor, LOCALES } from "@/lib/i18n";
import { PUBLIC_ROUTES, SITE } from "@/lib/site";

const LAST_CONTENT_UPDATE = new Date("2026-12-12");

const abs = (path: string) => `${SITE.url}${path === "/" ? "" : path}`;

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.flatMap((r) => {
    const alt = alternatesFor(r.key);
    return LOCALES.map((locale) => ({
      url: abs(alt[locale]),
      lastModified: LAST_CONTENT_UPDATE,
      changeFrequency: "monthly" as const,
      priority: locale === "tr" ? r.priority : Math.round(r.priority * 80) / 100,
      alternates: { languages: { tr: abs(alt.tr), en: abs(alt.en) } },
    }));
  });
}
