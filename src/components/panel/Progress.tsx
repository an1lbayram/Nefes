"use client";

import { useState, type CSSProperties } from "react";
import { MILESTONES } from "@/lib/milestones";
import { quitInstant } from "@/lib/quit";
import { computeSavings, formatMoney } from "@/lib/savings";
import type { AppState } from "@/lib/schema";
import { dailyStats, recordedDays, totals } from "@/lib/stats";
import { formatDate, formatLongDate, formatTime, splitDuration } from "@/lib/time";
import { useAppState } from "../useAppState";
import { useNow } from "../useNow";
import { Charts } from "./Charts";
import { Loading, NeedsSetup, CorruptState } from "./States";

export function ProgressApp() {
  const { result, reset } = useAppState();
  if (result.status === "loading") return <Loading title="İlerleme" />;
  if (result.status === "corrupt") return <CorruptState onReset={reset} />;
  if (result.status === "empty") return <NeedsSetup />;
  return <Progress state={result.state} />;
}

function Progress({ state }: { state: AppState }) {
  const now = useNow(60_000);
  const [range, setRange] = useState<7 | 30>(7);
  const quitAt = quitInstant(state.profile);
  const elapsed = Math.max(0, now - quitAt);
  const parts = splitDuration(elapsed);
  const savings = computeSavings(
    { perDay: state.profile.cigarettesPerDay, packSize: state.profile.packSize, packPrice: state.profile.packPrice },
    elapsed,
  );
  const t = totals(state);
  const rows = dailyStats(state, now, range);
  const peak = Math.max(1, ...rows.map((r) => r.max ?? r.taken));
  const days = recordedDays(state);

  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">İlerleme</p>
        <h1>Geride bıraktıkların</h1>
      </div>

      <div className="stack">
        <section className="card">
          <div className="figures figures-4">
            <div className="figure">
              <strong>{now < quitAt ? "–" : `${parts.days} gün`}</strong>
              <span>{now < quitAt ? "bırakma anı henüz gelmedi" : `${parts.hours} saat, yeni başlangıçtan bu yana`}</span>
            </div>
            <div className="figure">
              <strong>{formatMoney(savings.soFar)}</strong>
              <span>biriken tutar (tahmini)</span>
            </div>
            <div className="figure">
              <strong>{savings.itemsNotUsed.toLocaleString("tr-TR")}</strong>
              <span>kullanılmayan adet</span>
            </div>
            <div className="figure">
              <strong>{t.trackedDays}</strong>
              <span>takip edilen gün</span>
            </div>
          </div>
        </section>

        <Charts state={state} now={now} />

        <section className="card stack" aria-labelledby="chart-title">
          <div className="card-head" style={{ marginBottom: 0 }}>
            <h2 id="chart-title" style={{ fontSize: "var(--step-2)" }}>
              Tablet kayıtları
            </h2>
            <div className="row" role="group" aria-label="Zaman aralığı">
              <button type="button" className={range === 7 ? "btn btn-primary" : "btn"} aria-pressed={range === 7} onClick={() => setRange(7)}>
                Hafta
              </button>
              <button type="button" className={range === 30 ? "btn btn-primary" : "btn"} aria-pressed={range === 30} onClick={() => setRange(30)}>
                Ay
              </button>
            </div>
          </div>
          <div className="bars" aria-hidden="true">
            {rows.map((r, i) => (
              <span
                key={r.dayKey}
                className={r.taken === 0 ? "muted-bar" : undefined}
                style={{ height: `${Math.max(2, (r.taken / peak) * 100)}%`, "--i": i } as CSSProperties}
                title={`${formatDate(r.dayKey)}: ${r.taken} tablet`}
              />
            ))}
          </div>
          <p className="small faint">
            Son {range} gün · toplam {rows.reduce((n, r) => n + r.taken, 0)} tablet kaydı
          </p>
          <div className="table-wrap">
            <table>
              <caption className="visually-hidden">Son {range} günün tablet kayıtları</caption>
              <thead>
                <tr>
                  <th>Tarih</th>
                  <th>Tedavi günü</th>
                  <th className="num">Alındı</th>
                  <th className="num">Alınmadı</th>
                  <th className="num">Üst sınır</th>
                </tr>
              </thead>
              <tbody>
                {[...rows].reverse().map((r) => (
                  <tr key={r.dayKey}>
                    <td>{formatDate(r.dayKey)}</td>
                    <td>{r.treatmentDay >= 1 && r.treatmentDay <= 25 ? `${r.treatmentDay}. gün` : "–"}</td>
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
            İlaç kayıt geçmişi
          </h2>
          {days.length === 0 ? (
            <p className="muted">Henüz kayıt yok. İlk tableti panelde kaydettiğinde burada görünür.</p>
          ) : (
            days.map((key) => {
              const record = state.days[key];
              const entries = [...record.entries].sort((a, b) => a.at - b.at);
              return (
                <details key={key}>
                  <summary>
                    {formatLongDate(key)} · {record.treatmentDay}. gün · {entries.filter((e) => e.status === "taken").length} tablet
                  </summary>
                  <ul className="small" style={{ marginTop: "var(--space-2)" }}>
                    {entries.map((e) => (
                      <li key={e.id}>
                        {formatTime(e.at)} · {e.status === "taken" ? "alındı" : "alınmadı"}
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })
          )}
          <p className="small faint">
            Toplam {t.tabletsTaken} tablet alındı, {t.tabletsSkipped} kayıt alınmadı olarak işaretlendi. Bugünün kayıtlarını panelden düzeltebilirsin.
          </p>
        </section>

        <section className="card stack" aria-labelledby="ms-title">
          <h2 id="ms-title" style={{ fontSize: "var(--step-2)" }}>
            Kilometre taşları
          </h2>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {MILESTONES.map((m) => {
              const reached = now >= quitAt + m.afterMs;
              return (
                <li key={m.id} className="row" style={{ justifyContent: "space-between" }}>
                  <span>
                    <strong>{m.title}</strong>
                  </span>
                  <span className={reached ? "tag tag-green" : "tag"}>
                    {reached ? `✓ ${formatDate(quitAt + m.afterMs)}` : formatDate(quitAt + m.afterMs)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
