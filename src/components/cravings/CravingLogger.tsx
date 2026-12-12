"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { addCraving, INTENSITY_LABEL, recentCravings, removeCraving, TRIGGER_LABEL } from "@/lib/cravings";
import { href } from "@/lib/i18n";
import { CRAVING_TRIGGERS, type Craving, type CravingTrigger } from "@/lib/schema";
import { formatTime } from "@/lib/time";
import { useLocale } from "../LocaleProvider";
import { useAppState } from "../useAppState";
import { useNow } from "../useNow";

const TEXT = {
  tr: {
    title: "Bu anı kaydet",
    lead: "Ne kadar güçlü olduğunu seç, sonra ne olduğuna dokun. Kayıt anında eklenir; en zor saatlerini İlerleme sayfasında görürsün.",
    intensity: "Ne kadar güçlü?",
    trigger: "Ne oldu da geldi?",
    triggerHint: "Dokunduğun an kaydedilir.",
    saved: (label: string, intensity: string, time: string) => `Kaydedildi: ${label}, ${intensity.toLocaleLowerCase("tr")}, ${time}.`,
    undo: "Geri al",
    undone: "Kayıt geri alındı.",
    recent: "Son 24 saat",
    remove: (label: string, time: string) => `${time} ${label} kaydını sil`,
    insights: "Zor anlarına bak",
    needsSetup: "Zor anlarını kaydetmek için önce paneldeki kısa kurulumu tamamla. Bu sayfadaki diğer her şey kurulumsuz da çalışır.",
    toPanel: "Panele git",
    failed: "Kayıt eklenemedi. Sayfayı yenileyip yeniden dene.",
  },
  en: {
    title: "Log this moment",
    lead: "Pick how strong it is, then tap what was going on. It's saved straight away, and the Progress page shows your hardest hours.",
    intensity: "How strong is it?",
    trigger: "What was going on?",
    triggerHint: "Tapping one saves it.",
    saved: (label: string, intensity: string, time: string) => `Saved: ${label}, ${intensity.toLowerCase()}, ${time}.`,
    undo: "Undo",
    undone: "Entry removed.",
    recent: "Last 24 hours",
    remove: (label: string, time: string) => `Delete the ${time} ${label} entry`,
    insights: "See your hard moments",
    needsSetup: "To log hard moments, finish the short setup on the dashboard first. Everything else on this page works without it.",
    toPanel: "Go to the dashboard",
    failed: "The entry couldn't be saved. Reload the page and try again.",
  },
} as const;

/** One-tap craving log. `compact` hides the recent list, for the dashboard. */
export function CravingLogger({ compact = false, headingLevel = 2 }: { compact?: boolean; headingLevel?: 2 | 3 }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const { result, update } = useAppState();
  const now = useNow(60_000);
  const [intensity, setIntensity] = useState(3);
  const [status, setStatus] = useState<{ message: string; undoId?: string } | null>(null);
  const titleId = useId();
  const H = headingLevel === 2 ? "h2" : "h3";

  if (result.status === "loading") return null;
  if (result.status !== "ok") {
    return (
      <section className="card stack-sm" aria-labelledby={titleId}>
        <H id={titleId} style={{ fontSize: "var(--step-2)" }}>
          {t.title}
        </H>
        <p className="small muted">{t.needsSetup}</p>
        <p>
          <Link href={href("panel", locale)} className="btn">
            {t.toPanel}
          </Link>
        </p>
      </section>
    );
  }

  function log(trigger: CravingTrigger) {
    try {
      let saved: Craving | null = null;
      update((prev) => {
        const next = addCraving(prev, { at: Date.now(), intensity, trigger });
        saved = next.entry;
        return next.state;
      });
      const entry = saved as Craving | null;
      if (entry) {
        setStatus({
          message: t.saved(TRIGGER_LABEL[trigger][locale], INTENSITY_LABEL[entry.intensity][locale], formatTime(entry.at, locale)),
          undoId: entry.id,
        });
      }
    } catch {
      setStatus({ message: t.failed });
    }
  }

  function remove(id: string, message = t.undone) {
    update((prev) => removeCraving(prev, id));
    setStatus({ message });
  }

  const recent = compact ? [] : recentCravings(result.state.cravings, now);

  return (
    <section className="card stack" aria-labelledby={titleId}>
      <div className="stack-sm">
        <H id={titleId} style={{ fontSize: "var(--step-2)" }}>
          {t.title}
        </H>
        {!compact && <p className="small muted">{t.lead}</p>}
      </div>

      <fieldset className="scale">
        <legend>{t.intensity}</legend>
        <div className="scale-options">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="scale-option">
              <input type="radio" name={`${titleId}-intensity`} value={n} checked={intensity === n} onChange={() => setIntensity(n)} />
              <span className="scale-number" aria-hidden="true">
                {n}
              </span>
              <span className="scale-label">{INTENSITY_LABEL[n][locale]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="trigger-set">
        <legend>
          {t.trigger} <span className="small faint">{t.triggerHint}</span>
        </legend>
        <div className="trigger-grid">
          {CRAVING_TRIGGERS.map((trigger) => (
            <button key={trigger} type="button" className="btn trigger-btn" onClick={() => log(trigger)} data-trigger={trigger}>
              {TRIGGER_LABEL[trigger][locale]}
            </button>
          ))}
        </div>
      </fieldset>

      <div role="status" aria-live="polite" className="craving-status">
        {status && (
          <p className="row small" style={{ alignItems: "center" }}>
            <span>{status.message}</span>
            {status.undoId && (
              <button type="button" className="btn btn-quiet" onClick={() => remove(status.undoId!)}>
                {t.undo}
              </button>
            )}
          </p>
        )}
      </div>

      {recent.length > 0 && (
        <div className="stack-sm">
          <h3 className="small" style={{ fontFamily: "var(--font-sans)", fontWeight: 600 }}>
            {t.recent}
          </h3>
          <ul className="craving-list">
            {recent.map((c) => (
              <li key={c.id}>
                <span>
                  <span className="slot-time">{formatTime(c.at, locale)}</span> · {TRIGGER_LABEL[c.trigger][locale]} ·{" "}
                  {INTENSITY_LABEL[c.intensity][locale]}
                </span>
                <button
                  type="button"
                  className="btn btn-quiet"
                  aria-label={t.remove(TRIGGER_LABEL[c.trigger][locale], formatTime(c.at, locale))}
                  onClick={() => remove(c.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="small">
        <Link href={`${href("progress", locale)}#zor-anlar`}>{t.insights}</Link>
      </p>
    </section>
  );
}
