"use client";

import { quitInstant } from "@/lib/quit";
import type { Profile } from "@/lib/schema";
import { formatLongDate, formatTime, splitDuration } from "@/lib/time";
import { useLocale } from "../LocaleProvider";

const TEXT = {
  tr: {
    units: ["gün", "saat", "dakika", "saniye"],
    before: "Bırakma anına kalan",
    after: "Yeni başlangıcından bu yana",
    beforeNote: (when: string) =>
      `Bırakma anın ${when}. Kullanma talimatı bu günlerde içilen sayının azaltılmasını ister; tabletlerle birlikte sigara içmeye devam etmek nikotin zehirlenmesine yol açabilir.`,
    start: (when: string) => `Başlangıç: ${when}.`,
  },
  en: {
    units: ["days", "hours", "minutes", "seconds"],
    before: "Time to your quit moment",
    after: "Since your fresh start",
    beforeNote: (when: string) =>
      `Your quit moment is ${when}. The patient leaflet asks you to cut down during these days; continuing to smoke while taking the tablets can lead to nicotine poisoning.`,
    start: (when: string) => `Started: ${when}.`,
  },
} as const;

export function QuitCounter({ profile, now }: { profile: Profile; now: number }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const quitAt = quitInstant(profile);
  const before = now < quitAt;
  const parts = splitDuration(Math.abs(now - quitAt));
  const values = [parts.days, parts.hours, parts.minutes, parts.seconds];
  const when = `${formatLongDate(profile.quitDate, locale)}, ${formatTime(quitAt, locale)}`;

  return (
    <section className="card" aria-labelledby="counter-title">
      <p className="eyebrow" id="counter-title">
        {before ? t.before : t.after}
      </p>
      <div className="counter" role="timer" aria-live="off">
        {values.map((value, i) => (
          <div key={t.units[i]}>
            <strong>{String(value).padStart(i === 0 ? 1 : 2, "0")}</strong>
            <span>{t.units[i]}</span>
          </div>
        ))}
      </div>
      <p className="small muted">{before ? t.beforeNote(when) : t.start(when)}</p>
    </section>
  );
}
