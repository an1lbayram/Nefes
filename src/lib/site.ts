export const SITE = {
  name: "Nefes",
  title: "Nefes · Nikitabs tedavi takibi ve sigarayı bırakma desteği",
  description:
    "Nikitabs tedavisini kullanma talimatındaki sınırlar içinde takip etmeye, sigarasız günlerini ve biriken tutarı görmeye yarayan ücretsiz, açık kaynak bir web uygulaması. Veriler yalnızca cihazında tutulur.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nefes-takip.vercel.app").replace(/\/$/, ""),
  repo: process.env.NEXT_PUBLIC_REPO_URL ?? "https://github.com/an1lbayram/nefes",
  locale: "tr_TR",
} as const;

export const PUBLIC_ROUTES = [
  { path: "/", priority: 1 },
  { path: "/panel", priority: 0.9 },
  { path: "/kriz", priority: 0.8 },
  { path: "/rehber", priority: 0.8 },
  { path: "/resmi-destek", priority: 0.8 },
  { path: "/nikitabs", priority: 0.7 },
  { path: "/gizlilik", priority: 0.4 },
] as const;
