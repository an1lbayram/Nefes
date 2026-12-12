import { ImageResponse } from "next/og";
import type { Locale } from "@/lib/i18n";

export const OG_SIZE = { width: 1200, height: 630 };

const TEXT = {
  tr: {
    alt: "Nefes · Nikitabs tedavi takibi ve sigarayı bırakma desteği",
    headline: "Nikitabs tedavini adım adım takip et.",
    sub: "Ücretsiz, açık kaynak. Veriler yalnızca cihazında kalır.",
  },
  en: {
    alt: "Nefes · Nikitabs treatment tracker and support for quitting smoking",
    headline: "Track your Nikitabs treatment step by step.",
    sub: "Free and open source. Your data stays on your device.",
  },
} as const;

export const ogAlt = (locale: Locale) => TEXT[locale].alt;

export function ogImage(locale: Locale) {
  const t = TEXT[locale];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f5f1ea",
          color: "#1f2a2b",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 44, fontWeight: 700, color: "#2c5a4c" }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#2c5a4c" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 19c8 0 14-6 14-14C11 5 5 10 5 17v2Zm0 0c3-5 6-8 10-10" />
          </svg>
          Nefes
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.08, maxWidth: 960 }}>{t.headline}</div>
          <div style={{ fontSize: 32, color: "#4a5556", maxWidth: 940 }}>{t.sub}</div>
        </div>
        <div style={{ display: "flex", height: 8, width: 160, background: "#2c5a4c", borderRadius: 4 }} />
      </div>
    ),
    OG_SIZE,
  );
}
