"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { href, type RouteKey } from "@/lib/i18n";
import { Icon, type IconName } from "./Icon";
import { useLocale } from "./LocaleProvider";
import { useAppState } from "./useAppState";

const TABS: { key: RouteKey; label: { tr: string; en: string }; icon: IconName; className?: string }[] = [
  { key: "panel", label: { tr: "Bugün", en: "Today" }, icon: "today" },
  { key: "progress", label: { tr: "İlerleme", en: "Progress" }, icon: "chart" },
  { key: "crisis", label: { tr: "Zor an", en: "Craving" }, icon: "lifebuoy", className: "tab-crisis" },
  { key: "guide", label: { tr: "Rehber", en: "Guide" }, icon: "book" },
  { key: "settings", label: { tr: "Ayarlar", en: "Settings" }, icon: "settings" },
];

export function TabBar() {
  const pathname = usePathname();
  const locale = useLocale();
  const { result } = useAppState();
  if (result.status !== "ok") return null;
  return (
    <nav className="tabbar" aria-label={locale === "en" ? "App" : "Uygulama"}>
      <ul>
        {TABS.map((tab) => {
          const path = href(tab.key, locale);
          return (
            <li key={tab.key}>
              <Link href={path} className={tab.className} aria-current={pathname === path ? "page" : undefined}>
                <Icon name={tab.icon} />
                {tab.label[locale]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
