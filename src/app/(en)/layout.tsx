import type { Metadata, Viewport } from "next";
import { SiteShell } from "@/components/SiteShell";
import { rootMetadata } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = rootMetadata("en");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f1ea" },
    { media: "(prefers-color-scheme: dark)", color: "#161b1b" },
  ],
};

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteShell locale="en">{children}</SiteShell>
      </body>
    </html>
  );
}
