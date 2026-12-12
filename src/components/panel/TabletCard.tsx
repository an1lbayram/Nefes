"use client";

import { useId, useState } from "react";
import {
  checkTake,
  deleteEntry,
  doseErrorText,
  EARLY_TOLERANCE_MINUTES,
  getDayState,
  recordFirstTablet,
  recordSlot,
  targetSlotForTake,
  updateEntry,
  type Slot,
} from "@/lib/doses";
import { formatInterval, TREATMENT_DAYS } from "@/lib/plan";
import type { Locale } from "@/lib/i18n";
import type { AppState, DoseEntry } from "@/lib/schema";
import { addDays, formatLongDate, formatTime, instantInTrackingDay, MINUTE, toTimeInput } from "@/lib/time";
import { useLocale } from "../LocaleProvider";
import { Modal } from "../Modal";

type Dialog =
  | { kind: "first" }
  | { kind: "take" }
  | { kind: "skip" }
  | { kind: "edit"; entry: DoseEntry }
  | null;

/** Read in event handlers only. */
const clock = () => Date.now();

const STATUS_TEXT: Record<Locale, Record<Slot["status"], string>> = {
  tr: { taken: "Alındı", skipped: "Alınmadı", due: "Saati geldi", upcoming: "Planlı", unrecorded: "Kayıt yok" },
  en: { taken: "Taken", skipped: "Not taken", due: "Due now", upcoming: "Planned", unrecorded: "No record" },
};

