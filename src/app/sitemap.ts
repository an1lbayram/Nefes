import type { MetadataRoute } from "next";
import { PUBLIC_ROUTES, SITE } from "@/lib/site";

const LAST_CONTENT_UPDATE = new Date("2026-12-12");

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((r) => ({
    url: `${SITE.url}${r.path === "/" ? "" : r.path}`,
    lastModified: LAST_CONTENT_UPDATE,
    changeFrequency: "monthly",
    priority: r.priority,
  }));
}
