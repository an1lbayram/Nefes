"use client";

import { formatRemaining, HEALTH_SOURCES_CHECKED, MILESTONES, nextMilestone, reachedMilestones } from "@/lib/milestones";
import type { Profile } from "@/lib/schema";
import { formatLongDate } from "@/lib/time";
import { useLocale } from "../LocaleProvider";
import { ShareMilestone } from "../share/ShareMilestone";
import { BodyCard } from "./BodyCard";

const TEXT = {
  tr: {
    title: "Kilometre taşları",
    first: (when: string) => `İlk kilometre taşı ${when} sonra.`,
    next: "Sıradaki",
    after: "sonra",
    progress: "Sıradaki kilometre taşına ilerleme",
    all: "Tüm kilometre taşları",
    bodyNow: "Vücudunda",
    bodyNext: "Sıradaki değişim",
    caution: "Süreler genel bilgilerdir; herkeste aynı değildir.",
  },
  en: {
    title: "Milestones",
    first: (when: string) => `First milestone in ${when}.`,
    next: "Next",
    after: "to go",
    progress: "Progress to the next milestone",
    all: "All milestones",
    bodyNow: "In your body",
    bodyNext: "Next change",
    caution: "Timings are general and vary from person to person.",
  },
} as const;

export function MilestonesCard({ elapsedMs, profile, now }: { elapsedMs: number; profile: Profile; now: number }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const reached = reachedMilestones(elapsedMs);
  const next = nextMilestone(elapsedMs);
  const latest = reached[reached.length - 1];
  const progress = next
    ? Math.min(100, ((elapsedMs - (latest?.afterMs ?? 0)) / (next.afterMs - (latest?.afterMs ?? 0))) * 100)
    : 100;
  const latestWithBody = [...reached].reverse().find((m) => m.body);
  const nextWithBody = MILESTONES.find((m) => m.body && elapsedMs < m.afterMs);
  return (
    <section className="card stack" aria-labelledby="milestones-title">
      <h2 id="milestones-title" style={{ fontSize: "var(--step-2)" }}>
        {t.title}
      </h2>
      {latest ? (
        <div className="notice">
          <p>
            <strong>{latest.title[locale]}</strong>
          </p>
          <p>{latest.note[locale]}</p>
        </div>
      ) : (
        next && <p className="muted">{t.first(formatRemaining(next.afterMs - elapsedMs, locale))}</p>
      )}
      {next && (
        <div className="stack-sm">
          <p className="small">
            {t.next}: <strong>{next.title[locale]}</strong>, {formatRemaining(next.afterMs - elapsedMs, locale)} {t.after}
          </p>
          <div className="progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label={t.progress}>
            <span style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {(latestWithBody || nextWithBody) && (
        <div className="stack-sm">
          <ul className="body-cards" aria-label={`${t.bodyNow} · ${t.bodyNext}`}>
            {latestWithBody && (
              <li>
                <BodyCard milestone={latestWithBody} reached locale={locale} />
              </li>
            )}
            {nextWithBody && (
              <li>
                <BodyCard
                  milestone={nextWithBody}
                  reached={false}
                  locale={locale}
                  when={formatRemaining(nextWithBody.afterMs - elapsedMs, locale)}
                />
              </li>
            )}
          </ul>
          <p className="small faint">
            {t.caution} {locale === "en" ? "Checked" : "Kontrol"}: {formatLongDate(HEALTH_SOURCES_CHECKED, locale)}.
          </p>
        </div>
      )}

      <ul className="row" style={{ listStyle: "none", padding: 0 }} aria-label={t.all}>
        {MILESTONES.map((m) => (
          <li key={m.id} style={{ marginTop: 0 }}>
            <span className={elapsedMs >= m.afterMs ? "tag tag-green" : "tag"}>
              {elapsedMs >= m.afterMs ? "✓ " : ""}
              {m.title[locale]}
            </span>
          </li>
        ))}
      </ul>
      {reached.length > 0 && (
        <div>
          <ShareMilestone profile={profile} now={now} />
        </div>
      )}
    </section>
  );
}
