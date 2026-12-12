import { VisitSummaryApp } from "@/components/panel/VisitSummary";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("en", "summary", {
  title: "Appointment summary",
  description: "Your tablet records, hard moments and notes on one printable page for a doctor or pharmacist appointment.",
  index: false,
});

export default function SummaryPage() {
  return <VisitSummaryApp />;
}
