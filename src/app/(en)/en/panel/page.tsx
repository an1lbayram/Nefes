import { PanelApp } from "@/components/panel/PanelApp";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("en", "panel", {
  title: "Dashboard",
  description: "Nikitabs tablet tracking, time smoke-free, a hard-moments log and the money you keep.",
});

export default function PanelPage() {
  return <PanelApp />;
}
