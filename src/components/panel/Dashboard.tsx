"use client";

import Link from "next/link";
import { noteForDay } from "@/lib/messages";
import { quitInstant } from "@/lib/quit";
import type { AppState } from "@/lib/schema";
import { formatLongDate } from "@/lib/time";
import { useNow } from "../useNow";
import { useReminderSync } from "../useReminderSync";
import { ChartRings } from "./Charts";
import { MilestonesCard } from "./MilestonesCard";
import { QuitCounter } from "./QuitCounter";
import { SavingsCard } from "./SavingsCard";
import { TabletCard } from "./TabletCard";

export function Dashboard({ state, update }: { state: AppState; update: (fn: (prev: AppState) => AppState) => void }) {
  const now = useNow(1000);
  const sync = useReminderSync(state, update);
  const elapsed = now - quitInstant(state.profile);

  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">{formatLongDate(now)}</p>
        <h1>Bugün</h1>
        <p className="muted">{noteForDay(new Date(now))}</p>
      </div>

      <div className="stack">
        <QuitCounter profile={state.profile} now={now} />
        <TabletCard state={state} now={now} update={update} />

        <section className="card stack-sm" aria-labelledby="glance-title">
          <div className="card-head" style={{ marginBottom: 0 }}>
            <h2 id="glance-title" style={{ fontSize: "var(--step-2)" }}>
              Gidişat
            </h2>
            <Link href="/panel/ilerleme" className="small">
              Tüm grafikler
            </Link>
          </div>
          <ChartRings state={state} now={now} />
        </section>

        {!state.settings.notifications ? (
          <div className="notice notice-info">
            <p className="small">
              Hatırlatmalar kapalı. Sayfa kapalıyken de bildirim almak için <Link href="/panel/ayarlar#bildirimler">Ayarlar</Link>
              &apos;dan açabilirsin.
            </p>
          </div>
        ) : sync.kind === "error" ? (
          <div className="notice notice-caution" role="status">
            <p className="small">{sync.message}</p>
          </div>
        ) : null}

        {elapsed > 0 && <SavingsCard profile={state.profile} elapsedMs={elapsed} />}
        {elapsed > 0 && <MilestonesCard elapsedMs={elapsed} />}

        <section className="card card-sunk stack-sm">
          <h2 style={{ fontSize: "var(--step-1)", fontFamily: "var(--font-sans)" }}>Zorlandığın an</h2>
          <p className="small muted">Beş dakikalık bir erteleme ve kısa bir nefes egzersizi çoğu zaman yeter.</p>
          <p>
            <Link href="/kriz" className="btn btn-block">
              Zor an sayfasını aç
            </Link>
          </p>
        </section>

        <p className="small faint">
          Nefes tıbbi tavsiye vermez. Ciddi bir yan etki fark edersen ilacı bırakıp hekimine danış; acil durumda{" "}
          <a href="tel:112">112</a>.
        </p>
      </div>
    </div>
  );
}
