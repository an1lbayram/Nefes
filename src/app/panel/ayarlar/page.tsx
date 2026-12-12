import type { Metadata } from "next";
import { SettingsApp } from "@/components/panel/Settings";

export const metadata: Metadata = {
  title: "Ayarlar",
  description: "Plan, hatırlatmalar ve verilerin.",
  alternates: { canonical: "/panel/ayarlar" },
  robots: { index: false, follow: true },
};

export default function SettingsPage() {
  return <SettingsApp />;
}
