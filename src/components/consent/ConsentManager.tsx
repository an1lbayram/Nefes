"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Modal } from "@/components/Modal";
import { formatDecidedAt } from "@/lib/consent";
import { closeConsentPreferences, isAllowed, openConsentPreferences, useConsent } from "./useConsent";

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
              <h2 id={titleId}>Ziyaret istatistiklerine izin verir misin?</h2>
              <p>
                Nefes çerez kullanmaz, reklam göstermez. İzin verirsen hangi sayfaların açıldığını ve ne kadar hızlı yüklendiğini
                kimliğini bilmeden sayarız. Tablet kayıtların cihazından çıkmaz. <Link href="/gizlilik#cerezler">Ayrıntılar</Link>
              </p>
            </div>
            <div className="consent-banner-actions">
              <button type="button" className="btn" onClick={() => decide(false)}>
                Reddet
              </button>
              <button type="button" className="btn" onClick={() => decide(true)}>
                Kabul et
              </button>
              <button type="button" className="btn btn-quiet" onClick={openConsentPreferences}>
                Özelleştir
              </button>
            </div>
          </div>
        </section>
      )}

      <Modal open={panelOpen} onClose={closeConsentPreferences} title="Çerez tercihleri">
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
      <p>
        Nefes çerez kullanmaz. Aşağıda tarayıcında tutulan ya da sayfa açılınca çalışan her şey var; isteğe bağlı olanlar sen izin
        vermedikçe kapalı kalır.
      </p>

      <ul className="consent-list">
        <li className="consent-item">
          <div className="consent-item-head">
            <h3>Zorunlu</h3>
            <span className="consent-badge">Her zaman açık</span>
          </div>
          <p id={requiredHint} className="hint">
            Tablet kayıtların ve planın, bu tercih, sitenin internetsiz de açılması için sayfa önbelleği ve hatırlatmaları açarsan
            bildirim aboneliği. Bunlar olmadan site çalışmaz.
          </p>
        </li>

        <li className="consent-item">
          <div className="consent-item-head">
            <h3>
              <label htmlFor="consent-statistics">Ziyaret istatistikleri</label>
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
            Vercel Web Analytics ve Speed Insights: açılan sayfalar, yüklenme hızı, tarayıcı türü ve ülke. Çerez kullanmaz, seni
            tanımlamaz; sağlık bilgin gönderilmez.
          </p>
        </li>

        <li className="consent-item">
          <div className="consent-item-head">
            <h3>Reklam ve takip</h3>
            <span className="consent-badge consent-badge-off">Kullanılmıyor</span>
          </div>
          <p className="hint">Nefes reklam göstermez ve seni başka sitelerde izlemez.</p>
        </li>
      </ul>

      {decidedAt && <p className="hint">Son seçimin: {formatDecidedAt(decidedAt)}</p>}

      <div className="consent-panel-actions">
        <button type="submit" className="btn btn-primary">
          Seçimimi kaydet
        </button>
        <button type="button" className="btn" onClick={() => onSave(false)}>
          Tümünü reddet
        </button>
        <button type="button" className="btn" onClick={() => onSave(true)}>
          Tümünü kabul et
        </button>
      </div>
      <p className="hint">
        Bu pencereyi istediğin zaman sayfanın altındaki &ldquo;Çerez tercihleri&rdquo; bağlantısından açabilirsin.{" "}
        <Link href="/gizlilik#cerezler" onClick={closeConsentPreferences}>
          Gizlilik ve KVKK
        </Link>
      </p>
    </form>
  );
}
