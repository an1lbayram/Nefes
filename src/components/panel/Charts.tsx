"use client";

import type { CSSProperties } from "react";
import { adherence, currentTreatmentDay, hourDistribution, milestoneProgress, treatmentJourney } from "@/lib/charts";
import { TREATMENT_DAYS } from "@/lib/plan";
import type { AppState } from "@/lib/schema";
import type { Locale } from "@/lib/i18n";
import { formatDate } from "@/lib/time";
import { useLocale } from "../LocaleProvider";

const pct = (share: number, locale: Locale) => (locale === "en" ? `${Math.round(share * 100)}%` : `%${Math.round(share * 100)}`);

/** Charts built only from what the person recorded on this device. */
export function Charts({ state, now }: { state: AppState; now: number }) {
  const day = currentTreatmentDay(state, now);
  const journey = treatmentJourney(state);
  const hours = hourDistribution(state);
  const adh = adherence(state);
  const empty = adh.taken + adh.skipped === 0;
  const locale = useLocale();
  const en = locale === "en";

  return (
    <section className="card stack" aria-labelledby="charts-title">
      <div className="card-head" style={{ marginBottom: 0 }}>
        <h2 id="charts-title" style={{ fontSize: "var(--step-2)" }}>
          {en ? "Charts" : "Grafikler"}
        </h2>
        <span className="tag">{en ? "records on this device" : "bu cihazdaki kayıtlar"}</span>
      </div>

      {empty && (
        <p className="small muted">{en ? "The charts fill in once you record your first tablet." : "İlk tableti kaydettiğinde grafikler dolmaya başlar."}</p>
      )}

      <ChartRings state={state} now={now} />

      <Journey journey={journey} today={day} locale={locale} />
      <Hours
        hours={hours}
        id="hours-title"
        title={en ? "Time of day" : "Günün saatleri"}
        summary={(peak, from, to) =>
          peak === 0
            ? en
              ? "The hours of the day when you take your tablets will show here."
              : "Tabletleri günün hangi saatlerinde aldığın burada görünecek."
            : en
              ? `You took the most tablets between ${from} and ${to} (${peak} ${peak === 1 ? "entry" : "entries"}).`
              : `En çok ${from} ile ${to} arasında tablet aldın (${peak} kayıt).`
        }
      />
    </section>
  );
}

/** Three progress rings: treatment day, share taken, next milestone. */
export function ChartRings({ state, now }: { state: AppState; now: number }) {
  const day = currentTreatmentDay(state, now);
  const adh = adherence(state);
  const ms = milestoneProgress(state, now);
  const locale = useLocale();
  const en = locale === "en";
  return (
    <div className="rings">
      <Ring
        share={day / TREATMENT_DAYS}
        value={day === 0 ? "–" : `${day}/${TREATMENT_DAYS}`}
        label={day === 0 ? (en ? "treatment not started yet" : "tedavi henüz başlamadı") : en ? "treatment day" : "tedavi günü"}
        index={0}
      />
      <Ring
        share={adh.ratio ?? 0}
        value={adh.ratio === null ? "–" : pct(adh.ratio, locale)}
        label={
          adh.ratio === null
            ? en
              ? "no entries yet"
              : "henüz kayıt yok"
            : en
              ? `of entries taken (${adh.taken}/${adh.taken + adh.skipped})`
              : `kayıtların alındı (${adh.taken}/${adh.taken + adh.skipped})`
        }
        index={1}
      />
      <Ring
        share={ms?.share ?? 0}
        value={ms === null ? "–" : ms.reachedAll ? "✓" : pct(ms.share, locale)}
        label={
          ms === null
            ? en
              ? "quit moment not reached yet"
              : "bırakma anı henüz gelmedi"
            : ms.reachedAll
              ? en
                ? "all milestones"
                : "tüm kilometre taşları"
              : en
                ? `of the way to ${ms.title.en}`
                : `${ms.title.tr} hedefine`
        }
        index={2}
      />
    </div>
  );
}

