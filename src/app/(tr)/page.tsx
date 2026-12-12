import Link from "next/link";
import { pageMetadata, SITE } from "@/lib/site";

export const metadata = pageMetadata("tr", "home", { description: SITE.description });

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Nefes",
  url: SITE.url,
  applicationCategory: "HealthApplication",
  operatingSystem: "Web",
  inLanguage: "tr-TR",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
  description: SITE.description,
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">Ücretsiz · Açık kaynak · Kayıt gerektirmez</p>
          <h1>Nikitabs tedavini adım adım takip et.</h1>
          <p className="lede">
            Nefes, tabletlerini kullanma talimatındaki sınırlar içinde kaydetmene, sıradaki saati görmene ve yeni başlangıcından bu
            yana geçen günleri izlemene yardım eder. Bilgilerin yalnızca kendi cihazında durur.
          </p>
          <div className="row">
            <Link href="/panel" className="btn btn-primary btn-large">
              Takibe başla
            </Link>
            <Link href="/kriz" className="btn btn-large">
              Şu an zorlanıyorum
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="visually-hidden">Neler var</h2>
          <ul className="feature-list">
            <li>
              <h3>Talimata bağlı tablet takibi</h3>
              <p className="muted">
                Günün ilk tabletini kaydettiğinde plan o saatten kurulur. Günlük üst sınır aşılamaz; kaçan bir tablet için telafi ya
                da çift doz önerilmez.
              </p>
            </li>
            <li>
              <h3>Sayfa kapalıyken de hatırlatma</h3>
              <p className="muted">
                İzin verirsen planlanan saatte bildirim gelir. Bildirim metni nötrdür, ne için olduğu kilit ekranında yazmaz.
              </p>
            </li>
            <li>
              <h3>Geçen süre ve biriken tutar</h3>
              <p className="muted">
                Bıraktığın andan bu yana geçen süreyi ve kendi rakamlarınla hesaplanan tahmini tutarı görürsün.
              </p>
            </li>
            <li>
              <h3>Zor anlar için bir dokunuş</h3>
              <p className="muted">
                Beş dakikalık erteleme, nefes egzersizi ve ALO 171 gibi ücretsiz destek hatları tek sayfada. İstek geldiğinde tek
                dokunuşla kaydedersen en zor saatlerini ve en sık tetikleyicilerini görürsün.
              </p>
            </li>
            <li>
              <h3>Kilometre taşları</h3>
              <p className="muted">
                İlk 20 dakikadan 15. yıla kadar, vücudunda olabilecek değişimler DSÖ, NHS ve CDC kaynaklarıyla küçük kartlarda.
              </p>
            </li>
            <li>
              <h3>Paylaşım kartı</h3>
              <p className="muted">
                Ulaştığın günü bir görselle paylaşabilirsin. Kartta yalnızca süre ve taş yazar; sağlık ya da ilaç bilgisi yer almaz.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap narrow stack">
          <h2>Bilmen gerekenler</h2>
          <div className="notice notice-info">
            <p>
              Nefes bir takip aracıdır, tedavi önermez. Plan, Nikitabs kullanma talimatındaki (22.12.2022) üst sınırlara göre kurulur;
              hekimin ya da eczacın farklı bir plan verdiyse onu bu sınırlar içinde girebilirsin.
            </p>
          </div>
          <p className="muted">
            Kullanma talimatına göre sigara içimi tedavinin başından itibaren azaltılmalı ve en geç 5. günde tamamen bırakılmalıdır.
            Ayrıntılar için <Link href="/nikitabs">Nikitabs bilgi sayfasına</Link>, ücretsiz devlet desteği için{" "}
            <Link href="/resmi-destek">resmî destek sayfasına</Link> bakabilirsin.
          </p>
          <p className="muted">
            Hesap açmazsın, adın sorulmaz. Kayıtlar tarayıcının yerel depolamasında tutulur, istediğin an dışa aktarıp silebilirsin.{" "}
            <Link href="/gizlilik">Gizlilik ayrıntıları</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
