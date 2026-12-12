"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { LATEST_QUIT_DAY, OFFICIAL_PLAN, OFFICIAL_STAGES, validatePersonalPlan, type PlanStage } from "@/lib/plan";
import {
  disablePush,
  enablePush,
  getSubscription,
  isIos,
  isStandalone,
  pushSupport,
  sendTestPush,
  type PushSupport,
} from "@/lib/push-client";
import { parseAppState, type AppState } from "@/lib/schema";
import { exportState, importErrorText, importState } from "@/lib/storage";
import { addDays, daysBetween, formatLongDate, isDateKey } from "@/lib/time";
import type { Locale } from "@/lib/i18n";
import { useLocale } from "../LocaleProvider";
import { useAppState } from "../useAppState";
import { ReasonsEditor } from "../reasons/ReasonsEditor";
import { useReminderSync } from "../useReminderSync";
import { CalendarExport } from "./CalendarExport";
import { PlanEditor, PlanTable } from "./PlanEditor";
import { CorruptState, Loading } from "./States";

type Update = (next: AppState | ((prev: AppState) => AppState)) => void;

const TEXT = {
  tr: {
    settings: "Ayarlar",
    noRecord: "Henüz kayıt yok",
    noRecordNote: "Panelde planını kurabilir ya da bir yedek dosyasını içe aktarabilirsin.",
    checkDates: "Tarihleri kontrol et.",
    invalidValue: "Değerlerden biri geçersiz. Sayıları ve saatleri kontrol et.",
    saved: "Kaydedildi.",
    profile: "Bilgilerin",
    start: "Tedaviye başlama tarihi",
    firstTime: "Günün ilk tableti için olağan saat",
    quitDate: "Bırakma tarihi",
    quitHint: (day: number, date: string) =>
      `Bilgi: kullanma talimatı en geç ${day}. günü (${date}) öneriyor. Tarihi istediğin gibi seçebilirsin.`,
    quitTime: "Bırakma saati",
    perDay: "Günde ortalama adet",
    pack: "Paketteki adet",
    price: "Paket fiyatı (TL)",
    save: "Kaydet",
    needConfirm: "Kaydetmek için onay kutusunu işaretle.",
    planIssues: "Planda düzeltilmesi gereken yerler var.",
    planTitle: "Tablet planı",
    source: { kt: "Kullanma talimatı", doctor: "Hekim planı", pharmacist: "Eczacı planı" },
    changePlan: "Planı değiştir",
    plan: "Plan",
    choice: { kt: "Kullanma talimatındaki plan", doctor: "Hekimimin verdiği plan", pharmacist: "Eczacımın verdiği plan" },
    confirm: "Bu plan kullanma talimatıyla ya da hekimimin veya eczacımın bana verdiği planla aynı. Nefes'in doz önermediğini biliyorum.",
    savePlan: "Planı kaydet",
    cancel: "Vazgeç",
    enabled: "Hatırlatmalar açıldı. Bir deneme bildirimi göndererek kontrol edebilirsin.",
    denied: "Bildirim izni reddedilmiş. Tarayıcının site ayarlarından Nefes için bildirimlere izin verip tekrar dene.",
    dismissed: "İzin penceresi kapatıldı. Hazır olduğunda tekrar deneyebilirsin.",
    missingKey: "Bildirim sunucusu yapılandırılmamış. Bu, sitenin kurulumundan kaynaklı bir sorun.",
    enableFailed: "Bildirimler açılamadı. Sayfayı yenileyip tekrar dene.",
    disabled: "Hatırlatmalar kapatıldı. Sırada bekleyenler artık gelmeyecek.",
    testSent: "Deneme bildirimi gönderildi. Birkaç saniye içinde gelmezse aşağıdaki maddelere göz at.",
    testFailed: "Deneme bildirimi gönderilemedi. Biraz sonra tekrar dene.",
    noSub: "Bu cihazda etkin bir bildirim aboneliği bulunamadı. Hatırlatmaları kapatıp yeniden aç.",
    reminders: "Hatırlatmalar",
    on: "Açık",
    off: "Kapalı",
    remindersNote:
      "Planlı saat geldiğinde, sayfa kapalı olsa da bildirim gelir. Bildirim metni nötrdür: \"Takip zamanın geldi. Günlük planını kontrol etmek ister misin?\"",
    turnOn: "Hatırlatmaları aç",
    sendTest: "Deneme bildirimi gönder",
    turnOff: "Kapat",
    blocked: "Bu tarayıcıda Nefes için bildirim izni kapalı. Tarayıcının site ayarlarından açabilirsin.",
    troubleTitle: "Bildirim gelmezse",
    trouble: [
      "Telefon sessiz, odak ya da pil tasarrufu modundaysa bildirim gecikebilir veya gösterilmeyebilir.",
      "Hatırlatmalar en fazla 24 saat ilerisi için sıraya alınır. Uygulamayı her gün bir kez açman, sonraki günün sıraya alınmasını sağlar.",
      "Tarayıcı verilerini silersen ya da site iznini kaldırırsan abonelik biter; buradan yeniden açman gerekir.",
      "Bildirim servisi geç teslim ederse, 90 dakikadan eski hatırlatmalar gösterilmez; böylece eski bir bildirim yanıltıcı olmaz.",
      "Bildirimler hatırlatma içindir; tabletin saatini her zaman planından ve kullanma talimatından kontrol et.",
    ],
    backupName: "nefes-yedek",
    downloaded: "Yedek dosyası indirildi.",
    importConfirm: "İçe aktarılan dosya bu tarayıcıdaki kayıtların yerine geçecek. Devam edilsin mi?",
    imported: "Yedek yüklendi. Hatırlatmaları kullanmak istersen yeniden açman gerekir.",
    wipeConfirm: "Bu tarayıcıdaki tüm Nefes verileri ve hatırlatmalar silinecek. Bu işlem geri alınamaz. Devam edilsin mi?",
    wiped: "Tüm veriler silindi.",
    data: "Verilerin",
    dataNote:
      "Kayıtların (zor an günlüğün dahil) yalnızca bu tarayıcıda tutulur. Cihaz değiştirirken yedeği indirip yeni cihazda içe aktarabilirsin.",
    download: "Yedeği indir (JSON)",
    upload: "Yedekten yükle",
    wipe: "Tüm verilerimi sil",
  },
  en: {
    settings: "Settings",
    noRecord: "No records yet",
    noRecordNote: "You can set up your plan on the dashboard, or import a backup file.",
    checkDates: "Check the dates.",
    invalidValue: "One of the values is not valid. Check the numbers and times.",
    saved: "Saved.",
    profile: "Your details",
    start: "Treatment start date",
    firstTime: "Usual time for the day's first tablet",
    quitDate: "Quit date",
    quitHint: (day: number, date: string) =>
      `For your information: the patient leaflet suggests day ${day} at the latest (${date}). You can choose any date you like.`,
    quitTime: "Quit time",
    perDay: "Average per day",
    pack: "Cigarettes per pack",
    price: "Pack price (TRY)",
    save: "Save",
    needConfirm: "Tick the confirmation box to save.",
    planIssues: "The plan has items that need fixing.",
    planTitle: "Tablet plan",
    source: { kt: "Patient leaflet", doctor: "Doctor's plan", pharmacist: "Pharmacist's plan" },
    changePlan: "Change plan",
    plan: "Plan",
    choice: { kt: "The plan in the patient leaflet", doctor: "The plan my doctor gave me", pharmacist: "The plan my pharmacist gave me" },
    confirm:
      "This plan is the same as the patient leaflet or the plan my doctor or pharmacist gave me. I understand that Nefes does not suggest doses.",
    savePlan: "Save plan",
    cancel: "Cancel",
    enabled: "Reminders are on. You can send a test notification to check.",
    denied: "Notification permission was denied. Allow notifications for Nefes in your browser's site settings and try again.",
    dismissed: "The permission prompt was closed. You can try again when you're ready.",
    missingKey: "The notification server is not configured. This is a problem with the site's setup.",
    enableFailed: "Notifications could not be turned on. Reload the page and try again.",
    disabled: "Reminders are off. Queued reminders will no longer arrive.",
    testSent: "Test notification sent. If it doesn't arrive within a few seconds, look at the points below.",
    testFailed: "The test notification could not be sent. Try again in a little while.",
    noSub: "No active notification subscription was found on this device. Turn reminders off and on again.",
    reminders: "Reminders",
    on: "On",
    off: "Off",
    remindersNote:
      "When a planned time comes, you get a notification even if the page is closed. The text is neutral: \"It's time to check in. Would you like to look at today's plan?\"",
    turnOn: "Turn on reminders",
    sendTest: "Send a test notification",
    turnOff: "Turn off",
    blocked: "Notification permission for Nefes is off in this browser. You can turn it on in the browser's site settings.",
    troubleTitle: "If notifications don't arrive",
    trouble: [
      "If the phone is in silent, focus or battery saver mode, notifications may be late or not shown.",
      "Reminders are queued up to 24 hours ahead. Opening the app once a day queues the next day.",
      "If you clear browser data or remove the site permission, the subscription ends and you need to turn it on again here.",
      "If the notification service delivers late, reminders older than 90 minutes are not shown, so an old notification can't mislead you.",
      "Notifications are reminders only; always check your tablet times against your plan and the patient leaflet.",
    ],
    backupName: "nefes-backup",
    downloaded: "Backup file downloaded.",
    importConfirm: "The imported file will replace the records in this browser. Continue?",
    imported: "Backup loaded. If you want reminders, you need to turn them on again.",
    wipeConfirm: "All Nefes data and reminders in this browser will be deleted. This cannot be undone. Continue?",
    wiped: "All data deleted.",
    data: "Your data",
    dataNote:
      "Your records (including your hard-moments log) are kept only in this browser. When you change devices, download a backup and import it on the new device.",
    download: "Download backup (JSON)",
    upload: "Load from backup",
    wipe: "Delete all my data",
  },
} as const;