const TEXT = {
  tr: {
    title: "Tablet takibi",
    future: "İleri bir saat girilemez.",
    failed: "Kayıt yapılamadı.",
    beforeStart: (d: string) => `Tedavin ${d} tarihinde başlıyor. O gün ilk tableti burada kaydedebilirsin.`,
    finished: (d: string) =>
      `${TREATMENT_DAYS} günlük tedavi süresi ${d} tarihinde tamamlandı. Kullanma talimatı 25 günden uzun kullanımı önermez; sonrası için hekimine ya da eczacına danış.`,
    dayTag: (n: number) => `${n}. gün / ${TREATMENT_DAYS}`,
    noStage: "Kayıtlı planında bugün için tablet yok. Bir soru varsa hekimine ya da eczacına danış.",
    todayPlan: (interval: string, max: number, personal: boolean) =>
      `Bugünkü plan: en az ${interval} arayla, günde en fazla ${max} tablet${personal ? " (kişisel plan)" : " (kullanma talimatı)"}.`,
    firstHint: "Günün ilk tabletini aldığında kaydet; günün geri kalanı bu saate göre planlanır.",
    firstButton: "İlk tableti aldım",
    recorded: "tablet kaydedildi",
    countLabel: "Günlük tablet sayısı",
    maxReached: "Bugünün üst sınırına ulaşıldı. Bugün başka tablet kaydedilemez; sıradaki kayıt yarın sabah.",
    noSlot: "Bugün için planlı başka saat kalmadı. Yeni takip günü sabah 04:00'te başlar.",
    dueNow: "Planlanan saat geldi:",
    nextAt: "Sıradaki planlı saat:",
    took: "Aldım",
    didntTake: "Almadım",
    skipHint: "\"Almadım\" yalnızca planlı saati gelmiş bir kayıt için seçilebilir.",
    todaysPlan: "Bugünün planı",
    planAt: "plan",
    fix: "Düzelt",
    day34: "Kullanma talimatına göre ilk 3 günün sonunda sigara içme isteğinde azalma olmazsa tedavi durdurulmalı ve 2–3 ay sonra yeniden denenmelidir. Bu kararı hekiminle ya da eczacınla birlikte ver.",
    firstTitle: "İlk tableti kaydet",
    firstNote: "Bugünün geri kalan saatleri bu saate göre planlanır.",
    firstSaved: "İlk tablet kaydedildi.",
    save: "Kaydet",
    cancel: "Vazgeç",
    takeTitle: "Tableti kaydet",
    takeMax: "Bugünün üst sınırına ulaşıldı; kayıt eklenemez.",
    takeFuture: "İleri bir saat girilemez.",
    takeOther: "Kayıt eklenemez.",
    early: (due: string) =>
      `Bu kayıt planlanan saatten (${due}) önce. Plandaki aralığa uymak önemli; emin değilsen beklemek ya da eczacına sormak daha doğru olur.`,
    short: (mins: number, interval: string) => `Son tabletten bu yana ${mins} dakika geçmiş; plandaki en kısa aralık ${interval}.`,
    tabletSaved: "Tablet kaydedildi.",
    skipTitle: "Bu tableti almadın",
    skipWhat: (due: string | null) => (due ? `${due} kaydı "alınmadı" olarak işaretlenir.` : "Kayıt alınmadı olarak işaretlenir."),
    skipNext: "Sonraki planlı saat değişmez.",
    skipNote: "Kaçan bir tablet için telafi amacıyla ek ya da çift tablet alınmaz. Ne yapacağından emin değilsen kullanma talimatına bak ya da eczacına danış.",
    mark: "İşaretle",
    skipSaved: "Kayıt alınmadı olarak işaretlendi.",
    editTitle: "Kaydı düzelt",
    status: "Durum",
    firstEntry: "Bu günün ilk kaydı. Silersen günün tüm kayıtları silinir.",
    updated: "Kayıt güncellendi.",
    del: "Sil",
    deleted: "Kayıt silindi.",
    time: "Saat",
  },
  en: {
    title: "Tablet tracking",
    future: "A time in the future cannot be entered.",
    failed: "The record could not be saved.",
    beforeStart: (d: string) => `Your treatment starts on ${d}. On that day you can record your first tablet here.`,
    finished: (d: string) =>
      `The ${TREATMENT_DAYS}-day treatment period ended on ${d}. The patient leaflet does not recommend use for longer than 25 days; for what comes next, talk to your doctor or pharmacist.`,
    dayTag: (n: number) => `Day ${n} / ${TREATMENT_DAYS}`,
    noStage: "Your saved plan has no tablets for today. If you have a question, talk to your doctor or pharmacist.",
    todayPlan: (interval: string, max: number, personal: boolean) =>
      `Today's plan: at least ${interval} apart, at most ${max} tablet${max === 1 ? "" : "s"} a day${personal ? " (personal plan)" : " (patient leaflet)"}.`,
    firstHint: "Record the day's first tablet when you take it; the rest of the day is planned from that time.",
    firstButton: "I took the first tablet",
    recorded: "tablets recorded",
    countLabel: "Tablets recorded today",
    maxReached: "Today's upper limit has been reached. No more tablets can be recorded today; the next record is tomorrow morning.",
    noSlot: "There are no more planned times today. The next tracking day starts at 04:00.",
    dueNow: "The planned time has come:",
    nextAt: "Next planned time:",
    took: "Taken",
    didntTake: "Not taken",
    skipHint: "\"Not taken\" can only be chosen for a record whose planned time has come.",
    todaysPlan: "Today's plan",
    planAt: "planned",
    fix: "Edit",
    day34: "According to the patient leaflet, if the urge to smoke has not decreased by the end of the first 3 days, treatment should be stopped and tried again after 2–3 months. Make this decision together with your doctor or pharmacist.",
    firstTitle: "Record the first tablet",
    firstNote: "The rest of today's times are planned from this time.",
    firstSaved: "First tablet recorded.",
    save: "Save",
    cancel: "Cancel",
    takeTitle: "Record a tablet",
    takeMax: "Today's upper limit has been reached; no record can be added.",
    takeFuture: "A time in the future cannot be entered.",
    takeOther: "No record can be added.",
    early: (due: string) =>
      `This record is earlier than the planned time (${due}). Keeping to the planned interval matters; if you're unsure, it's better to wait or ask your pharmacist.`,
    short: (mins: number, interval: string) =>
      `${mins} minutes have passed since the last tablet; the shortest interval in the plan is ${interval}.`,
    tabletSaved: "Tablet recorded.",
    skipTitle: "You didn't take this tablet",
    skipWhat: (due: string | null) => (due ? `The ${due} record will be marked "not taken".` : "The record will be marked not taken."),
    skipNext: "The next planned time stays the same.",
    skipNote: "Do not take an extra or double tablet to make up for a missed one. If you're unsure what to do, check the patient leaflet or ask your pharmacist.",
    mark: "Mark",
    skipSaved: "The record was marked not taken.",
    editTitle: "Edit record",
    status: "Status",
    firstEntry: "This is the day's first record. Deleting it deletes all of the day's records.",
    updated: "Record updated.",
    del: "Delete",
    deleted: "Record deleted.",
    time: "Time",
  },
} as const;

