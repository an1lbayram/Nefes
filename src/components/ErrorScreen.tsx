"use client";

import Link from "next/link";
import { href, type Locale } from "@/lib/i18n";

export function ErrorScreen({ locale, reset }: { locale: Locale; reset: () => void }) {
  const en = locale === "en";
  return (
    <div className="wrap narrow page-head stack">
      <h1>{en ? "Something went wrong" : "Bir şeyler ters gitti"}</h1>
      <p className="muted">
        {en
          ? "Your records are still on your device and were not affected. You can try reloading the page."
          : "Kayıtların cihazında duruyor ve etkilenmedi. Sayfayı yeniden yüklemeyi deneyebilirsin."}
      </p>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={reset}>
          {en ? "Try again" : "Tekrar dene"}
        </button>
        <Link href={href("crisis", locale)} className="btn">
          {en ? "Craving help" : "Zor an sayfası"}
        </Link>
      </div>
    </div>
  );
}
