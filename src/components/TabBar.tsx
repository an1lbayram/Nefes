"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";
import { useAppState } from "./useAppState";

const TABS: { href: string; label: string; icon: IconName; className?: string }[] = [
  { href: "/panel", label: "Bugün", icon: "today" },
  { href: "/panel/ilerleme", label: "İlerleme", icon: "chart" },
  { href: "/kriz", label: "Zor an", icon: "lifebuoy", className: "tab-crisis" },
  { href: "/rehber", label: "Rehber", icon: "book" },
  { href: "/panel/ayarlar", label: "Ayarlar", icon: "settings" },
];

export function TabBar() {
  const pathname = usePathname();
  const { result } = useAppState();
  if (result.status !== "ok") return null;
  return (
    <nav className="tabbar" aria-label="Uygulama">
      <ul>
        {TABS.map((tab) => (
          <li key={tab.href}>
            <Link href={tab.href} className={tab.className} aria-current={pathname === tab.href ? "page" : undefined}>
              <Icon name={tab.icon} />
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
