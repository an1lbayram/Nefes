"use client";

import Link from "next/link";
import { useId, useMemo, useState, type FormEvent } from "react";
import { formatHourWindow, TRIGGER_LABEL } from "@/lib/cravings";
import { href, type Locale } from "@/lib/i18n";
import { addNote, removeNote } from "@/lib/reasons";
import { MAX_NOTE_LENGTH, type AppState } from "@/lib/schema";
import { formatDate, formatLongDate, formatTime } from "@/lib/time";
import { visitSummary } from "@/lib/visit-summary";
import { useLocale } from "../LocaleProvider";
import { useAppState } from "../useAppState";
import { useNow } from "../useNow";
import { PlanTable } from "./PlanEditor";
import { CorruptState, Loading } from "./States";

type Update = (next: AppState | ((prev: AppState) => AppState)) => void;

const TEXT = {
  tr: {
    eyebrow: "Hekim ya da eczacı görüşmesi",
    heading: "Görüşme özeti",
    lede: "Tablet kayıtların, zor anların ve notların tek sayfada. Görüşmede göstermek ya da yazdırmak için.",
    print: "Yazdır ya da PDF olarak kaydet",
    disclaimer:
      "Bu özet, Nefes'e senin girdiğin kayıtlardan oluşur. Nefes bir sağlık hizmeti değildir; teşhis koymaz, doz önermez. Planınla ilgili her kararı hekimin ya da eczacın verir.",
    noRecord: "Henüz kayıt yok",
    noRecordNote: "Özet, paneldeki kısa kurulumdan sonra oluşur.",
    toPanel: "Panele git",
    treatment: "Tedavi",
    period: "Kapsadığı dönem",
    start: "Başlangıç tarihi",
    today: "Bugün",
    dayOf: (n: number) => (n < 1 ? "Tedavi henüz başlamadı" : n > 25 ? "25 günlük tedavi bitti" : `Tedavinin ${n}. günü`),
    quit: "Bırakma tarihi",
    plan: "Plan",
    planSource: { kt: "Kullanma talimatındaki plan", doctor: "Hekimin verdiği plan", pharmacist: "Eczacının verdiği plan" },
    tablets: "Tablet kayıtları",
    tabletTotals: (taken: number, skipped: number, days: number) =>
      `${days} günde ${taken} tablet alındı olarak, ${skipped} tablet atlandı olarak işaretlendi.`,
    caption: "Günlere göre tablet kayıtları",
    cols: ["Tarih", "Tedavi günü", "Alınan", "Atlanan", "Alınma saatleri"],
    dayN: (n: number) => `${n}. gün`,
    ofMax: (taken: number, max: number | null) => (max ? `${taken} / ${max}` : String(taken)),
    noTablets: "Bu dönemde tablet kaydı yok.",
    cravings: "Zor anlar (sigara isteği)",
    cravingsNone: "Zor an kaydı yok.",
    cravingTotal: "Toplam kayıt",
    lastWeek: "Son 7 gün",
    avgIntensity: "Ortalama şiddet",
    intensityOf: (v: number) => `${v.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} / 5`,
    hardest: "En sık saatler",
    topTriggers: "En sık tetikleyiciler",
    notes: "Notlarım",
    notesLead: "Yan etki, soru ya da görüşmede söylemek istediğin başka bir şey. Notlar yalnızca bu cihazda kalır.",
    notesNone: "Henüz not yok.",
    noteLabel: "Yeni not",
    notePlaceholder: "Örneğin: 3. günden beri uykuya dalmakta zorlanıyorum.",
    addNote: "Notu ekle",
    removeNote: (date: string) => `${date} tarihli notu sil`,
    noteErrors: { empty: "Önce bir not yaz.", "too-long": `En fazla ${MAX_NOTE_LENGTH} karakter yazabilirsin.` },
    noteAdded: "Not eklendi.",
    printed: (date: string) => `Nefes ile ${date} tarihinde oluşturuldu.`,
    backToProgress: "İlerleme sayfasına dön",
  },
  en: {
    eyebrow: "Doctor or pharmacist appointment",
    heading: "Summary for your appointment",
    lede: "Your tablet records, hard moments and notes on one page, to show at the appointment or print.",
    print: "Print or save as PDF",
    disclaimer:
      "This summary is made from the records you entered in Nefes. Nefes is not a health service; it makes no diagnosis and suggests no dose. Every decision about your plan is your doctor's or pharmacist's.",
    noRecord: "No records yet",
    noRecordNote: "The summary appears after the short setup on the dashboard.",
    toPanel: "Go to the dashboard",
    treatment: "Treatment",
    period: "Period covered",
    start: "Start date",
    today: "Today",
    dayOf: (n: number) => (n < 1 ? "Treatment hasn't started yet" : n > 25 ? "The 25-day treatment has ended" : `Day ${n} of treatment`),
    quit: "Quit date",
    plan: "Plan",
    planSource: { kt: "Plan from the patient leaflet", doctor: "Plan from my doctor", pharmacist: "Plan from my pharmacist" },
    tablets: "Tablet records",
    tabletTotals: (taken: number, skipped: number, days: number) =>
      `${taken} ${taken === 1 ? "tablet" : "tablets"} marked taken and ${skipped} marked skipped, over ${days} ${days === 1 ? "day" : "days"}.`,
    caption: "Tablet records by day",
    cols: ["Date", "Treatment day", "Taken", "Skipped", "Times taken"],
    dayN: (n: number) => `Day ${n}`,
    ofMax: (taken: number, max: number | null) => (max ? `${taken} / ${max}` : String(taken)),
    noTablets: "No tablet records in this period.",
    cravings: "Hard moments (urges to smoke)",
    cravingsNone: "No hard moments logged.",
    cravingTotal: "Entries in total",
    lastWeek: "Last 7 days",
    avgIntensity: "Average strength",
    intensityOf: (v: number) => `${v.toLocaleString("en-GB", { maximumFractionDigits: 1 })} / 5`,
    hardest: "Most common hours",
    topTriggers: "Most common triggers",
    notes: "My notes",
    notesLead: "A side effect, a question or anything else you want to bring up. Notes stay on this device only.",
    notesNone: "No notes yet.",
    noteLabel: "New note",
    notePlaceholder: "For example: I've had trouble falling asleep since day 3.",
    addNote: "Add note",
    removeNote: (date: string) => `Delete the note from ${date}`,
    noteErrors: { empty: "Write a note first.", "too-long": `You can write up to ${MAX_NOTE_LENGTH} characters.` },
    noteAdded: "Note added.",
    printed: (date: string) => `Made with Nefes on ${date}.`,
    backToProgress: "Back to Progress",
  },
} as const;

