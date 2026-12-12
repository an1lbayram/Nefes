import type { Metadata } from "next";
import { PlanTable } from "@/components/panel/PlanEditor";
import { Sources } from "@/components/Sources";
import { OFFICIAL_STAGES } from "@/lib/plan";

export const metadata: Metadata = {
  title: "Nikitabs bilgisi",
  description:
    "Nikitabs (sitizin 1,5 mg) kullanma talimatının özeti: kullanım takvimi, günlük üst sınırlar, kimlerin kullanmaması gerektiği, etkileşimler, yan etkiler ve unutulan doz.",
  alternates: { canonical: "/nikitabs" },
};

const SOURCES = [
  {
    title: "Nikitabs 1,5 mg film kaplı tablet, Kullanma Talimatı",
    href: "https://www.nobel.com.tr/cmsfiles/turkey/products/nikitabs-1-5-mg-film-kapli-tablet-medication-guide-1.pdf?v=44",
    note: "onay tarihi 22.12.2022",
  },
  {
    title: "Nikitabs 1,5 mg film kaplı tablet, Kısa Ürün Bilgisi",
    href: "https://www.nobel.com.tr/cmsfiles/turkey/products/nikitabs-1-5-mg-film-kapli-tablet-short-product-info-1.pdf?v=42",
    note: "revizyon 22.12.2022, ruhsat 2022/779",
  },
];

export default function NikitabsPage() {
  return (
    <div className="wrap">
      <div className="page-head stack-sm narrow">
        <p className="eyebrow">Nikitabs bilgisi</p>
        <h1>Kullanma talimatının özeti</h1>
        <p className="lede">
          Bu sayfa kutudan çıkan kullanma talimatının yerini tutmaz. Talimat güncellenmiş olabilir; her zaman kutundaki talimatı esas al.
        </p>
      </div>

      <article className="prose">
        <div className="notice notice-info">
          <p className="small">
            Nikitabs, Nobel İlaç&apos;ın tescilli markasıdır. Nefes bağımsız, açık kaynak bir projedir; Nobel İlaç ile bir bağı yoktur ve
            ilacın reklamını yapmaz.
          </p>
        </div>

        <h2>Ne işe yarar</h2>
        <p>
          Etken maddesi sitizindir (tablet başına 1,5 mg). 18 yaş ve üzeri yetişkinlerde sigarayı bırakmayı kolaylaştırmak için kullanılır.
          Sitizin, nikotinin bağlandığı reseptörlere kısmen bağlanarak nikotinin etkisini azaltır ve yoksunluk belirtilerini hafifletir.
          Tablet çiğnenmeden ve ezilmeden bir bardak suyla yutulur.
        </p>

        <h2>Kullanım takvimi</h2>
        <PlanTable stages={[...OFFICIAL_STAGES]} />
        <ul>
          <li>Toplam tedavi süresi 25 gündür.</li>
          <li>1–3. günlerde gece uyku saatleri hariç 2 saatte bir alınır.</li>
          <li>21–25. günlerde 6–8 saatte bir, günde 1–2 tablet alınır.</li>
          <li>Sigara tedavinin başından itibaren azaltılmalı ve en geç 5. günde tamamen bırakılmalıdır.</li>
          <li>Tedavi sürerken sigara içmeye devam etmek nikotin zehirlenmesine yol açabilir.</li>
          <li>İlk 3 günde sigara isteğinde azalma olmazsa tedavi bırakılır; yeni bir deneme en erken 2–3 ay sonra yapılır.</li>
        </ul>

        <h2>Kimler kullanmamalı</h2>
        <ul>
          <li>Sitizine ya da tabletteki yardımcı maddelere alerjisi olanlar</li>
          <li>Yakın zamanda kalp krizi ya da inme geçirenler</li>
          <li>Kararsız anjinası (kalbe bağlı göğüs ağrısı) ya da kalp ritim bozukluğu olanlar</li>
          <li>Gebeler ve emzirenler</li>
        </ul>
        <p>
          18 yaş altında, 65 yaş üstünde, karaciğer ya da böbrek yetmezliğinde kullanımı yeterli veri olmadığı için önerilmez.
        </p>

        <h2>Dikkat edilmesi gerekenler</h2>
        <p>
          Kalp hastalığı, yüksek tansiyon, damar hastalığı, hipertiroidi, mide ülseri, reflü, şeker hastalığı, feokromasitoma ya da şizofreni
          varsa hekimine danışmadan başlama. Sigarayı bırakmak ruh hâli değişiklikleri, depresyon ve kaygıyla, nadiren de intihar
          düşünceleriyle ilişkili olabilir; psikiyatrik bir öykün varsa hekimine söyle. Doğurganlık çağındaki kadınlar etkili bir doğum kontrol
          yöntemi kullanmalıdır.
        </p>

        <h2>Etkileşimler</h2>
        <ul>
          <li>Tüberküloz ilaçlarıyla birlikte kullanılmamalıdır.</li>
          <li>
            Sigarayı bırakmak bazı ilaçların (teofilin, takrin, klozapin, ropinirol gibi) kandaki düzeyini artırabilir; doz ayarı gerekebilir.
          </li>
          <li>Hormonal doğum kontrol ilaçlarının etkinliğini azaltıp azaltmadığı bilinmiyor; ek bir bariyer yöntemi önerilir.</li>
          <li>Kullandığın diğer ilaçları hekimine ya da eczacına söyle.</li>
        </ul>

        <h2>Yan etkiler</h2>
        <p>
          Çok yaygın görülenler arasında ağız kuruluğu, bulantı, karın ağrısı, iştah artışı, sinirlilik, uyku sorunları, baş ağrısı, baş
          dönmesi ve çarpıntı vardır. Tam liste kullanma talimatındadır.
        </p>
        <div className="notice notice-caution">
          <p>
            Yüz, dudak, dil ya da boğazda şişme, nefes alma veya yutma güçlüğü ya da yaygın kaşıntılı döküntü olursa ilacı bırak ve hemen
            hekime ya da acil servise başvur: <a href="tel:112">112</a>.
          </p>
        </div>
        <p className="small muted">
          Yan etkileri TÜFAM&apos;a bildirebilirsin: www.titck.gov.tr ya da 0 800 314 00 08.
        </p>

        <h2>Unutulan ya da fazla alınan doz</h2>
        <p>
          Unutulan dozu dengelemek için çift doz alınmamalıdır. Nefes de &quot;Almadım&quot; kaydında telafi ya da ek doz önermez; sonraki
          planlı saat değişmez.
        </p>
        <p>
          Fazla alındığında halsizlik, bulantı, kusma, çarpıntı, tansiyon dalgalanması, nefes sıkıntısı, bulanık görme ya da kasılmalar
          görülebilir. Böyle bir şüphede ilacı bırak ve hekimine ya da eczacına başvur; acil durumda 112.
        </p>

        <h2>Saklama</h2>
        <p>25°C altındaki oda sıcaklığında, orijinal ambalajında ve çocukların göremeyeceği, ulaşamayacağı bir yerde saklanır.</p>

        <hr className="rule" />
        <Sources items={SOURCES} verified="12 Aralık 2026" />
      </article>
    </div>
  );
}
