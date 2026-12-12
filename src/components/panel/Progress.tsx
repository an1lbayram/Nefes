"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { href } from "@/lib/i18n";
import { HEALTH_SOURCES, HEALTH_SOURCES_CHECKED, MILESTONES, milestoneAt } from "@/lib/milestones";
import { quitInstant } from "@/lib/quit";
import { computeSavings, formatMoney, formatNumber } from "@/lib/savings";
import type { AppState } from "@/lib/schema";
import { dailyStats, recordedDays, totals } from "@/lib/stats";
import { formatDate, formatLongDate, formatTime, splitDuration } from "@/lib/time";
import { CravingInsights } from "../cravings/CravingInsights";
import { useLocale } from "../LocaleProvider";
import { ShareMilestone } from "../share/ShareMilestone";
import { useAppState } from "../useAppState";
import { useNow } from "../useNow";
import { BodyCard } from "./BodyCard";
import { Charts } from "./Charts";
import { Loading, NeedsSetup, CorruptState } from "./States";

const TEXT = {
  tr: {
    page: "İlerleme",
    heading: "Geride bıraktıkların",
    summaryLink: "Hekim ya da eczacı için özet",
    days: (n: number) => `${n} gün`,
    notYet: "bırakma anı henüz gelmedi",
    hoursSince: (n: number) => `${n} saat, yeni başlangıçtan bu yana`,
    kept: "biriken tutar (tahmini)",
    notUsed: "kullanılmayan adet",
    tracked: "takip edilen gün",
    tablets: "Tablet kayıtları",
    range: "Zaman aralığı",
    week: "Hafta",
    month: "Ay",
    barTitle: (date: string, n: number) => `${date}: ${n} tablet`,
    lastDays: (range: number, n: number) => `Son ${range} gün · toplam ${n} tablet kaydı`,
    caption: (range: number) => `Son ${range} günün tablet kayıtları`,
    cols: ["Tarih", "Tedavi günü", "Alındı", "Alınmadı", "Üst sınır"],
    dayN: (n: number) => `${n}. gün`,
    log: "İlaç kayıt geçmişi",
    logEmpty: "Henüz kayıt yok. İlk tableti panelde kaydettiğinde burada görünür.",
    tabletsN: (n: number) => `${n} tablet`,
    taken: "alındı",
    skipped: "alınmadı",
    totals: (taken: number, skipped: number) =>
      `Toplam ${taken} tablet alındı, ${skipped} kayıt alınmadı olarak işaretlendi. Bugünün kayıtlarını panelden düzeltebilirsin.`,
    milestones: "Kilometre taşları",
    milestonesLead: "Her taşta vücudunda neler değişebileceğini kaynaklarıyla birlikte gösteriyoruz. Süreler genel bilgilerdir; herkeste aynı değildir.",
    checked: "Kaynaklar son kontrol",
  },
  en: {
    page: "Progress",
    heading: "What you've left behind",
    summaryLink: "Summary for your doctor or pharmacist",
    days: (n: number) => `${n} ${n === 1 ? "day" : "days"}`,
    notYet: "quit moment not reached yet",
    hoursSince: (n: number) => `${n} ${n === 1 ? "hour" : "hours"} since your fresh start`,
    kept: "money kept (estimate)",
    notUsed: "not used",
    tracked: "days tracked",
    tablets: "Tablet entries",
    range: "Time range",
    week: "Week",
    month: "Month",
    barTitle: (date: string, n: number) => `${date}: ${n} ${n === 1 ? "tablet" : "tablets"}`,
    lastDays: (range: number, n: number) => `Last ${range} days · ${n} tablet entries in total`,
    caption: (range: number) => `Tablet entries for the last ${range} days`,
    cols: ["Date", "Treatment day", "Taken", "Not taken", "Limit"],
    dayN: (n: number) => `Day ${n}`,
    log: "Medicine log",
    logEmpty: "No entries yet. They show up here once you record your first tablet on the dashboard.",
    tabletsN: (n: number) => `${n} ${n === 1 ? "tablet" : "tablets"}`,
    taken: "taken",
    skipped: "not taken",
    totals: (taken: number, skipped: number) =>
      `${taken} tablets taken in total, ${skipped} entries marked not taken. You can correct today's entries on the dashboard.`,
    milestones: "Milestones",
    milestonesLead: "For each milestone we show what may change in your body, with sources. Timings are general and vary from person to person.",
    checked: "Sources last checked",
  },
} as const;

export function ProgressApp() {
  const { result, reset } = useAppState();
  const locale = useLocale();
  if (result.status === "loading") return <Loading title={TEXT[locale].page} />;
  if (result.status === "corrupt") return <CorruptState onReset={reset} />;
  if (result.status === "empty") return <NeedsSetup />;
  return <Progress state={result.state} />;
}

