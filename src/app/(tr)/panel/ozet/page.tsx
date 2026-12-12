import { VisitSummaryApp } from "@/components/panel/VisitSummary";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("tr", "summary", {
  title: "Görüşme özeti",
  description: "Tablet kayıtların, zor anların ve notların, hekim ya da eczacı görüşmesi için yazdırılabilir tek sayfada.",
  index: false,
});

export default function SummaryPage() {
  return <VisitSummaryApp />;
}
