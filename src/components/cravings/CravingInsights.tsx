"use client";

import Link from "next/link";
import { cravingInsights, formatHourWindow, TRIGGER_LABEL } from "@/lib/cravings";
import { href } from "@/lib/i18n";
import type { Craving } from "@/lib/schema";
import { useLocale } from "../LocaleProvider";
import { Hours } from "../panel/Charts";

const TEXT = {
  tr: {
    title: "Zor anlar",
    tag: "bu cihazdaki kayıtlar",
    empty: "Henüz zor an kaydı yok. Zor an sayfasında ya da panelde tek dokunuşla kaydedebilirsin.",
    log: "Zor an kaydet",
    total: "toplam kayıt",
    week: "son 7 gün",
    average: "ortalama şiddet (1–5)",
    window: "en zor saatler",
    hours: "Günün saatleri",
    hoursSummary: (peak: number, from: string, to: string) =>
      peak === 0 ? "Zor anların günün hangi saatlerinde geldiği burada görünecek." : `En çok ${from} ile ${to} arasında zor an kaydettin (${peak} kayıt).`,
    triggers: "En sık tetikleyiciler",
    count: (n: number) => `${n} kayıt`,
    tip: (window: string, trigger: string | null) =>
      `En zor saatlerin ${window}${trigger ? `, en sık tetikleyicin "${trigger}"` : ""}. Bu saatlere küçük bir plan hazırlamak (su, kısa yürüyüş, birine mesaj) işini kolaylaştırabilir.`,
  },
  en: {
    title: "Hard moments",
    tag: "records on this device",
    empty: "No hard moments logged yet. You can log one with a single tap on the craving page or the dashboard.",
    log: "Log a hard moment",
    total: "entries in total",
    week: "last 7 days",
    average: "average strength (1–5)",
    window: "hardest hours",
    hours: "Time of day",
    hoursSummary: (peak: number, from: string, to: string) =>
      peak === 0 ? "The hours when hard moments come will show here." : `You logged the most hard moments between ${from} and ${to} (${peak} ${peak === 1 ? "entry" : "entries"}).`,
    triggers: "Most common triggers",
    count: (n: number) => `${n} ${n === 1 ? "entry" : "entries"}`,
    tip: (window: string, trigger: string | null) =>
      `Your hardest hours are ${window}${trigger ? `, and your most common trigger is "${trigger}"` : ""}. A small plan for those hours (water, a short walk, a message to someone) can make them easier.`,
  },
} as const;

export function CravingInsights({ cravings, now }: { cravings: Craving[]; now: number }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const data = cravingInsights(cravings, now);
  const top = data.triggers[0];
  const max = top?.count ?? 1;
  const avg = data.averageIntensity === null ? "–" : data.averageIntensity.toLocaleString(locale === "en" ? "en-GB" : "tr-TR", { maximumFractionDigits: 1 });

  return (
    <section id="zor-anlar" className="card stack" aria-labelledby="cravings-title">
      <div className="card-head" style={{ marginBottom: 0 }}>
        <h2 id="cravings-title" style={{ fontSize: "var(--step-2)" }}>
          {t.title}
        </h2>
        <span className="tag">{t.tag}</span>
      </div>

      {data.total === 0 ? (
        <>
          <p className="small muted">{t.empty}</p>
          <p>
            <Link href={href("crisis", locale)} className="btn">
              {t.log}
            </Link>
          </p>
        </>
      ) : (
        <>
          <div className="figures figures-4">
            <div className="figure">
              <strong>{data.total}</strong>
              <span>{t.total}</span>
            </div>
            <div className="figure">
              <strong>{data.lastWeek}</strong>
              <span>{t.week}</span>
            </div>
            <div className="figure">
              <strong>{avg}</strong>
              <span>{t.average}</span>
            </div>
            <div className="figure">
              <strong>{data.hardestWindow ? formatHourWindow(data.hardestWindow.startHour) : "–"}</strong>
              <span>{t.window}</span>
            </div>
          </div>

          <Hours hours={data.byHour} id="craving-hours-title" title={t.hours} summary={t.hoursSummary} tone="clay" />

          <div className="stack-sm">
            <h3 style={{ fontSize: "var(--step-1)" }}>{t.triggers}</h3>
            <ol className="rank-list">
              {data.triggers.slice(0, 5).map((row) => (
                <li key={row.trigger}>
                  <span>{TRIGGER_LABEL[row.trigger][locale]}</span>
                  <span className="rank-bar" aria-hidden="true">
                    <span style={{ width: `${(row.count / max) * 100}%` }} />
                  </span>
                  <span className="faint">{t.count(row.count)}</span>
                </li>
              ))}
            </ol>
          </div>

          {data.hardestWindow && (
            <p className="notice notice-info small">
              {t.tip(formatHourWindow(data.hardestWindow.startHour), top ? TRIGGER_LABEL[top.trigger][locale] : null)}
            </p>
          )}
        </>
      )}
    </section>
  );
}
