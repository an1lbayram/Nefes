import { PanelApp } from "@/components/panel/PanelApp";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("tr", "panel", {
  title: "Panel",
  description: "Nikitabs tablet takibi, sigarasız geçen süre, zor an günlüğü ve biriken tutar.",
});

export default function PanelPage() {
  return <PanelApp />;
}
