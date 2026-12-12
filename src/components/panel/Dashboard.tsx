"use client";

import Link from "next/link";
import { href } from "@/lib/i18n";
import { noteForDay } from "@/lib/messages";
import { quitInstant } from "@/lib/quit";
import type { AppState } from "@/lib/schema";
import { formatLongDate } from "@/lib/time";
import { CravingLogger } from "../cravings/CravingLogger";
import { useLocale } from "../LocaleProvider";
import { useNow } from "../useNow";
import { useReminderSync } from "../useReminderSync";
import { ChartRings } from "./Charts";
import { MilestonesCard } from "./MilestonesCard";
import { QuitCounter } from "./QuitCounter";
import { SavingsCard } from "./SavingsCard";
import { TabletCard } from "./TabletCard";

const TEXT = {
  tr: {
    today: "Bugün",
    glance: "Gidişat",
    allCharts: "Tüm grafikler",
    remindersOff: ["Hatırlatmalar kapalı. Sayfa kapalıyken de bildirim almak için ", "Ayarlar", "'dan açabilirsin."],
    hard: "Zorlandığın an",
    hardLead: "Beş dakikalık bir erteleme ve kısa bir nefes egzersizi çoğu zaman yeter.",
    openCrisis: "Zor an sayfasını aç",
    disclaimer: "Nefes tıbbi tavsiye vermez. Ciddi bir yan etki fark edersen ilacı bırakıp hekimine danış; acil durumda",
  },
  en: {
    today: "Today",
    glance: "At a glance",
    allCharts: "All charts",
    remindersOff: ["Reminders are off. To get notifications while the page is closed, turn them on in ", "Settings", "."],
    hard: "When it gets hard",
    hardLead: "A five-minute delay and a short breathing exercise are often enough.",
    openCrisis: "Open craving help",
    disclaimer: "Nefes does not give medical advice. If you notice a serious side effect, stop the medicine and talk to your doctor; in an emergency in Türkiye, call",
  },
} as const;

export function Dashboard({ state, update }: { state: AppState; update: (fn: (prev: AppState) => AppState) => void }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const now = useNow(1000);
  const sync = useReminderSync(state, update);
  const elapsed = now - quitInstant(state.profile);

  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">{formatLongDate(now, locale)}</p>
        <h1>{t.today}</h1>
        <p className="muted">{noteForDay(new Date(now), locale)}</p>
      </div>

      <div className="stack">
        <QuitCounter profile={state.profile} now={now} />
        <TabletCard state={state} now={now} update={update} />

        <section className="card stack-sm" aria-labelledby="glance-title">
          <div className="card-head" style={{ marginBottom: 0 }}>
            <h2 id="glance-title" style={{ fontSize: "var(--step-2)" }}>
              {t.glance}
            </h2>
            <Link href={href("progress", locale)} className="small">
              {t.allCharts}
            </Link>
          </div>
          <ChartRings state={state} now={now} />
        </section>

        {!state.settings.notifications ? (
          <div className="notice notice-info">
            <p className="small">
              {t.remindersOff[0]}
              <Link href={href("settings", locale, "bildirimler")}>{t.remindersOff[1]}</Link>
              {t.remindersOff[2]}
            </p>
          </div>
        ) : sync.kind === "error" ? (
          <div className="notice notice-caution" role="status">
            <p className="small">{sync.message}</p>
          </div>
        ) : null}

        {elapsed > 0 && <SavingsCard profile={state.profile} elapsedMs={elapsed} />}
        {elapsed > 0 && <MilestonesCard elapsedMs={elapsed} profile={state.profile} now={now} />}

        <CravingLogger compact />

        <section className="card card-sunk stack-sm">
          <h2 style={{ fontSize: "var(--step-1)", fontFamily: "var(--font-sans)" }}>{t.hard}</h2>
          <p className="small muted">{t.hardLead}</p>
          <p>
            <Link href={href("crisis", locale)} className="btn btn-block">
              {t.openCrisis}
            </Link>
          </p>
        </section>

        <p className="small faint">
          {t.disclaimer} <a href="tel:112">112</a>.
        </p>
      </div>
    </div>
  );
}