function Progress({ state }: { state: AppState }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const now = useNow(60_000);
  const [range, setRange] = useState<7 | 30>(7);
  const quitAt = quitInstant(state.profile);
  const elapsed = Math.max(0, now - quitAt);
  const parts = splitDuration(elapsed);
  const savings = computeSavings(
    { perDay: state.profile.cigarettesPerDay, packSize: state.profile.packSize, packPrice: state.profile.packPrice },
    elapsed,
  );
  const tot = totals(state);
  const rows = dailyStats(state, now, range);
  const peak = Math.max(1, ...rows.map((r) => r.max ?? r.taken));
  const days = recordedDays(state);

  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">{t.page}</p>
        <h1>{t.heading}</h1>
        <p>
          <Link className="btn" href={href("summary", locale)}>
            {t.summaryLink}
          </Link>
        </p>
      </div>

      <div className="stack">
        <section className="card">
          <div className="figures figures-4">
            <div className="figure">
              <strong>{now < quitAt ? "–" : t.days(parts.days)}</strong>
              <span>{now < quitAt ? t.notYet : t.hoursSince(parts.hours)}</span>
            </div>
            <div className="figure">
              <strong>{formatMoney(savings.soFar, false, locale)}</strong>
              <span>{t.kept}</span>
            </div>
            <div className="figure">
              <strong>{formatNumber(savings.itemsNotUsed, locale)}</strong>
              <span>{t.notUsed}</span>
            </div>
            <div className="figure">
              <strong>{tot.trackedDays}</strong>
              <span>{t.tracked}</span>
            </div>
          </div>
        </section>

        <CravingInsights cravings={state.cravings} now={now} />

        <Charts state={state} now={now} />

        <section className="card stack" aria-labelledby="chart-title">
          <div className="card-head" style={{ marginBottom: 0 }}>
            <h2 id="chart-title" style={{ fontSize: "var(--step-2)" }}>
              {t.tablets}
            </h2>
            <div className="row" role="group" aria-label={t.range}>
              <button type="button" className={range === 7 ? "btn btn-primary" : "btn"} aria-pressed={range === 7} onClick={() => setRange(7)}>
                {t.week}
              </button>
              <button type="button" className={range === 30 ? "btn btn-primary" : "btn"} aria-pressed={range === 30} onClick={() => setRange(30)}>
                {t.month}
              </button>
            </div>
          </div>
          <div className="bars" aria-hidden="true">
            {rows.map((r, i) => (
              <span
                key={r.dayKey}
                className={r.taken === 0 ? "muted-bar" : undefined}
                style={{ height: `${Math.max(2, (r.taken / peak) * 100)}%`, "--i": i } as CSSProperties}
                title={t.barTitle(formatDate(r.dayKey, locale), r.taken)}
              />
            ))}
          </div>
          <p className="small faint">{t.lastDays(range, rows.reduce((n, r) => n + r.taken, 0))}</p>
          {/* Focusable so keyboard users can scroll it when it is wider than the screen. */}
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t.caption(range)}>
            <table>
              <caption className="visually-hidden">{t.caption(range)}</caption>
              <thead>
                <tr>
                  <th>{t.cols[0]}</th>
                  <th>{t.cols[1]}</th>
                  <th className="num">{t.cols[2]}</th>
                  <th className="num">{t.cols[3]}</th>
                  <th className="num">{t.cols[4]}</th>
                </tr>
              </thead>
              <tbody>
                {[...rows].reverse().map((r) => (
                  <tr key={r.dayKey}>
                    <td>{formatDate(r.dayKey, locale)}</td>
                    <td>{r.treatmentDay >= 1 && r.treatmentDay <= 25 ? t.dayN(r.treatmentDay) : "–"}</td>
                    <td className="num">{r.taken}</td>
                    <td className="num">{r.skipped}</td>
                    <td className="num">{r.max ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card stack" aria-labelledby="log-title">
          <h2 id="log-title" style={{ fontSize: "var(--step-2)" }}>
            {t.log}
          </h2>
          {days.length === 0 ? (
            <p className="muted">{t.logEmpty}</p>
          ) : (
            days.map((key) => {
              const record = state.days[key];
              const entries = [...record.entries].sort((a, b) => a.at - b.at);
              return (
                <details key={key}>
                  <summary>
                    {formatLongDate(key, locale)} · {t.dayN(record.treatmentDay)} · {t.tabletsN(entries.filter((e) => e.status === "taken").length)}
                  </summary>
                  <ul className="small" style={{ marginTop: "var(--space-2)" }}>
                    {entries.map((e) => (
                      <li key={e.id}>
                        {formatTime(e.at, locale)} · {e.status === "taken" ? t.taken : t.skipped}
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })
          )}
          <p className="small faint">{t.totals(tot.tabletsTaken, tot.tabletsSkipped)}</p>
        </section>

        <section className="card stack" aria-labelledby="ms-title">
          <div className="card-head" style={{ marginBottom: 0 }}>
            <h2 id="ms-title" style={{ fontSize: "var(--step-2)" }}>
              {t.milestones}
            </h2>
            {now >= quitAt && <ShareMilestone profile={state.profile} now={now} />}
          </div>
          <p className="small muted">{t.milestonesLead}</p>
          <ol className="body-cards">
            {MILESTONES.map((m) => {
              const at = milestoneAt(quitAt, m);
              const reached = now >= at;
              const date = new Date(at).getFullYear() === new Date(now).getFullYear() ? formatDate(at, locale) : formatLongDate(at, locale);
              return (
                <li key={m.id}>
                  {m.body ? (
                    <BodyCard milestone={m} reached={reached} locale={locale} when={undefined} />
                  ) : (
                    <article className={reached ? "body-card is-reached" : "body-card"}>
                      <div className="body-card-head">
                        <strong>{m.title[locale]}</strong>
                      </div>
                      <p>{m.note[locale]}</p>
                    </article>
                  )}
                  <p className="small faint" style={{ marginTop: "var(--space-1)" }}>
                    {reached ? "✓ " : ""}
                    {date}
                  </p>
                </li>
              );
            })}
          </ol>
          <p className="small faint">
            {t.checked} {formatLongDate(HEALTH_SOURCES_CHECKED, locale)}:{" "}
            {Object.values(HEALTH_SOURCES).map((s, i) => (
              <span key={s.url}>
                {i > 0 ? " · " : ""}
                <a href={s.url} rel="noopener noreferrer" target="_blank">
                  {s.name[locale]}
                </a>
              </span>
            ))}
          </p>
        </section>
      </div>
    </div>
  );
}
