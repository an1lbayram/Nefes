import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sayfa bulunamadı · Page not found · Nefes",
  robots: { index: false, follow: true },
};

/** The 404 for any address outside both languages, so it speaks both. */
export default function GlobalNotFound() {
  return (
    <html lang="tr">
      <body>
        <main id="icerik" className="app-main">
          <div className="wrap narrow page-head stack">
            <p className="eyebrow">404</p>
            <h1>Bu sayfa bulunamadı</h1>
            <p className="muted">Adres değişmiş ya da yanlış yazılmış olabilir.</p>
            <div className="row">
              <a href="/panel" className="btn btn-primary">
                Panele dön
              </a>
              <a href="/kriz" className="btn">
                Zor an sayfası
              </a>
            </div>
            <div lang="en" className="stack-sm" style={{ marginTop: "var(--space-6)" }}>
              <h2 style={{ fontSize: "var(--step-2)" }}>Page not found</h2>
              <p className="muted">The address may have changed or been mistyped.</p>
              <p>
                <a href="/en/panel">Go to the dashboard</a> · <a href="/en/crisis">Craving help</a>
              </p>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
