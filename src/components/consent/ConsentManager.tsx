"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Modal } from "@/components/Modal";
import { formatDecidedAt } from "@/lib/consent";
import { href } from "@/lib/i18n";
import { useLocale } from "../LocaleProvider";
import { closeConsentPreferences, isAllowed, openConsentPreferences, useConsent } from "./useConsent";

const TEXT = {
  tr: {
    ask: "Ziyaret istatistiklerine izin verir misin?",
    intro:
      "Nefes çerez kullanmaz, reklam göstermez. İzin verirsen hangi sayfaların açıldığını ve ne kadar hızlı yüklendiğini kimliğini bilmeden sayarız. Tablet kayıtların cihazından çıkmaz.",
    details: "Ayrıntılar",
    decline: "Reddet",
    accept: "Kabul et",
    customise: "Özelleştir",
    title: "Çerez tercihleri",
    panelIntro:
      "Nefes çerez kullanmaz. Aşağıda tarayıcında tutulan ya da sayfa açılınca çalışan her şey var; isteğe bağlı olanlar sen izin vermedikçe kapalı kalır.",
    required: "Zorunlu",
    alwaysOn: "Her zaman açık",
    requiredHint:
      "Tablet kayıtların, zor an günlüğün ve planın, bu tercih, sitenin internetsiz de açılması için sayfa önbelleği ve hatırlatmaları açarsan bildirim aboneliği. Bunlar olmadan site çalışmaz.",
    stats: "Ziyaret istatistikleri",
    statsHint:
      "Vercel Web Analytics ve Speed Insights: açılan sayfalar, yüklenme hızı, tarayıcı türü ve ülke. Çerez kullanmaz, seni tanımlamaz; sağlık bilgin gönderilmez.",
    ads: "Reklam ve takip",
    notUsed: "Kullanılmıyor",
    adsHint: "Nefes reklam göstermez ve seni başka sitelerde izlemez.",
    lastChoice: "Son seçimin:",
    save: "Seçimimi kaydet",
    rejectAll: "Tümünü reddet",
    acceptAll: "Tümünü kabul et",
    reopen: "Bu pencereyi istediğin zaman sayfanın altındaki \u201cÇerez tercihleri\u201d bağlantısından açabilirsin.",
    privacy: "Gizlilik ve KVKK",
  },
  en: {
    ask: "May we count visits?",
    intro:
      "Nefes uses no cookies and shows no ads. If you allow it, we count which pages are opened and how fast they load, without knowing who you are. Your tablet records never leave your device.",
    details: "Details",
    decline: "Decline",
    accept: "Accept",
    customise: "Customise",
    title: "Cookie preferences",
    panelIntro:
      "Nefes uses no cookies. Below is everything that is stored in your browser or runs when a page opens; optional items stay off unless you allow them.",
    required: "Required",
    alwaysOn: "Always on",
    requiredHint:
      "Your tablet records, hard-moments log and plan, this choice, the page cache that lets the site open offline and, if you turn on reminders, the notification subscription. The site cannot work without these.",
    stats: "Visit statistics",
    statsHint:
      "Vercel Web Analytics and Speed Insights: pages opened, load speed, browser type and country. No cookies, nothing that identifies you; no health information is sent.",
    ads: "Advertising and tracking",
    notUsed: "Not used",
    adsHint: "Nefes shows no ads and does not follow you on other sites.",
    lastChoice: "Your last choice:",
    save: "Save my choice",
    rejectAll: "Decline all",
    acceptAll: "Accept all",
    reopen: "You can open this window at any time from the \u201cCookie preferences\u201d link at the bottom of the page.",
    privacy: "Privacy and KVKK",
  },
} as const;

/** Drops every event once statistics are withdrawn, even if the script already loaded. */
function gate<T>(event: T): T | null {
  return isAllowed("statistics") ? event : null;
}

/** Moves focus to the main content when the control that had it disappears. */
function keepFocus(container: HTMLElement | null) {
  if (!container || !container.contains(document.activeElement)) return;
  const main = document.getElementById("icerik");
  if (!main) return;
  if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
  main.focus({ preventScroll: true });
}

