import type { MetadataRoute } from "next";
import { href, LOCALES } from "@/lib/i18n";
import { PRIVATE_ROUTES, SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/api/", ...PRIVATE_ROUTES.flatMap((key) => LOCALES.map((locale) => href(key, locale)))];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
