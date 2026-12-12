"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { LATEST_QUIT_DAY, OFFICIAL_PLAN, OFFICIAL_STAGES, validatePersonalPlan, type PlanStage } from "@/lib/plan";
import { defaultSettings, parseAppState, SCHEMA_VERSION, type AppState } from "@/lib/schema";
import { addDays, daysBetween, formatLongDate, isDateKey, toDateKey } from "@/lib/time";
import { href, type Locale } from "@/lib/i18n";
import { useLocale } from "../LocaleProvider";
import { PlanEditor, PlanTable } from "./PlanEditor";

type PlanChoice = "kt" | "doctor" | "pharmacist";

interface Form {
  startDate: string;
  firstTabletTime: string;
  cigarettesPerDay: string;
  packSize: string;
  packPrice: string;
  quitDate: string;
  quitTime: string;
  planChoice: PlanChoice;
  confirmed: boolean;
}

type Errors = Partial<Record<keyof Form | "plan", string>>;

const ERRORS = {
  tr: {
    date: "Geçerli bir tarih gir.",
    time: "Saat gir.",
    perDay: "1 ile 200 arasında bir sayı gir.",
    packSize: "1 ile 100 arasında bir tam sayı gir.",
    price: "Paket fiyatını TL olarak gir (örneğin 105).",
    tooEarly: "Bu tarih tedavi başlangıcından çok önce görünüyor.",
    plan: "Planda düzeltilmesi gereken yerler var.",
    confirm: "Devam etmek için bu kutuyu işaretlemelisin.",
    notSaved: "Bilgiler kaydedilemedi. Değerleri kontrol edip tekrar dene.",
  },
  en: {
    date: "Enter a valid date.",
    time: "Enter a time.",
    perDay: "Enter a number from 1 to 200.",
    packSize: "Enter a whole number from 1 to 100.",
    price: "Enter the pack price in Turkish lira (for example 105).",
    tooEarly: "This date looks much earlier than the treatment start.",
    plan: "The plan has items that need fixing.",
    confirm: "Tick this box to continue.",
    notSaved: "Your details could not be saved. Check the values and try again.",
  },
} as const;

export function validateOnboarding(form: Form, stages: PlanStage[], locale: Locale = "tr"): Errors {
  const m = ERRORS[locale];
  const errors: Errors = {};
  if (!isDateKey(form.startDate)) errors.startDate = m.date;
  if (!/^\d{2}:\d{2}$/.test(form.firstTabletTime)) errors.firstTabletTime = m.time;
  const perDay = Number(form.cigarettesPerDay);
  if (!form.cigarettesPerDay || !Number.isFinite(perDay) || perDay < 1 || perDay > 200) errors.cigarettesPerDay = m.perDay;
  const packSize = Number(form.packSize);
  if (!Number.isInteger(packSize) || packSize < 1 || packSize > 100) errors.packSize = m.packSize;
  const price = Number(form.packPrice.replace(",", "."));
  if (form.packPrice === "" || !Number.isFinite(price) || price < 0 || price > 100000) errors.packPrice = m.price;
  if (!isDateKey(form.quitDate)) errors.quitDate = m.date;
  else if (isDateKey(form.startDate)) {
    const offset = daysBetween(form.startDate, form.quitDate);
    if (offset < -365) errors.quitDate = m.tooEarly;
  }
  if (!/^\d{2}:\d{2}$/.test(form.quitTime)) errors.quitTime = m.time;
  if (form.planChoice !== "kt" && validatePersonalPlan(stages, locale).length > 0) errors.plan = m.plan;
  if (!form.confirmed) errors.confirmed = m.confirm;
  return errors;
}

