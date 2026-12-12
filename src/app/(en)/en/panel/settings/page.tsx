import { SettingsApp } from "@/components/panel/Settings";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("en", "settings", {
  title: "Settings",
  description: "Your plan, reminders and data.",
  index: false,
});

export default function SettingsPage() {
  return <SettingsApp />;
}