export function SettingsApp() {
  const { result, update, reset } = useAppState();
  const t = TEXT[useLocale()];
  if (result.status === "loading") return <Loading title={t.settings} />;
  if (result.status === "corrupt")
    return (
      <>
        <CorruptState onReset={reset} />
        <div className="wrap narrow">
          <DataSection state={null} update={update} reset={reset} />
        </div>
      </>
    );
  if (result.status === "empty")
    return (
      <div className="wrap narrow">
        <div className="page-head stack-sm">
          <p className="eyebrow">{t.settings}</p>
          <h1>{t.noRecord}</h1>
          <p className="muted">{t.noRecordNote}</p>
        </div>
        <DataSection state={null} update={update} reset={reset} />
      </div>
    );
  return <Settings state={result.state} update={update} reset={reset} />;
}

function Settings({ state, update, reset }: { state: AppState; update: Update; reset: () => void }) {
  const sync = useReminderSync(state, update);
  const t = TEXT[useLocale()];
  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">{t.settings}</p>
        <h1>{t.settings}</h1>
      </div>
      <div className="stack-lg">
        <ProfileSection state={state} update={update} />
        <PlanSection state={state} update={update} />
        <ReasonsEditor state={state} update={update} />
        <NotificationSection state={state} update={update} syncError={sync.kind === "error" ? sync.message : null} />
        <CalendarExport state={state} />
        <DataSection state={state} update={update} reset={reset} />
      </div>
    </div>
  );
}

