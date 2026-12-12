"use client";

import { useState } from "react";
import { buildIcs, icsFileName, plannedTablets } from "@/lib/calendar";
import type { AppState } from "@/lib/schema";
import { downloadText } from "../download";
import { useLocale } from "../LocaleProvider";

const TEXT = {
  tr: {
    title: "Takvime ekle",
    lead: "Planındaki tablet saatlerini telefonunun ya da bilgisayarının takvimine bir dosyayla aktarır. Bildirimler çalışmazsa yedek hatırlatma olur. Dosya bu cihazda oluşturulur, hiçbir yere gönderilmez.",
    note: "Saatler, günün ilk tabletini her gün alıştığın saatte aldığın varsayımıyla hesaplanır. İlk tableti geç alırsan ya da planını değiştirirsen dosyayı yeniden indir; panelde gördüğün saat esastır.",
    button: "Takvim dosyasını indir (.ics)",
    done: (n: number) => `${n} tablet saati içeren dosya indirildi. Açınca takvim uygulaman eklemek isteyip istemediğini sorar.`,
    none: "Planında ileride bir tablet saati kalmadı.",
  },
  en: {
    title: "Add to calendar",
    lead: "Puts the tablet times from your plan into your phone or computer calendar as a file. It's a backup reminder if notifications don't work. The file is made on this device and isn't sent anywhere.",
    note: "The times assume you take the first tablet of each day at your usual time. If you take it later or change your plan, download the file again; the time on the dashboard is the one to follow.",
    button: "Download calendar file (.ics)",
    done: (n: number) => `Downloaded a file with ${n} tablet ${n === 1 ? "time" : "times"}. Opening it, your calendar app asks whether to add them.`,
    none: "There are no tablet times left ahead in your plan.",
  },
} as const;

export function CalendarExport({ state }: { state: AppState }) {
  const locale = useLocale();
  const t = TEXT[locale];
  const [message, setMessage] = useState<string | null>(null);

  function download() {
    const now = Date.now();
    const tablets = plannedTablets(state, now);
    if (tablets.length === 0) {
      setMessage(t.none);
      return;
    }
    downloadText(buildIcs(tablets, locale, now), icsFileName(locale), "text/calendar;charset=utf-8");
    setMessage(t.done(tablets.length));
  }

  return (
    <section className="card stack" id="takvim" aria-labelledby="calendar-title">
      <h2 id="calendar-title" style={{ fontSize: "var(--step-2)" }}>
        {t.title}
      </h2>
      <p className="small muted">{t.lead}</p>
      <p className="small muted">{t.note}</p>
      <div>
        <button type="button" className="btn" onClick={download}>
          {t.button}
        </button>
      </div>
      {message && (
        <p className="small" role="status">
          {message}
        </p>
      )}
    </section>
  );
}
