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
import { exportState, importState } from "@/lib/storage";
import { addDays, daysBetween, formatLongDate, isDateKey } from "@/lib/time";
import { useAppState } from "../useAppState";
import { useReminderSync } from "../useReminderSync";
import { PlanEditor, PlanTable } from "./PlanEditor";
import { CorruptState, Loading } from "./States";

type Update = (next: AppState | ((prev: AppState) => AppState)) => void;

export function SettingsApp() {
  const { result, update, reset } = useAppState();
  if (result.status === "loading") return <Loading title="Ayarlar" />;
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
          <p className="eyebrow">Ayarlar</p>
          <h1>Henüz kayıt yok</h1>
          <p className="muted">Panelde planını kurabilir ya da bir yedek dosyasını içe aktarabilirsin.</p>
        </div>
        <DataSection state={null} update={update} reset={reset} />
      </div>
    );
  return <Settings state={result.state} update={update} reset={reset} />;
}

function Settings({ state, update, reset }: { state: AppState; update: Update; reset: () => void }) {
  const sync = useReminderSync(state, update);
  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">Ayarlar</p>
        <h1>Ayarlar</h1>
      </div>
      <div className="stack-lg">
        <ProfileSection state={state} update={update} />
        <PlanSection state={state} update={update} />
        <NotificationSection state={state} update={update} syncError={sync.kind === "error" ? sync.message : null} />
        <DataSection state={state} update={update} reset={reset} />
      </div>
    </div>
  );
}