function ProfileSection({ state, update }: { state: AppState; update: Update }) {
  const p = state.profile;
  const locale = useLocale();
  const t = TEXT[locale];
  const [form, setForm] = useState({
    startDate: p.startDate,
    firstTabletTime: p.firstTabletTime,
    quitDate: p.quitDate,
    quitTime: p.quitTime,
    cigarettesPerDay: String(p.cigarettesPerDay),
    packSize: String(p.packSize),
    packPrice: String(p.packPrice),
  });
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  function save(event: FormEvent) {
    event.preventDefault();
    if (!isDateKey(form.startDate) || !isDateKey(form.quitDate)) {
      setMessage({ ok: false, text: t.checkDates });
      return;
    }
    const next = parseAppState({
      ...state,
      profile: {
        ...p,
        startDate: form.startDate,
        firstTabletTime: form.firstTabletTime,
        quitDate: form.quitDate,
        quitTime: form.quitTime,
        cigarettesPerDay: Number(form.cigarettesPerDay),
        packSize: Number(form.packSize),
        packPrice: Number(form.packPrice.replace(",", ".")),
      },
    });
    if (!next) {
      setMessage({ ok: false, text: t.invalidValue });
      return;
    }
    update(next);
    setMessage({ ok: true, text: t.saved });
  }

  return (
    <section className="card stack" aria-labelledby="profile-title">
      <h2 id="profile-title" style={{ fontSize: "var(--step-2)" }}>
        {t.profile}
      </h2>
      <form className="stack" onSubmit={save} noValidate>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="s-start">{t.start}</label>
            <input id="s-start" type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-first">{t.firstTime}</label>
            <input id="s-first" type="time" value={form.firstTabletTime} onChange={(e) => set("firstTabletTime", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-quit">{t.quitDate}</label>
            <input id="s-quit" type="date" value={form.quitDate} onChange={(e) => set("quitDate", e.target.value)} />
            {isDateKey(form.startDate) && isDateKey(form.quitDate) && daysBetween(form.startDate, form.quitDate) > LATEST_QUIT_DAY - 1 ? (
              <span className="hint">{t.quitHint(LATEST_QUIT_DAY, formatLongDate(addDays(form.startDate, LATEST_QUIT_DAY - 1), locale))}</span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="s-quit-time">{t.quitTime}</label>
            <input id="s-quit-time" type="time" value={form.quitTime} onChange={(e) => set("quitTime", e.target.value)} />
          </div>
        </div>
        <div className="grid grid-3">
          <div className="field">
            <label htmlFor="s-per-day">{t.perDay}</label>
            <input id="s-per-day" type="number" inputMode="decimal" value={form.cigarettesPerDay} onChange={(e) => set("cigarettesPerDay", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-pack">{t.pack}</label>
            <input id="s-pack" type="number" inputMode="numeric" value={form.packSize} onChange={(e) => set("packSize", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-price">{t.price}</label>
            <input id="s-price" type="text" inputMode="decimal" value={form.packPrice} onChange={(e) => set("packPrice", e.target.value)} />
          </div>
        </div>
        {message && (
          <p className={message.ok ? "small" : "error"} role={message.ok ? "status" : "alert"}>
            {message.text}
          </p>
        )}
        <div>
          <button type="submit" className="btn btn-primary">
            {t.save}
          </button>
        </div>
      </form>
    </section>
  );
}

function PlanSection({ state, update }: { state: AppState; update: Update }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const [editing, setEditing] = useState(false);
  const [choice, setChoice] = useState<"kt" | "doctor" | "pharmacist">(state.profile.planSource);
  const [stages, setStages] = useState<PlanStage[]>(() => state.profile.plan.stages.map((s) => ({ ...s })));
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function save() {
    if (!confirmed) {
      setError(t.needConfirm);
      return;
    }
    if (choice !== "kt" && validatePersonalPlan(stages, locale).length > 0) {
      setError(t.planIssues);
      return;
    }
    update((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        plan: choice === "kt" ? OFFICIAL_PLAN : { kind: "personal", stages },
        planSource: choice,
        planConfirmed: true,
      },
    }));
    setEditing(false);
    setConfirmed(false);
    setError(null);
  }

  return (
    <section className="card stack" aria-labelledby="plan-title">
      <div className="card-head" style={{ marginBottom: 0 }}>
        <h2 id="plan-title" style={{ fontSize: "var(--step-2)" }}>
          {t.planTitle}
        </h2>
        <span className="tag">{t.source[state.profile.planSource]}</span>
      </div>
      {!editing ? (
        <>
          <PlanTable stages={state.profile.plan.stages} />
          <div>
            <button type="button" className="btn" onClick={() => setEditing(true)}>
              {t.changePlan}
            </button>
          </div>
        </>
      ) : (
        <div className="stack">
          <div className="field">
            <label htmlFor="plan-choice">{t.plan}</label>
            <select
              id="plan-choice"
              value={choice}
              onChange={(e) => {
                const value = e.target.value as typeof choice;
                setChoice(value);
                if (value === "kt") setStages(OFFICIAL_STAGES.map((s) => ({ ...s })));
              }}
            >
              <option value="kt">{t.choice.kt}</option>
              <option value="doctor">{t.choice.doctor}</option>
              <option value="pharmacist">{t.choice.pharmacist}</option>
            </select>
          </div>
          {choice === "kt" ? <PlanTable stages={[...OFFICIAL_STAGES]} /> : <PlanEditor stages={stages} onChange={setStages} />}
          <label className="check">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            <span className="small">{t.confirm}</span>
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={save}>
              {t.savePlan}
            </button>
            <button type="button" className="btn" onClick={() => setEditing(false)}>
              {t.cancel}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

const SUPPORT_TEXT: Record<Locale, Record<Exclude<PushSupport, { supported: true }>["reason"], string>> = {
  tr: {
    "ios-needs-install":
      "iPhone ve iPad'de bildirimler yalnızca ana ekrana eklenmiş uygulamada çalışır. Safari'de Paylaş düğmesine dokun, \"Ana Ekrana Ekle\"yi seç, sonra Nefes'i ana ekrandan açıp buraya dön. iOS 16.4 veya üstü gerekir.",
    "no-push": "Bu tarayıcı web bildirimlerini desteklemiyor. Güncel Chrome, Edge, Firefox ya da Safari ile deneyebilirsin.",
    "no-service-worker": "Bu tarayıcı arka planda çalışan bildirimleri desteklemiyor.",
    insecure: "Bildirimler yalnızca güvenli (https) bağlantıda çalışır.",
  },
  en: {
    "ios-needs-install":
      "On iPhone and iPad, notifications only work in the app added to the Home Screen. In Safari, tap the Share button, choose \"Add to Home Screen\", then open Nefes from the Home Screen and come back here. iOS 16.4 or later is required.",
    "no-push": "This browser does not support web notifications. You can try an up-to-date Chrome, Edge, Firefox or Safari.",
    "no-service-worker": "This browser does not support notifications that run in the background.",
    insecure: "Notifications only work over a secure (https) connection.",
  },
};

function NotificationSection({ state, update, syncError }: { state: AppState; update: Update; syncError: string | null }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const [support, setSupport] = useState<PushSupport | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const s = pushSupport();
    // Reads browser capabilities once on mount; these cannot be known during server rendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupport(s);
    setPermission(s.supported ? Notification.permission : "unsupported");
  }, []);

  async function enable() {
    setBusy(true);
    setMessage(null);
    try {
      await enablePush();
      setPermission(Notification.permission);
      update((prev) => ({ ...prev, settings: { ...prev.settings, notifications: true, scheduled: [] } }));
      setMessage({ ok: true, text: t.enabled });
    } catch (e) {
      const reason = e instanceof Error ? e.message : "";
      setPermission(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
      setMessage({
        ok: false,
        text:
          reason === "denied" ? t.denied : reason === "dismissed" ? t.dismissed : reason === "missing-key" ? t.missingKey : t.enableFailed,
      });
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    try {
      await disablePush();
    } catch {
      // The subscription may already be gone; turning the setting off is what matters.
    }
    update((prev) => ({ ...prev, settings: { ...prev.settings, notifications: false, scheduled: [] } }));
    setMessage({ ok: true, text: t.disabled });
    setBusy(false);
  }

  async function test() {
    setBusy(true);
    setMessage(null);
    try {
      const sub = await getSubscription();
      if (!sub) throw new Error();
      const ok = await sendTestPush(sub, locale);
      setMessage(ok ? { ok: true, text: t.testSent } : { ok: false, text: t.testFailed });
    } catch {
      setMessage({ ok: false, text: t.noSub });
    } finally {
      setBusy(false);
    }
  }

  const on = state.settings.notifications && permission === "granted";

  return (
    <section className="card stack" id="bildirimler" aria-labelledby="notif-title">
      <div className="card-head" style={{ marginBottom: 0 }}>
        <h2 id="notif-title" style={{ fontSize: "var(--step-2)" }}>
          {t.reminders}
        </h2>
        <span className={on ? "tag tag-green" : "tag"}>{on ? t.on : t.off}</span>
      </div>
      <p className="small muted">{t.remindersNote}</p>

      {support && !support.supported ? (
        <div className="notice notice-info">
          <p className="small">{SUPPORT_TEXT[locale][support.reason]}</p>
        </div>
      ) : (
        <>
          {isIos() && !isStandalone() && (
            <div className="notice notice-info">
              <p className="small">{SUPPORT_TEXT[locale]["ios-needs-install"]}</p>
            </div>
          )}
          <div className="row">
            {!on ? (
              <button type="button" className="btn btn-primary" onClick={enable} disabled={busy || !support}>
                {t.turnOn}
              </button>
            ) : (
              <>
                <button type="button" className="btn" onClick={test} disabled={busy}>
                  {t.sendTest}
                </button>
                <button type="button" className="btn btn-danger" onClick={disable} disabled={busy}>
                  {t.turnOff}
                </button>
              </>
            )}
          </div>
        </>
      )}
      {permission === "denied" && (
        <p className="small error">{t.blocked}</p>
      )}
      {message && (
        <p className={message.ok ? "small" : "error"} role={message.ok ? "status" : "alert"}>
          {message.text}
        </p>
      )}
      {syncError && (
        <p className="error" role="alert">
          {syncError}
        </p>
      )}
      <details>
        <summary className="small">{t.troubleTitle}</summary>
        <ul className="small muted" style={{ marginTop: "var(--space-2)" }}>
          {t.trouble.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}

function DataSection({ state, update, reset }: { state: AppState | null; update: Update; reset: () => void }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function download() {
    if (!state) return;
    const blob = new Blob([exportState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${t.backupName}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ ok: true, text: t.downloaded });
  }

  async function load(file: File) {
    try {
      const imported = importState(await file.text());
      if (state && !window.confirm(t.importConfirm)) return;
      update({ ...imported, settings: { ...imported.settings, notifications: false, scheduled: [] } });
      setMessage({ ok: true, text: t.imported });
    } catch (e) {
      setMessage({ ok: false, text: importErrorText(e, locale) });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function wipe() {
    if (!window.confirm(t.wipeConfirm)) return;
    try {
      await disablePush();
    } catch {
      // Nothing to cancel.
    }
    reset();
    setMessage({ ok: true, text: t.wiped });
  }

  return (
    <section className="card stack" id="veri" aria-labelledby="data-title">
      <h2 id="data-title" style={{ fontSize: "var(--step-2)" }}>
        {t.data}
      </h2>
      <p className="small muted">{t.dataNote}</p>
      <div className="row">
        <button type="button" className="btn" onClick={download} disabled={!state}>
          {t.download}
        </button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
          {t.upload}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void load(file);
          }}
        />
      </div>
      <hr className="rule" style={{ margin: "var(--space-2) 0" }} />
      <div>
        <button type="button" className="btn btn-danger" onClick={wipe}>
          {t.wipe}
        </button>
      </div>
      {message && (
        <p className={message.ok ? "small" : "error"} role={message.ok ? "status" : "alert"}>
          {message.text}
        </p>
      )}
    </section>
  );
}