export function VisitSummaryApp() {
  const locale = useLocale();
  const t = TEXT[locale];
  const { result, update, reset } = useAppState();
  if (result.status === "loading") return <Loading title={t.heading} />;
  if (result.status === "corrupt") return <CorruptState onReset={reset} />;
  if (result.status === "empty")
    return (
      <div className="wrap narrow">
        <div className="page-head stack-sm">
          <p className="eyebrow">{t.heading}</p>
          <h1>{t.noRecord}</h1>
          <p className="muted">{t.noRecordNote}</p>
          <p>
            <Link className="btn btn-primary" href={href("panel", locale)}>
              {t.toPanel}
            </Link>
          </p>
        </div>
      </div>
    );
  return <Summary state={result.state} update={update} locale={locale} />;
}

function Summary({ state, update, locale }: { state: AppState; update: Update; locale: Locale }) {
  const t = TEXT[locale];
  const now = useNow(60_000);
  const summary = useMemo(() => visitSummary(state, now), [state, now]);
  const { cravings } = summary;
  const days = [...summary.days].reverse();

  return (
    <div className="wrap narrow summary-page">
      <div className="page-head stack-sm">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.heading}</h1>
        <p className="lede">{t.lede}</p>
        <div className="row no-print">
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            {t.print}
          </button>
          <Link className="btn" href={href("progress", locale)}>
            {t.backToProgress}
          </Link>
        </div>
      </div>

      <div className="stack">
        <div className="notice notice-info">
          <p className="small">{t.disclaimer}</p>
        </div>

        <section className="card stack" aria-labelledby="sum-treatment">
          <h2 id="sum-treatment" style={{ fontSize: "var(--step-2)" }}>
            {t.treatment}
          </h2>
          <dl className="summary-facts">
            <div>
              <dt>{t.period}</dt>
              <dd>
                {summary.from === summary.to
                  ? formatLongDate(summary.to, locale)
                  : `${formatDate(summary.from, locale)} – ${formatLongDate(summary.to, locale)}`}
              </dd>
            </div>
            <div>
              <dt>{t.start}</dt>
              <dd>{formatLongDate(state.profile.startDate, locale)}</dd>
            </div>
            <div>
              <dt>{t.today}</dt>
              <dd>{t.dayOf(summary.treatmentDay)}</dd>
            </div>
            <div>
              <dt>{t.quit}</dt>
              <dd>
                {formatLongDate(summary.quitAt, locale)}, {formatTime(summary.quitAt, locale)}
              </dd>
            </div>
            <div>
              <dt>{t.plan}</dt>
              <dd>{t.planSource[summary.planSource]}</dd>
            </div>
          </dl>
          <PlanTable stages={summary.stages} />
        </section>

        <section className="card stack" aria-labelledby="sum-tablets">
          <h2 id="sum-tablets" style={{ fontSize: "var(--step-2)" }}>
            {t.tablets}
          </h2>
          {summary.taken + summary.skipped === 0 ? (
            <p className="muted">{t.noTablets}</p>
          ) : (
            <>
              <p>{t.tabletTotals(summary.taken, summary.skipped, summary.daysWithTablets)}</p>
              <div className="table-wrap" tabIndex={0} role="region" aria-label={t.caption}>
                <table>
                  <caption className="visually-hidden">{t.caption}</caption>
                  <thead>
                    <tr>
                      {t.cols.map((c, i) => (
                        <th key={c} className={i === 2 || i === 3 ? "num" : undefined}>
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {days.map((d) => (
                      <tr key={d.dayKey}>
                        <td>{formatDate(d.dayKey, locale)}</td>
                        <td>{d.treatmentDay >= 1 && d.treatmentDay <= 25 ? t.dayN(d.treatmentDay) : "–"}</td>
                        <td className="num">{t.ofMax(d.taken, d.max)}</td>
                        <td className="num">{d.skipped}</td>
                        <td>{d.takenAt.length ? d.takenAt.map((a) => formatTime(a, locale)).join(", ") : "–"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        <section className="card stack" aria-labelledby="sum-cravings">
          <h2 id="sum-cravings" style={{ fontSize: "var(--step-2)" }}>
            {t.cravings}
          </h2>
          {cravings.total === 0 ? (
            <p className="muted">{t.cravingsNone}</p>
          ) : (
            <dl className="summary-facts">
              <div>
                <dt>{t.cravingTotal}</dt>
                <dd>{cravings.total}</dd>
              </div>
              <div>
                <dt>{t.lastWeek}</dt>
                <dd>{cravings.lastWeek}</dd>
              </div>
              {cravings.averageIntensity !== null && (
                <div>
                  <dt>{t.avgIntensity}</dt>
                  <dd>{t.intensityOf(cravings.averageIntensity)}</dd>
                </div>
              )}
              {cravings.hardestWindow && (
                <div>
                  <dt>{t.hardest}</dt>
                  <dd>{formatHourWindow(cravings.hardestWindow.startHour)}</dd>
                </div>
              )}
              <div>
                <dt>{t.topTriggers}</dt>
                <dd>
                  {cravings.triggers
                    .slice(0, 3)
                    .map((x) => `${TRIGGER_LABEL[x.trigger][locale]} (${x.count})`)
                    .join(", ")}
                </dd>
              </div>
            </dl>
          )}
        </section>

        <NotesSection state={state} update={update} locale={locale} />

        <p className="small faint summary-printed">{t.printed(formatLongDate(now, locale))}</p>
      </div>
    </div>
  );
}

function NotesSection({ state, update, locale }: { state: AppState; update: Update; locale: Locale }) {
  const t = TEXT[locale];
  const [text, setText] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const inputId = useId();
  const notes = [...state.notes].sort((a, b) => a.at - b.at);

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = addNote(state, text, Date.now());
    if (!result.ok) {
      setMessage({ ok: false, text: t.noteErrors[result.reason] });
      return;
    }
    update(result.state);
    setText("");
    setMessage({ ok: true, text: t.noteAdded });
  }

  return (
    <section className="card stack" id="notlar" aria-labelledby="sum-notes">
      <h2 id="sum-notes" style={{ fontSize: "var(--step-2)" }}>
        {t.notes}
      </h2>
      <p className="small muted no-print">{t.notesLead}</p>
      {notes.length === 0 ? (
        <p className="muted">{t.notesNone}</p>
      ) : (
        <ul className="note-list">
          {notes.map((note) => {
            const date = `${formatDate(note.at, locale)} ${formatTime(note.at, locale)}`;
            return (
              <li key={note.id}>
                <span className="note-text">
                  <span className="small faint">{date}</span>
                  <br />
                  {note.text}
                </span>
                <button type="button" className="btn btn-icon btn-danger no-print" aria-label={t.removeNote(date)} onClick={() => update((s) => removeNote(s, note.id))}>
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form className="stack-sm no-print" onSubmit={submit}>
        <label htmlFor={inputId}>{t.noteLabel}</label>
        <textarea
          id={inputId}
          className="note-input"
          value={text}
          maxLength={MAX_NOTE_LENGTH}
          placeholder={t.notePlaceholder}
          onChange={(e) => setText(e.target.value)}
        />
        <div>
          <button type="submit" className="btn btn-primary">
            {t.addNote}
          </button>
        </div>
      </form>
      {message && (
        <p className={`${message.ok ? "small" : "error"} no-print`} role={message.ok ? "status" : "alert"}>
          {message.text}
        </p>
      )}
    </section>
  );
}
