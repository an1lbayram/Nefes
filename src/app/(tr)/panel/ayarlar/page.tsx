import { SettingsApp } from "@/components/panel/Settings";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("tr", "settings", {
  title: "Ayarlar",
  description: "Plan, hatırlatmalar ve verilerin.",
  index: false,
});

export default function SettingsPage() {
  return <SettingsApp />;
}
