import type { Metadata } from "next";
import { ProgressApp } from "@/components/panel/Progress";

export const metadata: Metadata = {
  title: "İlerleme",
  description: "Geçen süre, biriken tutar ve tablet kayıt geçmişi.",
  alternates: { canonical: "/panel/ilerleme" },
  robots: { index: false, follow: true },
};

export default function ProgressPage() {
  return <ProgressApp />;
}
