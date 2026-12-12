import { ProgressApp } from "@/components/panel/Progress";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("tr", "progress", {
  title: "İlerleme",
  description: "Geçen süre, kilometre taşları, zor anlar, biriken tutar ve tablet kayıt geçmişi.",
  index: false,
});

export default function ProgressPage() {
  return <ProgressApp />;
}
