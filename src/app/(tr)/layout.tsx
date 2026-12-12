import type { Metadata, Viewport } from "next";
import { SiteShell } from "@/components/SiteShell";
import { rootMetadata } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = rootMetadata("tr");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f1ea" },
    { media: "(prefers-color-scheme: dark)", color: "#161b1b" },
  ],
};

export default function TurkishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <SiteShell locale="tr">{children}</SiteShell>
      </body>
    </html>
  );
}
