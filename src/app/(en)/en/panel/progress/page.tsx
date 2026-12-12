import { ProgressApp } from "@/components/panel/Progress";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("en", "progress", {
  title: "Progress",
  description: "Time passed, milestones, hard moments, money kept and your tablet record history.",
  index: false,
});

export default function ProgressPage() {
  return <ProgressApp />;
}