function ProfileSection({ state, update }: { state: AppState; update: Update }) {
  const p = state.profile;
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
      setMessage({ ok: false, text: "Tarihleri kontrol et." });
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
      setMessage({ ok: false, text: "Değerlerden biri geçersiz. Sayıları ve saatleri kontrol et." });
      return;
    }
    update(next);
    setMessage({ ok: true, text: "Kaydedildi." });
  }

  return (
    <section className="card stack" aria-labelledby="profile-title">
      <h2 id="profile-title" style={{ fontSize: "var(--step-2)" }}>
        Bilgilerin
      </h2>
      <form className="stack" onSubmit={save} noValidate>
        <div className="grid grid-2">
          <div className="field">
            <label htmlFor="s-start">Tedaviye başlama tarihi</label>
            <input id="s-start" type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-first">Günün ilk tableti için olağan saat</label>
            <input id="s-first" type="time" value={form.firstTabletTime} onChange={(e) => set("firstTabletTime", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-quit">Bırakma tarihi</label>
            <input id="s-quit" type="date" value={form.quitDate} onChange={(e) => set("quitDate", e.target.value)} />
            {isDateKey(form.startDate) && isDateKey(form.quitDate) && daysBetween(form.startDate, form.quitDate) > LATEST_QUIT_DAY - 1 ? (
              <span className="hint">
                Bilgi: kullanma talimatı en geç {LATEST_QUIT_DAY}. günü ({formatLongDate(addDays(form.startDate, LATEST_QUIT_DAY - 1))})
                öneriyor. Tarihi istediğin gibi seçebilirsin.
              </span>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="s-quit-time">Bırakma saati</label>
            <input id="s-quit-time" type="time" value={form.quitTime} onChange={(e) => set("quitTime", e.target.value)} />
          </div>
        </div>
        <div className="grid grid-3">
          <div className="field">
            <label htmlFor="s-per-day">Günde ortalama adet</label>
            <input id="s-per-day" type="number" inputMode="decimal" value={form.cigarettesPerDay} onChange={(e) => set("cigarettesPerDay", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-pack">Paketteki adet</label>
            <input id="s-pack" type="number" inputMode="numeric" value={form.packSize} onChange={(e) => set("packSize", e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="s-price">Paket fiyatı (TL)</label>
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
            Kaydet
          </button>
        </div>
      </form>
    </section>
  );
}

function PlanSection({ state, update }: { state: AppState; update: Update }) {
  const [editing, setEditing] = useState(false);
  const [choice, setChoice] = useState<"kt" | "doctor" | "pharmacist">(state.profile.planSource);
  const [stages, setStages] = useState<PlanStage[]>(() => state.profile.plan.stages.map((s) => ({ ...s })));
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function save() {
    if (!confirmed) {
      setError("Kaydetmek için onay kutusunu işaretle.");
      return;
    }
    if (choice !== "kt" && validatePersonalPlan(stages).length > 0) {
      setError("Planda düzeltilmesi gereken yerler var.");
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
          Tablet planı
        </h2>
        <span className="tag">
          {state.profile.planSource === "kt" ? "Kullanma talimatı" : state.profile.planSource === "doctor" ? "Hekim planı" : "Eczacı planı"}
        </span>
      </div>
      {!editing ? (
        <>
          <PlanTable stages={state.profile.plan.stages} />
          <div>
            <button type="button" className="btn" onClick={() => setEditing(true)}>
              Planı değiştir
            </button>
          </div>
        </>
      ) : (
        <div className="stack">
          <div className="field">
            <label htmlFor="plan-choice">Plan</label>
            <select
              id="plan-choice"
              value={choice}
              onChange={(e) => {
                const value = e.target.value as typeof choice;
                setChoice(value);
                if (value === "kt") setStages(OFFICIAL_STAGES.map((s) => ({ ...s })));
              }}
            >
              <option value="kt">Kullanma talimatındaki plan</option>
              <option value="doctor">Hekimimin verdiği plan</option>
              <option value="pharmacist">Eczacımın verdiği plan</option>
            </select>
          </div>
          {choice === "kt" ? <PlanTable stages={[...OFFICIAL_STAGES]} /> : <PlanEditor stages={stages} onChange={setStages} />}
          <label className="check">
            <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
            <span className="small">
              Bu plan kullanma talimatıyla ya da hekimimin veya eczacımın bana verdiği planla aynı. Nefes&apos;in doz önermediğini biliyorum.
            </span>
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={save}>
              Planı kaydet
            </button>
            <button type="button" className="btn" onClick={() => setEditing(false)}>
              Vazgeç
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

const SUPPORT_TEXT: Record<Exclude<PushSupport, { supported: true }>["reason"], string> = {
  "ios-needs-install":
    "iPhone ve iPad'de bildirimler yalnızca ana ekrana eklenmiş uygulamada çalışır. Safari'de Paylaş düğmesine dokun, \"Ana Ekrana Ekle\"yi seç, sonra Nefes'i ana ekrandan açıp buraya dön. iOS 16.4 veya üstü gerekir.",
  "no-push": "Bu tarayıcı web bildirimlerini desteklemiyor. Güncel Chrome, Edge, Firefox ya da Safari ile deneyebilirsin.",
  "no-service-worker": "Bu tarayıcı arka planda çalışan bildirimleri desteklemiyor.",
  insecure: "Bildirimler yalnızca güvenli (https) bağlantıda çalışır.",
};

function NotificationSection({ state, update, syncError }: { state: AppState; update: Update; syncError: string | null }) {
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
      setMessage({ ok: true, text: "Hatırlatmalar açıldı. Bir deneme bildirimi göndererek kontrol edebilirsin." });
    } catch (e) {
      const reason = e instanceof Error ? e.message : "";
      setPermission(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
      setMessage({
        ok: false,
        text:
          reason === "denied"
            ? "Bildirim izni reddedilmiş. Tarayıcının site ayarlarından Nefes için bildirimlere izin verip tekrar dene."
            : reason === "dismissed"
              ? "İzin penceresi kapatıldı. Hazır olduğunda tekrar deneyebilirsin."
              : reason === "missing-key"
                ? "Bildirim sunucusu yapılandırılmamış. Bu, sitenin kurulumundan kaynaklı bir sorun."
                : "Bildirimler açılamadı. Sayfayı yenileyip tekrar dene.",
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
    setMessage({ ok: true, text: "Hatırlatmalar kapatıldı. Sırada bekleyenler artık gelmeyecek." });
    setBusy(false);
  }

  async function test() {
    setBusy(true);
    setMessage(null);
    try {
      const sub = await getSubscription();
      if (!sub) throw new Error();
      const ok = await sendTestPush(sub);
      setMessage(
        ok
          ? { ok: true, text: "Deneme bildirimi gönderildi. Birkaç saniye içinde gelmezse aşağıdaki maddelere göz at." }
          : { ok: false, text: "Deneme bildirimi gönderilemedi. Biraz sonra tekrar dene." },
      );
    } catch {
      setMessage({ ok: false, text: "Bu cihazda etkin bir bildirim aboneliği bulunamadı. Hatırlatmaları kapatıp yeniden aç." });
    } finally {
      setBusy(false);
    }
  }

  const on = state.settings.notifications && permission === "granted";

  return (
    <section className="card stack" id="bildirimler" aria-labelledby="notif-title">
      <div className="card-head" style={{ marginBottom: 0 }}>
        <h2 id="notif-title" style={{ fontSize: "var(--step-2)" }}>
          Hatırlatmalar
        </h2>
        <span className={on ? "tag tag-green" : "tag"}>{on ? "Açık" : "Kapalı"}</span>
      </div>
      <p className="small muted">
        Planlı saat geldiğinde, sayfa kapalı olsa da bildirim gelir. Bildirim metni nötrdür: &quot;Takip zamanın geldi. Günlük planını
        kontrol etmek ister misin?&quot;
      </p>

      {support && !support.supported ? (
        <div className="notice notice-info">
          <p className="small">{SUPPORT_TEXT[support.reason]}</p>
        </div>
      ) : (
        <>
          {isIos() && !isStandalone() && (
            <div className="notice notice-info">
              <p className="small">{SUPPORT_TEXT["ios-needs-install"]}</p>
            </div>
          )}
          <div className="row">
            {!on ? (
              <button type="button" className="btn btn-primary" onClick={enable} disabled={busy || !support}>
                Hatırlatmaları aç
              </button>
            ) : (
              <>
                <button type="button" className="btn" onClick={test} disabled={busy}>
                  Deneme bildirimi gönder
                </button>
                <button type="button" className="btn btn-danger" onClick={disable} disabled={busy}>
                  Kapat
                </button>
              </>
            )}
          </div>
        </>
      )}
      {permission === "denied" && (
        <p className="small error">Bu tarayıcıda Nefes için bildirim izni kapalı. Tarayıcının site ayarlarından açabilirsin.</p>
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
        <summary className="small">Bildirim gelmezse</summary>
        <ul className="small muted" style={{ marginTop: "var(--space-2)" }}>
          <li>Telefon sessiz, odak ya da pil tasarrufu modundaysa bildirim gecikebilir veya gösterilmeyebilir.</li>
          <li>Hatırlatmalar en fazla 24 saat ilerisi için sıraya alınır. Uygulamayı her gün bir kez açman, sonraki günün sıraya alınmasını sağlar.</li>
          <li>Tarayıcı verilerini silersen ya da site iznini kaldırırsan abonelik biter; buradan yeniden açman gerekir.</li>
          <li>Bildirim servisi geç teslim ederse, 90 dakikadan eski hatırlatmalar gösterilmez; böylece eski bir bildirim yanıltıcı olmaz.</li>
          <li>Bildirimler hatırlatma içindir; tabletin saatini her zaman planından ve kullanma talimatından kontrol et.</li>
        </ul>
      </details>
    </section>
  );
}

function DataSection({ state, update, reset }: { state: AppState | null; update: Update; reset: () => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function download() {
    if (!state) return;
    const blob = new Blob([exportState(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nefes-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage({ ok: true, text: "Yedek dosyası indirildi." });
  }

  async function load(file: File) {
    try {
      const imported = importState(await file.text());
      if (state && !window.confirm("İçe aktarılan dosya bu tarayıcıdaki kayıtların yerine geçecek. Devam edilsin mi?")) return;
      update({ ...imported, settings: { ...imported.settings, notifications: false, scheduled: [] } });
      setMessage({ ok: true, text: "Yedek yüklendi. Hatırlatmaları kullanmak istersen yeniden açman gerekir." });
    } catch (e) {
      setMessage({ ok: false, text: e instanceof Error ? e.message : "Dosya yüklenemedi." });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function wipe() {
    if (!window.confirm("Bu tarayıcıdaki tüm Nefes verileri ve hatırlatmalar silinecek. Bu işlem geri alınamaz. Devam edilsin mi?")) return;
    try {
      await disablePush();
    } catch {
      // Nothing to cancel.
    }
    reset();
    setMessage({ ok: true, text: "Tüm veriler silindi." });
  }

  return (
    <section className="card stack" id="veri" aria-labelledby="data-title">
      <h2 id="data-title" style={{ fontSize: "var(--step-2)" }}>
        Verilerin
      </h2>
      <p className="small muted">
        Kayıtların yalnızca bu tarayıcıda tutulur. Cihaz değiştirirken yedeği indirip yeni cihazda içe aktarabilirsin.
      </p>
      <div className="row">
        <button type="button" className="btn" onClick={download} disabled={!state}>
          Yedeği indir (JSON)
        </button>
        <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
          Yedekten yükle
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
          Tüm verilerimi sil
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
