"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { LATEST_QUIT_DAY, OFFICIAL_PLAN, OFFICIAL_STAGES, validatePersonalPlan, type PlanStage } from "@/lib/plan";
import { defaultSettings, parseAppState, SCHEMA_VERSION, type AppState } from "@/lib/schema";
import { addDays, daysBetween, formatLongDate, isDateKey, toDateKey } from "@/lib/time";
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

export function validateOnboarding(form: Form, stages: PlanStage[]): Errors {
  const errors: Errors = {};
  if (!isDateKey(form.startDate)) errors.startDate = "Geçerli bir tarih gir.";
  if (!/^\d{2}:\d{2}$/.test(form.firstTabletTime)) errors.firstTabletTime = "Saat gir.";
  const perDay = Number(form.cigarettesPerDay);
  if (!form.cigarettesPerDay || !Number.isFinite(perDay) || perDay < 1 || perDay > 200)
    errors.cigarettesPerDay = "1 ile 200 arasında bir sayı gir.";
  const packSize = Number(form.packSize);
  if (!Number.isInteger(packSize) || packSize < 1 || packSize > 100) errors.packSize = "1 ile 100 arasında bir tam sayı gir.";
  const price = Number(form.packPrice.replace(",", "."));
  if (form.packPrice === "" || !Number.isFinite(price) || price < 0 || price > 100000)
    errors.packPrice = "Paket fiyatını TL olarak gir (örneğin 105).";
  if (!isDateKey(form.quitDate)) errors.quitDate = "Geçerli bir tarih gir.";
  else if (isDateKey(form.startDate)) {
    const offset = daysBetween(form.startDate, form.quitDate);
    if (offset < -365) errors.quitDate = "Bu tarih tedavi başlangıcından çok önce görünüyor.";
  }
  if (!/^\d{2}:\d{2}$/.test(form.quitTime)) errors.quitTime = "Saat gir.";
  if (form.planChoice !== "kt" && validatePersonalPlan(stages).length > 0) errors.plan = "Planda düzeltilmesi gereken yerler var.";
  if (!form.confirmed) errors.confirmed = "Devam etmek için bu kutuyu işaretlemelisin.";
  return errors;
}

export function Onboarding({ onDone }: { onDone: (state: AppState) => void }) {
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
    const found = validateOnboarding(form, stages);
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
      settings: defaultSettings,
    });
    if (!state) {
      setErrors({ plan: "Bilgiler kaydedilemedi. Değerleri kontrol edip tekrar dene." });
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
        <p className="eyebrow">Başlarken</p>
        <h1>Planını birlikte kuralım</h1>
        <p className="lede">Birkaç bilgi yeter. Adın, telefonun ya da e-postan sorulmaz.</p>
      </div>

      <form className="stack-lg" onSubmit={submit} noValidate>
        <section className="card stack" aria-labelledby="s-tedavi">
          <h2 id="s-tedavi" style={{ fontSize: "var(--step-2)" }}>
            Tedavi
          </h2>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="f-startDate">Tedaviye başlama tarihi</label>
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
              <label htmlFor="f-firstTabletTime">Günün ilk tableti için olağan saat</label>
              <input
                id="f-firstTabletTime"
                type="time"
                value={form.firstTabletTime}
                onChange={(e) => set("firstTabletTime", e.target.value)}
                {...invalid("firstTabletTime")}
              />
              <span className="hint">Sabah hatırlatması bu saatte gelir. Gün içindeki plan, ilk tableti gerçekten aldığın saatten kurulur.</span>
              {err("firstTabletTime")}
            </div>
          </div>

          <fieldset className="field">
            <legend>Hangi planı kullanacaksın?</legend>
            <label className="choice">
              <input
                type="radio"
                name="plan"
                checked={form.planChoice === "kt"}
                onChange={() => set("planChoice", "kt")}
              />
              <span>
                <strong>Kullanma talimatındaki plan</strong>
                <br />
                <span className="small muted">Nikitabs kullanma talimatının (22.12.2022) üst sınırları.</span>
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
                <strong>Hekimimin verdiği plan</strong>
                <br />
                <span className="small muted">Talimattaki sınırları aşmayan kişisel bir plan.</span>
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
                <strong>Eczacımın verdiği plan</strong>
                <br />
                <span className="small muted">Talimattaki sınırları aşmayan kişisel bir plan.</span>
              </span>
            </label>
          </fieldset>

          {form.planChoice === "kt" ? <PlanTable stages={[...OFFICIAL_STAGES]} /> : <PlanEditor stages={stages} onChange={setStages} />}
          {err("plan")}
        </section>

        <section className="card stack" aria-labelledby="s-birakma">
          <h2 id="s-birakma" style={{ fontSize: "var(--step-2)" }}>
            Bırakma anı
          </h2>
          <p className="small muted">
            Kullanma talimatına göre sigara tedavinin başından itibaren azaltılır ve en geç {LATEST_QUIT_DAY}. günde tamamen bırakılır.
            Sayaç bu andan başlar.
          </p>
          <div className="grid grid-2">
            <div className="field">
              <label htmlFor="f-quitDate">Bırakma tarihi</label>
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
                    Bilgi: kullanma talimatı en geç {LATEST_QUIT_DAY}. günü ({formatLongDate(addDays(form.startDate, LATEST_QUIT_DAY - 1))})
                    öneriyor. Tarihi istediğin gibi seçebilirsin.
                  </span>
                ) : null)}
            </div>
            <div className="field">
              <label htmlFor="f-quitTime">Saat</label>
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
            Tutar hesabı için
          </h2>
          <p className="small muted">Yalnızca biriken tutarı tahmin etmek için kullanılır.</p>
          <div className="grid grid-3">
            <div className="field">
              <label htmlFor="f-cigarettesPerDay">Günde ortalama adet</label>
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
              <label htmlFor="f-packSize">Paketteki adet</label>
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
              <label htmlFor="f-packPrice">Paket fiyatı (TL)</label>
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
            Verilerin
          </h2>
          <ul className="small muted">
            <li>Girdiğin bilgiler ve tablet kayıtların yalnızca bu tarayıcıda saklanır; sunucuya gönderilmez.</li>
            <li>Bildirimleri açarsan, yalnızca hatırlatma saatleri ve tarayıcının bildirim adresi şifrelenmiş olarak kısa süreliğine kuyruğa alınır.</li>
            <li>İstediğin an Ayarlar&apos;dan verilerini dışa aktarabilir ya da tamamen silebilirsin.</li>
          </ul>
          <p className="small">
            <Link href="/gizlilik">Gizlilik ve KVKK ayrıntıları</Link>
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
            <span>
              Nikitabs kullanma talimatını okudum. Nefes&apos;in tıbbi tavsiye vermediğini, dozla ilgili her soruyu hekimime ya da
              eczacıma soracağımı biliyorum.
            </span>
          </label>
          {err("confirmed")}
        </section>

        <button type="submit" className="btn btn-primary btn-large btn-block">
          Planı kaydet ve başla
        </button>
      </form>
    </div>
  );
}