export function TabletCard({
  state,
  now,
  update,
}: {
  state: AppState;
  now: number;
  update: (fn: (prev: AppState) => AppState) => void;
}) {
  const locale = useLocale();
  const t = TEXT[locale];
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
      if (at > current + MINUTE) {
        setError(t.future);
        return;
      }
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
      setError(e instanceof Error ? doseErrorText(e, locale) : t.failed);
    }
  }

  if (day.phase === "before-start") {
    return (
      <section className="card stack" aria-labelledby="tablet-title">
        <h2 id="tablet-title" style={{ fontSize: "var(--step-2)" }}>
          {t.title}
        </h2>
        <p className="muted">{t.beforeStart(formatLongDate(state.profile.startDate, locale))}</p>
      </section>
    );
  }

  if (day.phase === "finished") {
    return (
      <section className="card stack" aria-labelledby="tablet-title">
        <h2 id="tablet-title" style={{ fontSize: "var(--step-2)" }}>
          {t.title}
        </h2>
        <p className="muted">{t.finished(formatLongDate(addDays(state.profile.startDate, TREATMENT_DAYS - 1), locale))}</p>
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
          {t.title}
        </h2>
        <span className="tag tag-green">{t.dayTag(day.treatmentDay)}</span>
      </div>

      {!stage ? (
        <p className="muted">{t.noStage}</p>
      ) : (
        <>
          <p className="small muted">
            {t.todayPlan(formatInterval(stage.intervalMinutes, locale), stage.maxPerDay, state.profile.plan.kind === "personal")}
          </p>

          {!day.started ? (
            <div className="stack">
              <p>{t.firstHint}</p>
              <button type="button" className="btn btn-primary btn-large btn-block" onClick={() => open({ kind: "first" })}>
                {t.firstButton}
              </button>
            </div>
          ) : (
            <div className="stack">
              <div className="stack-sm">
                <p>
                  <strong>
                    {day.takenCount} / {stage.maxPerDay}
                  </strong>{" "}
                  {t.recorded}
                </p>
                <div
                  className="progress"
                  role="progressbar"
                  aria-label={t.countLabel}
                  aria-valuenow={day.takenCount}
                  aria-valuemin={0}
                  aria-valuemax={stage.maxPerDay}
                >
                  <span style={{ width: `${(day.takenCount / stage.maxPerDay) * 100}%` }} />
                </div>
              </div>

              {day.maxReached ? (
                <div className="notice">
                  <p>{t.maxReached}</p>
                </div>
              ) : !day.nextSlot ? (
                <div className="notice">
                  <p>{t.noSlot}</p>
                </div>
              ) : day.nextSlot ? (
                <p aria-live="polite">
                  {day.nextSlot.dueAt <= now ? (
                    <>
                      {t.dueNow} <strong>{formatTime(day.nextSlot.dueAt, locale)}</strong>
                    </>
                  ) : (
                    <>
                      {t.nextAt} <strong>{formatTime(day.nextSlot.dueAt, locale)}</strong>
                    </>
                  )}
                </p>
              ) : null}

              {!day.maxReached && day.nextSlot && (
                <div className="grid grid-2">
                  <button type="button" className="btn btn-primary btn-large" onClick={() => open({ kind: "take" })}>
                    {t.took}
                  </button>
                  <button
                    type="button"
                    className="btn btn-large"
                    onClick={() => open({ kind: "skip" })}
                    disabled={!canSkip}
                    aria-describedby={canSkip ? undefined : "skip-hint"}
                  >
                    {t.didntTake}
                  </button>
                </div>
              )}
              {!day.maxReached && day.nextSlot && !canSkip && (
                <p id="skip-hint" className="small faint">
                  {t.skipHint}
                </p>
              )}

              <ol className="slots" aria-label={t.todaysPlan}>
                {day.slots.map((slot) => (
                  <li key={slot.id}>
                    <span className="slot-time">{formatTime(slot.entry?.at ?? slot.dueAt, locale)}</span>
                    <span>
                      <span
                        className={
                          slot.status === "taken" ? "tag tag-green" : slot.status === "skipped" || slot.status === "due" ? "tag tag-clay" : "tag"
                        }
                      >
                        {STATUS_TEXT[locale][slot.status]}
                      </span>
                      {slot.entry && Math.abs(slot.entry.at - slot.dueAt) >= MINUTE && slot.index > 0 && (
                        <span className="small faint">
                          {" "}
                          · {t.planAt} {formatTime(slot.dueAt, locale)}
                        </span>
                      )}
                    </span>
                    {slot.entry ? (
                      <button type="button" className="btn btn-quiet" onClick={() => open({ kind: "edit", entry: slot.entry! })}>
                        {t.fix}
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
          <p className="small">{t.day34}</p>
        </div>
      )}

      <Modal open={dialog?.kind === "first"} onClose={close} title={t.firstTitle}>
        <TimeField value={time} onChange={setTime} label={t.time} />
        <p className="small muted">{t.firstNote}</p>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => run((prev, at, current) => recordFirstTablet(prev, at, current), t.firstSaved)}
          >
            {t.save}
          </button>
          <button type="button" className="btn" onClick={close}>
            {t.cancel}
          </button>
        </div>
      </Modal>

      <Modal open={dialog?.kind === "take"} onClose={close} title={t.takeTitle}>
        <TimeField value={time} onChange={setTime} label={t.time} />
        {takeCheck && !takeCheck.ok && (
          <p className="error" role="alert">
            {takeCheck.reason === "max-reached" ? t.takeMax : takeCheck.reason === "future" ? t.takeFuture : t.takeOther}
          </p>
        )}
        {takeCheck?.ok &&
          takeCheck.warnings.map((w) => (
            <div className="notice notice-caution" key={w.kind}>
              <p className="small">
                {w.kind === "early"
                  ? t.early(formatTime(w.dueAt, locale))
                  : t.short(w.minutesSinceLast, formatInterval(w.intervalMinutes, locale))}
              </p>
            </div>
          ))}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            disabled={!!takeCheck && !takeCheck.ok}
            onClick={() => run((prev, at, current) => recordSlot(prev, "taken", at, current), t.tabletSaved)}
          >
            {t.save}
          </button>
          <button type="button" className="btn" onClick={close}>
            {t.cancel}
          </button>
        </div>
      </Modal>

      <Modal open={dialog?.kind === "skip"} onClose={close} title={t.skipTitle}>
        <p>
          {t.skipWhat(target ? formatTime(target.dueAt, locale) : null)} {t.skipNext}
        </p>
        <div className="notice notice-info">
          <p className="small">{t.skipNote}</p>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setTime(toTimeInput(Date.now()));
              run((prev, _at, current) => recordSlot(prev, "skipped", current, current), t.skipSaved);
            }}
          >
            {t.mark}
          </button>
          <button type="button" className="btn" onClick={close}>
            {t.cancel}
          </button>
        </div>
      </Modal>

      <Modal open={dialog?.kind === "edit"} onClose={close} title={t.editTitle}>
        {dialog?.kind === "edit" && (
          <>
            <TimeField value={time} onChange={setTime} label={t.time} />
            {dialog.entry.slot > 0 && (
              <div className="field">
                <label htmlFor="edit-status">{t.status}</label>
                <select id="edit-status" value={status} onChange={(e) => setStatus(e.target.value as DoseEntry["status"])}>
                  <option value="taken">{STATUS_TEXT[locale].taken}</option>
                  <option value="skipped">{STATUS_TEXT[locale].skipped}</option>
                </select>
              </div>
            )}
            {dialog.entry.slot === 0 && (
              <p className="small muted">{t.firstEntry}</p>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            <div className="row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  run(
                    (prev, at, current) => updateEntry(prev, day.dayKey, dialog.entry.id, { at, status }, current),
                    t.updated,
                  )
                }
              >
                {t.save}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  update((prev) => deleteEntry(prev, day.dayKey, dialog.entry.id));
                  setNotice(t.deleted);
                  close();
                }}
              >
                {t.del}
              </button>
              <button type="button" className="btn" onClick={close}>
                {t.cancel}
              </button>
            </div>
          </>
        )}
      </Modal>
    </section>
  );
}

function TimeField({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="time" value={value} onChange={(e) => onChange(e.target.value)} required />
    </div>
  );
}