const TEXT = {
  tr: {
    eyebrow: "Başlarken",
    title: "Planını birlikte kuralım",
    lede: "Birkaç bilgi yeter. Adın, telefonun ya da e-postan sorulmaz.",
    treatment: "Tedavi",
    start: "Tedaviye başlama tarihi",
    firstTime: "Günün ilk tableti için olağan saat",
    firstHint: "Sabah hatırlatması bu saatte gelir. Gün içindeki plan, ilk tableti gerçekten aldığın saatten kurulur.",
    whichPlan: "Hangi planı kullanacaksın?",
    kt: "Kullanma talimatındaki plan",
    ktNote: "Nikitabs kullanma talimatının (22.12.2022) üst sınırları.",
    doctor: "Hekimimin verdiği plan",
    pharmacist: "Eczacımın verdiği plan",
    personalNote: "Talimattaki sınırları aşmayan kişisel bir plan.",
    quitMoment: "Bırakma anı",
    quitIntro: (day: number) =>
      `Kullanma talimatına göre sigara tedavinin başından itibaren azaltılır ve en geç ${day}. günde tamamen bırakılır. Sayaç bu andan başlar.`,
    quitDate: "Bırakma tarihi",
    quitHint: (day: number, date: string) =>
      `Bilgi: kullanma talimatı en geç ${day}. günü (${date}) öneriyor. Tarihi istediğin gibi seçebilirsin.`,
    time: "Saat",
    money: "Tutar hesabı için",
    moneyNote: "Yalnızca biriken tutarı tahmin etmek için kullanılır.",
    perDay: "Günde ortalama adet",
    pack: "Paketteki adet",
    price: "Paket fiyatı (TL)",
    data: "Verilerin",
    dataPoints: [
      "Girdiğin bilgiler ve tablet kayıtların yalnızca bu tarayıcıda saklanır; sunucuya gönderilmez.",
      "Bildirimleri açarsan, yalnızca hatırlatma saatleri ve tarayıcının bildirim adresi şifrelenmiş olarak kısa süreliğine kuyruğa alınır.",
      "İstediğin an Ayarlar'dan verilerini dışa aktarabilir ya da tamamen silebilirsin.",
    ],
    privacy: "Gizlilik ve KVKK ayrıntıları",
    confirm:
      "Nikitabs kullanma talimatını okudum. Nefes'in tıbbi tavsiye vermediğini, dozla ilgili her soruyu hekimime ya da eczacıma soracağımı biliyorum.",
    submit: "Planı kaydet ve başla",
  },
  en: {
    eyebrow: "Getting started",
    title: "Let's set up your plan together",
    lede: "A few details are enough. You won't be asked for your name, phone number or email.",
    treatment: "Treatment",
    start: "Treatment start date",
    firstTime: "Usual time for the day's first tablet",
    firstHint: "The morning reminder comes at this time. The rest of the day is planned from when you actually take the first tablet.",
    whichPlan: "Which plan will you use?",
    kt: "The plan in the patient leaflet",
    ktNote: "The upper limits in the Nikitabs patient leaflet (22.12.2022).",
    doctor: "The plan my doctor gave me",
    pharmacist: "The plan my pharmacist gave me",
    personalNote: "A personal plan that stays within the leaflet's limits.",
    quitMoment: "Quit moment",
    quitIntro: (day: number) =>
      `According to the patient leaflet, smoking is reduced from the start of treatment and stopped completely by day ${day} at the latest. The counter starts from this moment.`,
    quitDate: "Quit date",
    quitHint: (day: number, date: string) =>
      `For your information: the patient leaflet suggests day ${day} at the latest (${date}). You can choose any date you like.`,
    time: "Time",
    money: "For the money estimate",
    moneyNote: "Used only to estimate the money you keep.",
    perDay: "Average per day",
    pack: "Cigarettes per pack",
    price: "Pack price (TRY)",
    data: "Your data",
    dataPoints: [
      "The details you enter and your tablet records are stored only in this browser; they are not sent to a server.",
      "If you turn on notifications, only the reminder times and your browser's notification address are queued briefly, encrypted.",
      "You can export or completely delete your data from Settings at any time.",
    ],
    privacy: "Privacy and KVKK details",
    confirm:
      "I have read the Nikitabs patient leaflet. I understand that Nefes does not give medical advice and that I will ask my doctor or pharmacist any question about doses.",
    submit: "Save plan and start",
  },
} as const;