function Ring({ share, value, label, index }: { share: number; value: string; label: string; index: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, share));
  return (
    <figure className="ring" style={{ "--i": index } as CSSProperties}>
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle className="ring-track" cx="40" cy="40" r={r} />
        <circle
          className="ring-value"
          cx="40"
          cy="40"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          style={{ "--ring-c": c } as CSSProperties}
        />
      </svg>
      <strong>{value}</strong>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

function Journey({ journey, today, locale }: { journey: ReturnType<typeof treatmentJourney>; today: number; locale: Locale }) {
  const en = locale === "en";
  const W = 250;
  const H = 96;
  const col = W / journey.length;
  const peak = Math.max(1, ...journey.map((d) => Math.max(d.max, d.taken)));
  const y = (n: number) => H - (n / peak) * (H - 6);
  const limit = journey.map((d, i) => `${i === 0 ? "M" : "L"}${i * col},${y(d.max)} L${(i + 1) * col},${y(d.max)}`).join(" ");
  const taken = journey.reduce((n, d) => n + d.taken, 0);
  const summary = en
    ? `${taken} tablet entries across the 25-day treatment. The plan's daily limit goes down from ${journey[0].max} tablets to ${journey[journey.length - 1].max}.`
    : `25 günlük tedavi boyunca toplam ${taken} tablet kaydı. Planın günlük üst sınırı ${journey[0].max} tabletten ${journey[journey.length - 1].max} tablete iniyor.`;

  return (
    <figure className="chart" aria-labelledby="journey-title">
      <div className="chart-head">
        <h3 id="journey-title">{en ? "Treatment journey" : "Tedavi yolculuğu"}</h3>
        <span className="legend">
          <span className="swatch swatch-bar" /> {en ? "taken" : "alınan"}
          <span className="swatch swatch-line" /> {en ? "plan limit" : "plan üst sınırı"}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="chart-svg" role="img" aria-label={summary}>
        {today >= 1 && <rect className="chart-today" x={(today - 1) * col} y={0} width={col} height={H} />}
        {journey.map((d, i) =>
          d.taken > 0 ? (
            <rect
              key={d.day}
              className="chart-bar"
              x={i * col + col * 0.2}
              y={y(d.taken)}
              width={col * 0.6}
              height={H - y(d.taken)}
              rx={1}
              style={{ "--i": i } as CSSProperties}
            >
              <title>{en ? `Day ${d.day} (${formatDate(d.dayKey, locale)}): ${d.taken} / ${d.max}` : `${d.day}. gün (${formatDate(d.dayKey)}): ${d.taken} / ${d.max}`}</title>
            </rect>
          ) : null,
        )}
        <path className="chart-limit" d={limit} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="chart-axis" aria-hidden="true">
        <span>{en ? "Day 1" : "1. gün"}</span>
        <span>{today >= 1 ? (en ? `today, day ${today}` : `bugün ${today}. gün`) : ""}</span>
        <span>{en ? "Day 25" : "25. gün"}</span>
      </div>
      <figcaption className="small faint">{summary}</figcaption>
    </figure>
  );
}

/** 24 bars, one per clock hour. Also used for the craving log. */
export function Hours({
  hours,
  id,
  title,
  summary: describe,
  tone,
}: {
  hours: number[];
  id: string;
  title: string;
  summary: (peak: number, from: string, to: string) => string;
  tone?: "clay";
}) {
  const peak = Math.max(...hours);
  const top = hours.indexOf(peak);
  const label = (h: number) => `${String(h).padStart(2, "0")}:00`;
  const summary = describe(peak, label(top), label((top + 1) % 24));

  return (
    <figure className="chart" aria-labelledby={id}>
      <div className="chart-head">
        <h3 id={id}>{title}</h3>
      </div>
      <div className={tone === "clay" ? "hours hours-clay" : "hours"} role="img" aria-label={summary}>
        {hours.map((n, h) => (
          <span
            key={h}
            className={n === 0 ? "hour hour-empty" : n === peak ? "hour hour-peak" : "hour"}
            style={{ "--h": peak === 0 ? 0 : n / peak, "--i": h } as CSSProperties}
            title={`${label(h)}: ${n}`}
          />
        ))}
      </div>
      <div className="chart-axis" aria-hidden="true">
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>23</span>
      </div>
      <figcaption className="small faint">{summary}</figcaption>
    </figure>
  );
}
