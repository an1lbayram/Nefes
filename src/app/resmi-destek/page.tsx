import type { Metadata } from "next";
import { Sources } from "@/components/Sources";

export const metadata: Metadata = {
  title: "Resmî destek",
  description:
    "Türkiye'de sigarayı bırakmak için ücretsiz devlet destekleri: ALO 171, sigara bırakma poliklinikleri, MHRS randevusu, aile hekimleri ve ücretsiz ilaç desteği.",
  alternates: { canonical: "/resmi-destek" },
};

const SERVICES = [
  {
    title: "ALO 171 Sigara Bırakma Danışma Hattı",
    body: "171'i arayınca sigara bırakma konusunda eğitimli danışmanlar her gün 24 saat yanıt verir. İstersen bir yıl boyunca planlı takip aramaları yapılır, polikliniğe yönlendirme ve randevu için yardım alırsın.",
    how: "Telefondan 171'i ara. Arama ücretsizdir.",
    action: { label: "171'i ara", href: "tel:171" },
  },
  {
    title: "Sigara bırakma poliklinikleri",
    body: "Hastanelerde, Sağlıklı Hayat Merkezlerinde ve Aile Sağlığı Merkezlerinde bulunur. Poliklinikte uygulanan tedavi ve verilen ilaç desteği ücretsizdir. Temmuz 2026 itibarıyla yaklaşık 1.600 poliklinik olduğu açıklandı.",
    how: "Randevuyu MHRS'den (internet ya da mobil uygulama) veya 182'yi arayarak al. ALO 171 de yönlendirir.",
    action: { label: "182'yi ara", href: "tel:182" },
  },
  {
    title: "Aile hekimi",
    body: "Ekim 2025'te yapılan yönetmelik değişikliğiyle, gerekli eğitimi tamamlayan aile hekimleri kendi birimlerinde sigara bırakma polikliniği hizmeti verebiliyor.",
    how: "Aile hekimine bu hizmeti verip vermediğini sor.",
  },
  {
    title: "Ücretsiz ilaç desteği",
    body: "Temmuz 2026'da açıklanan Cumhurbaşkanı Kararı ile 1 milyon kişiye daha, sosyal güvencesi olsun ya da olmasın, ücretsiz ilaç ve tıbbi destek sağlanacağı duyuruldu.",
    how: "Başvuru sigara bırakma poliklinikleri ve ALO 171 üzerinden yapılıyor. Hangi ilacın verileceğine hekim karar verir.",
  },
  {
    title: "Çevrim içi hizmet ve adolesan poliklinikleri",
    body: "Şubat 2026'da hastaneye düzenli gidemeyenler için çevrim içi sigara bırakma hizmetinin başladığı, Haziran 2026'dan itibaren 12–18 yaş için ayrı poliklinikler açıldığı açıklandı.",
    how: "Güncel başvuru yolu için ALO 171'e danış.",
  },
];

const SOURCES = [
  { title: "ALO 171: Nasıl destek alabilirim?", href: "https://alo171.saglik.gov.tr/TR-66752/nasil-destek-alabilirim-.html", note: "Sağlık Bakanlığı, 21.06.2023" },
  {
    title: "Anadolu Ajansı: ALO 171 bir yıl boyunca takip ediyor",
    href: "https://www.aa.com.tr/tr/saglik/alo-171-sigarayi-birakmak-isteyenleri-bir-yil-boyunca-yakindan-takip-ediyor/3826523",
    note: "11.02.2026",
  },
  {
    title: "Türkgün: Çevrim içi sigara bırakma hizmeti",
    href: "https://www.turkgun.com/gundem/hastaneye-gitmeye-gerek-kalmadi-online-sigara-birakma-hizmeti-resmen-basladi/356930",
    note: "09.02.2026",
  },
  { title: "NTV: Sağlık Bakanlığından yeni sigara bırakma hizmeti", href: "https://www.ntv.com.tr/turkiye/saglik-bakanligindan-yeni-sigara-birakma-hizmeti-1733172", note: "16.07.2026" },
  {
    title: "Türkiye Gazetesi: Aile sağlığı merkezlerinde sigara bırakma poliklinikleri",
    href: "https://www.turkiyegazetesi.com.tr/gundem/aile-sagligi-merkezlerinde-yeni-donem-sigara-birakma-poliklinikleri-acilacak-1153207",
    note: "16.10.2025",
  },
  {
    title: "Bursa Hakimiyet/AA: 1 milyon kişiye daha ücretsiz ilaç desteği",
    href: "https://www.bursahakimiyet.com.tr/gundem/sigarayi-birakma-tedavisinde-1-milyon-vatandasa-daha-ilac-ve-tibbi-destek-ucretsiz-1663031",
    note: "04.07.2026",
  },
];

export default function OfficialSupportPage() {
  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">Resmî destek</p>
        <h1>Ücretsiz devlet destekleri</h1>
        <p className="lede">Türkiye&apos;de sigarayı bırakmak isteyenler için Sağlık Bakanlığı&apos;nın sunduğu hizmetler.</p>
      </div>

      <div className="stack">
        {SERVICES.map((s) => (
          <section key={s.title} className="card stack-sm">
            <h2 style={{ fontSize: "var(--step-2)" }}>{s.title}</h2>
            <p className="muted">{s.body}</p>
            <p className="small">
              <strong>Nasıl:</strong> {s.how}
            </p>
            {s.action && (
              <p>
                <a className="btn" href={s.action.href}>
                  {s.action.label}
                </a>
              </p>
            )}
          </section>
        ))}

        <div className="notice notice-info">
          <p className="small">
            Bu bilgiler değişebilir. Haber kaynakları, Bakanlık açıklamalarını aktaran ikincil kaynaklardır. Başvurmadan önce güncel durumu ALO
            171&apos;den öğrenebilirsin. Henüz doğrulanamayanlar: sitizinin (Nikitabs) ücretsiz ilaç listesinde olup olmadığı ve çevrim içi
            başvurunun tam adresi.
          </p>
        </div>

        <Sources items={SOURCES} verified="12 Aralık 2026" />
      </div>
    </div>
  );
}