export function Onboarding({ onDone }: { onDone: (state: AppState) => void }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const today = toDateKey(new Date());
  const [form, setForm] = useState<Form>({
    startDate: today,
    firstTabletTime: "08:00",
    cigarettesPerDay: "",
    packSize: "20",
    packPrice: "",
    quitDate: addDays(today, LATEST_QUIT_DAY - 1),
    quitTime: "08:00",
    planChoice: "kt",
    confirmed: false,
  });
  const [stages, setStages] = useState<PlanStage[]>(() => OFFICIAL_STAGES.map((s) => ({ ...s })));
  const [errors, setErrors] = useState<Errors>({});

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = validateOnboarding(form, stages, locale);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    const state = parseAppState({
      version: SCHEMA_VERSION,
      createdAt: Date.now(),
      profile: {
        startDate: form.startDate,
        firstTabletTime: form.firstTabletTime,
        cigarettesPerDay: Number(form.cigarettesPerDay),
        packSize: Number(form.packSize),
        packPrice: Number(form.packPrice.replace(",", ".")),
        quitDate: form.quitDate,
        quitTime: form.quitTime,
        plan: form.planChoice === "kt" ? OFFICIAL_PLAN : { kind: "personal", stages },
        planConfirmed: true,
        planSource: form.planChoice,
      },
      days: {},
      cravings: [],
      reasons: [],
      notes: [],
      settings: defaultSettings,
    });
    if (!state) {
      setErrors({ plan: ERRORS[locale].notSaved });
      return;
    }
    onDone(state);
  }

  const err = (key: keyof Errors) =>
    errors[key] ? (
      <span className="error" id={`e-${key}`} role="alert">
        {errors[key]}
      </span>
    ) : null;
  const invalid = (key: keyof Errors) =>
    errors[key] ? { "aria-invalid": true as const, "aria-describedby": `e-${key}` } : {};

  return (
    <div className="wrap narrow">
      <div className="page-head stack">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className="lede">{t.lede}</p>
      </div>

      <form className="stack-lg" onSubmit={submit} noValidate>
        <section className="card stack" aria-labelledby="s-tedavi">
          <h2 id="s-tedavi" style={{ fontSize: "var(--step-2)" }}>
            {t.treatment}
          </h2>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="f-startDate">{t.start}</label>
              <input
                id="f-startDate"
                type="date"
                value={form.startDate}
                onChange={(e) => {
                  const start = e.target.value;
                  setForm((f) => ({
                    ...f,
                    startDate: start,
                    quitDate: isDateKey(start) ? addDays(start, LATEST_QUIT_DAY - 1) : f.quitDate,
                  }));
                }}
                {...invalid("startDate")}
              />
              {err("startDate")}
            </div>
            <div className="field">
              <label htmlFor="f-firstTabletTime">{t.firstTime}</label>
              <input
                id="f-firstTabletTime"
                type="time"
                value={form.firstTabletTime}
                onChange={(e) => set("firstTabletTime", e.target.value)}
                {...invalid("firstTabletTime")}
              />
              <span className="hint">{t.firstHint}</span>
              {err("firstTabletTime")}
            </div>
          </div>

          <fieldset className="field">
            <legend>{t.whichPlan}</legend>
            <label className="choice">
              <input
                type="radio"
                name="plan"
                checked={form.planChoice === "kt"}
                onChange={() => set("planChoice", "kt")}
              />
              <span>
                <strong>{t.kt}</strong>
                <br />
                <span className="small muted">{t.ktNote}</span>
              </span>
            </label>
            <label className="choice">
              <input
                type="radio"
                name="plan"
                checked={form.planChoice === "doctor"}
                onChange={() => set("planChoice", "doctor")}
              />
              <span>
                <strong>{t.doctor}</strong>
                <br />
                <span className="small muted">{t.personalNote}</span>
              </span>
            </label>
            <label className="choice">
              <input
                type="radio"
                name="plan"
                checked={form.planChoice === "pharmacist"}
                onChange={() => set("planChoice", "pharmacist")}
              />
              <span>
                <strong>{t.pharmacist}</strong>
                <br />
                <span className="small muted">{t.personalNote}</span>
              </span>
            </label>
          </fieldset>

          {form.planChoice === "kt" ? <PlanTable stages={[...OFFICIAL_STAGES]} /> : <PlanEditor stages={stages} onChange={setStages} />}
          {err("plan")}
        </section>

        <section className="card stack" aria-labelledby="s-birakma">
          <h2 id="s-birakma" style={{ fontSize: "var(--step-2)" }}>
            {t.quitMoment}
          </h2>
          <p className="small muted">{t.quitIntro(LATEST_QUIT_DAY)}</p>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="f-quitDate">{t.quitDate}</label>
              <input
                id="f-quitDate"
                type="date"
                value={form.quitDate}
                onChange={(e) => set("quitDate", e.target.value)}
                {...invalid("quitDate")}
              />
              {err("quitDate") ??
                (isDateKey(form.startDate) &&
                isDateKey(form.quitDate) &&
                daysBetween(form.startDate, form.quitDate) > LATEST_QUIT_DAY - 1 ? (
                  <span className="hint">
                    {t.quitHint(LATEST_QUIT_DAY, formatLongDate(addDays(form.startDate, LATEST_QUIT_DAY - 1), locale))}
                  </span>
                ) : null)}
            </div>
            <div className="field">
              <label htmlFor="f-quitTime">{t.time}</label>
              <input
                id="f-quitTime"
                type="time"
                value={form.quitTime}
                onChange={(e) => set("quitTime", e.target.value)}
                {...invalid("quitTime")}
              />
              {err("quitTime")}
            </div>
          </div>
        </section>

        <section className="card stack" aria-labelledby="s-hesap">
          <h2 id="s-hesap" style={{ fontSize: "var(--step-2)" }}>
            {t.money}
          </h2>
          <p className="small muted">{t.moneyNote}</p>
          <div className="grid grid-3">
            <div className="field">
              <label htmlFor="f-cigarettesPerDay">{t.perDay}</label>
              <input
                id="f-cigarettesPerDay"
                type="number"
                inputMode="decimal"
                min={1}
                max={200}
                value={form.cigarettesPerDay}
                onChange={(e) => set("cigarettesPerDay", e.target.value)}
                {...invalid("cigarettesPerDay")}
              />
              {err("cigarettesPerDay")}
            </div>
            <div className="field">
              <label htmlFor="f-packSize">{t.pack}</label>
              <input
                id="f-packSize"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                value={form.packSize}
                onChange={(e) => set("packSize", e.target.value)}
                {...invalid("packSize")}
              />
              {err("packSize")}
            </div>
            <div className="field">
              <label htmlFor="f-packPrice">{t.price}</label>
              <input
                id="f-packPrice"
                type="text"
                inputMode="decimal"
                value={form.packPrice}
                onChange={(e) => set("packPrice", e.target.value)}
                {...invalid("packPrice")}
              />
              {err("packPrice")}
            </div>
          </div>
        </section>

        <section className="card stack" aria-labelledby="s-veri">
          <h2 id="s-veri" style={{ fontSize: "var(--step-2)" }}>
            {t.data}
          </h2>
          <ul className="small muted">
            {t.dataPoints.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="small">
            <Link href={href("privacy", locale)}>{t.privacy}</Link>
          </p>
          <label className={errors.confirmed ? "check check-invalid" : "check"}>
            <input
              id="f-confirmed"
              type="checkbox"
              checked={form.confirmed}
              onChange={(e) => {
                set("confirmed", e.target.checked);
                if (e.target.checked)
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.confirmed;
                    return next;
                  });
              }}
              {...invalid("confirmed")}
            />
            <span>{t.confirm}</span>
          </label>
          {err("confirmed")}
        </section>

        <button type="submit" className="btn btn-primary btn-large btn-block">
          {t.submit}
        </button>
      </form>
    </div>
  );
}
