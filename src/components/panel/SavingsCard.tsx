import { computeSavings, formatMoney } from "@/lib/savings";
import type { Profile } from "@/lib/schema";

export function SavingsCard({ profile, elapsedMs }: { profile: Profile; elapsedMs: number }) {
  const s = computeSavings(
    { perDay: profile.cigarettesPerDay, packSize: profile.packSize, packPrice: profile.packPrice },
    elapsedMs,
  );
  return (
    <section className="card" aria-labelledby="savings-title">
      <div className="card-head">
        <h2 id="savings-title" style={{ fontSize: "var(--step-2)" }}>
          Biriken tutar
        </h2>
        <span className="tag">tahmini</span>
      </div>
      <div className="figure" style={{ marginBottom: "var(--space-5)" }}>
        <strong style={{ fontSize: "var(--step-4)" }}>{formatMoney(s.soFar)}</strong>
        <span>şimdiye kadar</span>
      </div>
      <div className="figures figures-4">
        <div className="figure">
          <strong>{formatMoney(s.daily)}</strong>
          <span>günlük</span>
        </div>
        <div className="figure">
          <strong>{formatMoney(s.weekly)}</strong>
          <span>haftalık</span>
        </div>
        <div className="figure">
          <strong>{formatMoney(s.monthly)}</strong>
          <span>aylık</span>
        </div>
        <div className="figure">
          <strong>{formatMoney(s.yearly)}</strong>
          <span>yıllık</span>
        </div>
        <div className="figure">
          <strong>{s.itemsNotUsed.toLocaleString("tr-TR")}</strong>
          <span>kullanılmayan adet</span>
        </div>
        <div className="figure">
          <strong>{s.packsNotBought.toLocaleString("tr-TR")}</strong>
          <span>satın alınmayan paket</span>
        </div>
      </div>
      <p className="small faint" style={{ marginTop: "var(--space-4)" }}>
        Girdiğin günlük adet ({profile.cigarettesPerDay}) ve paket fiyatıyla ({formatMoney(profile.packPrice, true)}) hesaplanır.
        Fiyat değişirse Ayarlar&apos;dan güncelleyebilirsin.
      </p>
    </section>
  );
}
