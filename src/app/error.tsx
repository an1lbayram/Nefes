"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="wrap narrow page-head stack">
      <h1>Bir şeyler ters gitti</h1>
      <p className="muted">Kayıtların cihazında duruyor ve etkilenmedi. Sayfayı yeniden yüklemeyi deneyebilirsin.</p>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={reset}>
          Tekrar dene
        </button>
        <Link href="/kriz" className="btn">
          Zor an sayfası
        </Link>
      </div>
    </div>
  );
}
