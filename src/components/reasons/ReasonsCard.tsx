"use client";

import Link from "next/link";
import { href } from "@/lib/i18n";
import { useLocale } from "../LocaleProvider";
import { useAppState } from "../useAppState";

const TEXT = {
  tr: {
    title: "Neden bırakıyorum",
    edit: "Nedenlerimi düzenle",
    emptyLead: "Kendi bırakma nedenlerini yazarsan zor anlarda burada, en üstte görürsün.",
    write: "Nedenlerimi yaz",
  },
  en: {
    title: "Why I'm quitting",
    edit: "Edit my reasons",
    emptyLead: "Write down your own reasons for quitting and they'll be here, at the top, when it gets hard.",
    write: "Write my reasons",
  },
} as const;

/** The person's own reasons, first on the crisis page. Shows nothing before setup. */
export function ReasonsCard() {
  const locale = useLocale();
  const t = TEXT[locale];
  const { result } = useAppState();
  if (result.status !== "ok") return null;
  const { reasons } = result.state;
  const editHref = href("settings", locale, "nedenler");

  if (reasons.length === 0) {
    return (
      <section className="card stack-sm reasons-card" aria-labelledby="k-nedenler">
        <h2 id="k-nedenler" className="visually-hidden">
          {t.title}
        </h2>
        <p className="small muted">{t.emptyLead}</p>
        <p className="small">
          <Link href={editHref}>{t.write}</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="card stack-sm reasons-card" aria-labelledby="k-nedenler" data-testid="reasons-card">
      <h2 id="k-nedenler" style={{ fontSize: "var(--step-2)" }}>
        {t.title}
      </h2>
      <ul className="reasons-list">
        {reasons.map((reason, i) => (
          <li key={`${i}-${reason}`}>{reason}</li>
        ))}
      </ul>
      <p className="small">
        <Link href={editHref}>{t.edit}</Link>
      </p>
    </section>
  );
}