export function ConsentManager() {
  const { loading, consent, panelOpen, save } = useConsent();
  const locale = useLocale();
  const t = TEXT[locale];
  const bannerRef = useRef<HTMLElement>(null);
  const titleId = useId();

  const decide = (statistics: boolean) => {
    keepFocus(bannerRef.current);
    save({ statistics });
  };

  return (
    <>
      {!loading && !consent && (
        <section ref={bannerRef} className="consent-banner" aria-labelledby={titleId} data-testid="consent-banner">
          <div className="consent-banner-inner">
            <div className="consent-banner-text">
              <h2 id={titleId}>{t.ask}</h2>
              <p>
                {t.intro} <Link href={href("privacy", locale, "cerezler")}>{t.details}</Link>
              </p>
            </div>
            <div className="consent-banner-actions">
              <button type="button" className="btn" onClick={() => decide(false)}>
                {t.decline}
              </button>
              <button type="button" className="btn" onClick={() => decide(true)}>
                {t.accept}
              </button>
              <button type="button" className="btn btn-quiet" onClick={openConsentPreferences}>
                {t.customise}
              </button>
            </div>
          </div>
        </section>
      )}

      <Modal open={panelOpen} onClose={closeConsentPreferences} title={t.title}>
        <Preferences
          statistics={consent?.statistics ?? false}
          decidedAt={consent?.decidedAt ?? null}
          onSave={(statistics) => {
            save({ statistics });
            closeConsentPreferences();
          }}
        />
      </Modal>

      {consent?.statistics && (
        <>
          <Analytics beforeSend={gate} />
          <SpeedInsights beforeSend={gate} />
        </>
      )}
    </>
  );
}

function Preferences({
  statistics,
  decidedAt,
  onSave,
}: {
  statistics: boolean;
  decidedAt: string | null;
  onSave: (statistics: boolean) => void;
}) {
  const locale = useLocale();
  const t = TEXT[locale];
  const [stats, setStats] = useState(statistics);
  const statsHint = useId();
  const requiredHint = useId();

  return (
    <form
      className="stack consent-panel"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(stats);
      }}
    >
      <p>{t.panelIntro}</p>

      <ul className="consent-list">
        <li className="consent-item">
          <div className="consent-item-head">
            <h3>{t.required}</h3>
            <span className="consent-badge">{t.alwaysOn}</span>
          </div>
          <p id={requiredHint} className="hint">
            {t.requiredHint}
          </p>
        </li>

        <li className="consent-item">
          <div className="consent-item-head">
            <h3>
              <label htmlFor="consent-statistics">{t.stats}</label>
            </h3>
            <input
              id="consent-statistics"
              type="checkbox"
              role="switch"
              className="switch"
              checked={stats}
              onChange={(e) => setStats(e.target.checked)}
              aria-describedby={statsHint}
            />
          </div>
          <p id={statsHint} className="hint">
            {t.statsHint}
          </p>
        </li>

        <li className="consent-item">
          <div className="consent-item-head">
            <h3>{t.ads}</h3>
            <span className="consent-badge consent-badge-off">{t.notUsed}</span>
          </div>
          <p className="hint">{t.adsHint}</p>
        </li>
      </ul>

      {decidedAt && (
        <p className="hint">
          {t.lastChoice} {formatDecidedAt(decidedAt, locale)}
        </p>
      )}

      <div className="consent-panel-actions">
        <button type="submit" className="btn btn-primary">
          {t.save}
        </button>
        <button type="button" className="btn" onClick={() => onSave(false)}>
          {t.rejectAll}
        </button>
        <button type="button" className="btn" onClick={() => onSave(true)}>
          {t.acceptAll}
        </button>
      </div>
      <p className="hint">
        {t.reopen}{" "}
        <Link href={href("privacy", locale, "cerezler")} onClick={closeConsentPreferences}>
          {t.privacy}
        </Link>
      </p>
    </form>
  );
}
