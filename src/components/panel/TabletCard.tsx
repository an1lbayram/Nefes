"use client";

import { useId, useState } from "react";
import {
  checkTake,
  deleteEntry,
  EARLY_TOLERANCE_MINUTES,
  getDayState,
  recordFirstTablet,
  recordSlot,
  targetSlotForTake,
  updateEntry,
  type Slot,
} from "@/lib/doses";
import { formatInterval, TREATMENT_DAYS } from "@/lib/plan";
import type { AppState, DoseEntry } from "@/lib/schema";
import { addDays, formatLongDate, formatTime, instantInTrackingDay, MINUTE, toTimeInput } from "@/lib/time";
import { Modal } from "../Modal";

type Dialog =
  | { kind: "first" }
  | { kind: "take" }
  | { kind: "skip" }
  | { kind: "edit"; entry: DoseEntry }
  | null;

/** Read in event handlers only. */
const clock = () => Date.now();

const STATUS_TEXT: Record<Slot["status"], string> = {
  taken: "Alındı",
  skipped: "Alınmadı",
  due: "Saati geldi",
  upcoming: "Planlı",
  unrecorded: "Kayıt yok",
};

export function TabletCard({
  state,
  now,
  update,
}: {
  state: AppState;
  now: number;
  update: (fn: (prev: AppState) => AppState) => void;
}) {
  const day = getDayState(state, now);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [time, setTime] = useState("");
  const [status, setStatus] = useState<DoseEntry["status"]>("taken");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const open = (next: Dialog) => {
    setError(null);
    setTime(next?.kind === "edit" ? toTimeInput(next.entry.at) : toTimeInput(Date.now()));
    if (next?.kind === "edit") setStatus(next.entry.status);
    setDialog(next);
  };
  const close = () => setDialog(null);

  function run(action: (prev: AppState, at: number, current: number) => AppState, success: string) {
    try {
      const current = clock();
      const at = instantInTrackingDay(day.dayKey, time);
      if (at > current + MINUTE) throw new Error("İleri bir saat girilemez.");
      let ok = false;
      update((prev) => {
        const next = action(prev, at, current);
        ok = true;
        return next;
      });
      if (ok) {
        setNotice(success);
        close();
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kayıt yapılamadı.");
    }
  }

  if (day.phase === "before-start") {
    return (
      <section className="card stack" aria-labelledby="tablet-title">
        <h2 id="tablet-title" style={{ fontSize: "var(--step-2)" }}>
          Tablet takibi
        </h2>
        <p className="muted">Tedavin {formatLongDate(state.profile.startDate)} tarihinde başlıyor. O gün ilk tableti burada kaydedebilirsin.</p>
      </section>
    );
  }

  if (day.phase === "finished") {
    return (
      <section className="card stack" aria-labelledby="tablet-title">
        <h2 id="tablet-title" style={{ fontSize: "var(--step-2)" }}>
          Tablet takibi
        </h2>
        <p className="muted">
          {TREATMENT_DAYS} günlük tedavi süresi {formatLongDate(addDays(state.profile.startDate, TREATMENT_DAYS - 1))} tarihinde
          tamamlandı. Kullanma talimatı 25 günden uzun kullanımı önermez; sonrası için hekimine ya da eczacına danış.
        </p>
      </section>
    );
  }

  const stage = day.stage;
  const target = day.started ? targetSlotForTake(day, now) : null;
  const canSkip = !!target && target.dueAt <= now + EARLY_TOLERANCE_MINUTES * MINUTE && !day.maxReached;
  const previewAt = time ? instantInTrackingDay(day.dayKey, time) : now;
  const takeCheck = dialog?.kind === "take" ? checkTake(day, previewAt, now) : null;

  return (
    <section className="card stack" aria-labelledby="tablet-title">
      <div className="card-head" style={{ marginBottom: 0 }}>
        <h2 id="tablet-title" style={{ fontSize: "var(--step-2)" }}>
          Tablet takibi
        </h2>
        <span className="tag tag-green">
          {day.treatmentDay}. gün / {TREATMENT_DAYS}
        </span>
      </div>

      {!stage ? (
        <p className="muted">Kayıtlı planında bugün için tablet yok. Bir soru varsa hekimine ya da eczacına danış.</p>
      ) : (
        <>
          <p className="small muted">
            Bugünkü plan: en az {formatInterval(stage.intervalMinutes)} arayla, günde en fazla {stage.maxPerDay} tablet
            {state.profile.plan.kind === "personal" ? " (kişisel plan)" : " (kullanma talimatı)"}.
          </p>

          {!day.started ? (
            <div className="stack">
              <p>Günün ilk tabletini aldığında kaydet; günün geri kalanı bu saate göre planlanır.</p>
              <button type="button" className="btn btn-primary btn-large btn-block" onClick={() => open({ kind: "first" })}>
                İlk tableti aldım
              </button>
            </div>
          ) : (
            <div className="stack">
              <div className="stack-sm">
                <p>
                  <strong>
                    {day.takenCount} / {stage.maxPerDay}
                  </strong>{" "}
                  tablet kaydedildi
                </p>
                <div
                  className="progress"
                  role="progressbar"
                  aria-label="Günlük tablet sayısı"
                  aria-valuenow={day.takenCount}
                  aria-valuemin={0}
                  aria-valuemax={stage.maxPerDay}
                >
                  <span style={{ width: `${(day.takenCount / stage.maxPerDay) * 100}%` }} />
                </div>
              </div>

              {day.maxReached ? (
                <div className="notice">
                  <p>Bugünün üst sınırına ulaşıldı. Bugün başka tablet kaydedilemez; sıradaki kayıt yarın sabah.</p>
                </div>
              ) : !day.nextSlot ? (
                <div className="notice">
                  <p>Bugün için planlı başka saat kalmadı. Yeni takip günü sabah 04:00&apos;te başlar.</p>
                </div>
              ) : day.nextSlot ? (
                <p aria-live="polite">
                  {day.nextSlot.dueAt <= now ? (
                    <>
                      Planlanan saat geldi: <strong>{formatTime(day.nextSlot.dueAt)}</strong>
                    </>
                  ) : (
                    <>
                      Sıradaki planlı saat: <strong>{formatTime(day.nextSlot.dueAt)}</strong>
                    </>
                  )}
                </p>
              ) : null}

              {!day.maxReached && day.nextSlot && (
                <div className="grid grid-2">
                  <button type="button" className="btn btn-primary btn-large" onClick={() => open({ kind: "take" })}>
                    Aldım
                  </button>
                  <button
                    type="button"
                    className="btn btn-large"
                    onClick={() => open({ kind: "skip" })}
                    disabled={!canSkip}
                    aria-describedby={canSkip ? undefined : "skip-hint"}
                  >
                    Almadım
                  </button>
                </div>
              )}
              {!day.maxReached && day.nextSlot && !canSkip && (
                <p id="skip-hint" className="small faint">
                  &quot;Almadım&quot; yalnızca planlı saati gelmiş bir kayıt için seçilebilir.
                </p>
              )}

              <ol className="slots" aria-label="Bugünün planı">
                {day.slots.map((slot) => (
                  <li key={slot.id}>
                    <span className="slot-time">{formatTime(slot.entry?.at ?? slot.dueAt)}</span>
                    <span>
                      <span
                        className={
                          slot.status === "taken" ? "tag tag-green" : slot.status === "skipped" || slot.status === "due" ? "tag tag-clay" : "tag"
                        }
                      >
                        {STATUS_TEXT[slot.status]}
                      </span>
                      {slot.entry && Math.abs(slot.entry.at - slot.dueAt) >= MINUTE && slot.index > 0 && (
                        <span className="small faint"> · plan {formatTime(slot.dueAt)}</span>
                      )}
                    </span>
                    {slot.entry ? (
                      <button type="button" className="btn btn-quiet" onClick={() => open({ kind: "edit", entry: slot.entry! })}>
                        Düzelt
                      </button>
                    ) : (
                      <span />
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </>
      )}

      {notice && (
        <p className="small" role="status">
          {notice}
        </p>
      )}

      {(day.treatmentDay === 3 || day.treatmentDay === 4) && (
        <div className="notice notice-info">
          <p className="small">
            Kullanma talimatına göre ilk 3 günün sonunda sigara içme isteğinde azalma olmazsa tedavi durdurulmalı ve 2–3 ay sonra
            yeniden denenmelidir. Bu kararı hekiminle ya da eczacınla birlikte ver.
          </p>
        </div>
      )}

      <Modal open={dialog?.kind === "first"} onClose={close} title="İlk tableti kaydet">
        <TimeField value={time} onChange={setTime} />
        <p className="small muted">Bugünün geri kalan saatleri bu saate göre planlanır.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => run((prev, at, current) => recordFirstTablet(prev, at, current), "İlk tablet kaydedildi.")}
          >
            Kaydet
          </button>
          <button type="button" className="btn" onClick={close}>
            Vazgeç
          </button>
        </div>
      </Modal>

      <Modal open={dialog?.kind === "take"} onClose={close} title="Tableti kaydet">
        <TimeField value={time} onChange={setTime} />
        {takeCheck && !takeCheck.ok && (
          <p className="error" role="alert">
            {takeCheck.reason === "max-reached"
              ? "Bugünün üst sınırına ulaşıldı; kayıt eklenemez."
              : takeCheck.reason === "future"
                ? "İleri bir saat girilemez."
                : "Kayıt eklenemez."}
          </p>
        )}
        {takeCheck?.ok &&
          takeCheck.warnings.map((w) => (
            <div className="notice notice-caution" key={w.kind}>
              <p className="small">
                {w.kind === "early"
                  ? `Bu kayıt planlanan saatten (${formatTime(w.dueAt)}) önce. Plandaki aralığa uymak önemli; emin değilsen beklemek ya da eczacına sormak daha doğru olur.`
                  : `Son tabletten bu yana ${w.minutesSinceLast} dakika geçmiş; plandaki en kısa aralık ${formatInterval(w.intervalMinutes)}.`}
              </p>
            </div>
          ))}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!!takeCheck && !takeCheck.ok}
            onClick={() => run((prev, at, current) => recordSlot(prev, "taken", at, current), "Tablet kaydedildi.")}
          >
            Kaydet
          </button>
          <button type="button" className="btn" onClick={close}>
            Vazgeç
          </button>
        </div>
      </Modal>

      <Modal open={dialog?.kind === "skip"} onClose={close} title="Bu tableti almadın">
        <p>
          {target ? `${formatTime(target.dueAt)} kaydı "alınmadı" olarak işaretlenir.` : "Kayıt alınmadı olarak işaretlenir."} Sonraki
          planlı saat değişmez.
        </p>
        <div className="notice notice-info">
          <p className="small">
            Kaçan bir tablet için telafi amacıyla ek ya da çift tablet alınmaz. Ne yapacağından emin değilsen kullanma talimatına bak ya da
            eczacına danış.
          </p>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setTime(toTimeInput(Date.now()));
              run((prev, _at, current) => recordSlot(prev, "skipped", current, current), "Kayıt alınmadı olarak işaretlendi.");
            }}
          >
            İşaretle
          </button>
          <button type="button" className="btn" onClick={close}>
            Vazgeç
          </button>
        </div>
      </Modal>

      <Modal open={dialog?.kind === "edit"} onClose={close} title="Kaydı düzelt">
        {dialog?.kind === "edit" && (
          <>
            <TimeField value={time} onChange={setTime} />
            {dialog.entry.slot > 0 && (
              <div className="field">
                <label htmlFor="edit-status">Durum</label>
                <select id="edit-status" value={status} onChange={(e) => setStatus(e.target.value as DoseEntry["status"])}>
                  <option value="taken">Alındı</option>
                  <option value="skipped">Alınmadı</option>
                </select>
              </div>
            )}
            {dialog.entry.slot === 0 && (
              <p className="small muted">Bu günün ilk kaydı. Silersen günün tüm kayıtları silinir.</p>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  run(
                    (prev, at, current) => updateEntry(prev, day.dayKey, dialog.entry.id, { at, status }, current),
                    "Kayıt güncellendi.",
                  )
                }
              >
                Kaydet
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  update((prev) => deleteEntry(prev, day.dayKey, dialog.entry.id));
                  setNotice("Kayıt silindi.");
                  close();
                }}
              >
                Sil
              </button>
              <button type="button" className="btn" onClick={close}>
                Vazgeç
              </button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}

function TimeField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>Saat</label>
      <input id={id} type="time" value={value} onChange={(e) => onChange(e.target.value)} required />
    </div>
  );
}
