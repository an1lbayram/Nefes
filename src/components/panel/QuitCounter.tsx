"use client";

import { quitInstant } from "@/lib/quit";
import type { Profile } from "@/lib/schema";
import { formatLongDate, formatTime, splitDuration } from "@/lib/time";

export function QuitCounter({ profile, now }: { profile: Profile; now: number }) {
  const quitAt = quitInstant(profile);
  const before = now < quitAt;
  const parts = splitDuration(Math.abs(now - quitAt));
  const units = [
    { value: parts.days, label: "gün" },
    { value: parts.hours, label: "saat" },
    { value: parts.minutes, label: "dakika" },
    { value: parts.seconds, label: "saniye" },
  ];

  return (
    <section className="card" aria-labelledby="counter-title">
      <p className="eyebrow" id="counter-title">
        {before ? "Bırakma anına kalan" : "Yeni başlangıcından bu yana"}
      </p>
      <div className="counter" role="timer" aria-live="off">
        {units.map((u) => (
          <div key={u.label}>
            <strong>{String(u.value).padStart(u.label === "gün" ? 1 : 2, "0")}</strong>
            <span>{u.label}</span>
          </div>
        ))}
      </div>
      <p className="small muted">
        {before ? (
          <>
            Bırakma anın {formatLongDate(profile.quitDate)}, {formatTime(quitAt)}. Kullanma talimatı bu günlerde içilen sayının
            azaltılmasını ister; tabletlerle birlikte sigara içmeye devam etmek nikotin zehirlenmesine yol açabilir.
          </>
        ) : (
          <>Başlangıç: {formatLongDate(profile.quitDate)}, {formatTime(quitAt)}.</>
        )}
      </p>
    </section>
  );
}
