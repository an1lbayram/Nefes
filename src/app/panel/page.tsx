import type { Metadata } from "next";
import { PanelApp } from "@/components/panel/PanelApp";

export const metadata: Metadata = {
  title: "Panel",
  description: "Nikitabs tablet takibi, sigarasız geçen süre ve biriken tutar.",
  alternates: { canonical: "/panel" },
};

export default function PanelPage() {
  return <PanelApp />;
}
