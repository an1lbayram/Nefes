import Link from "next/link";
import { Sources } from "@/components/Sources";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("tr", "guide", {
  title: "Rehber",
  description:
    "Sigarayı bırakırken ilk günler, yoksunluk belirtileri, tetikleyiciler, uyku, beslenme, hareket, stres ve sosyal destek üzerine kaynaklı, kısa bir rehber.",
});

const SOURCES = [
  { title: "Dünya Sağlık Örgütü: Sigarayı bırakmanın sağlığa faydaları", href: "https://www.who.int/news-room/q-a-detail/health-benefits-of-smoking-cessation" },
  { title: "CDC: Yaygın 7 yoksunluk belirtisi", href: "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/7-common-withdrawal-symptoms/", note: "son gözden geçirme 27.09.2024" },
  {
    title: "NHS: Tetikleyicileri ve istekleri anlamak",
    href: "https://www.nhs.uk/better-health/quit-smoking/staying-smoke-free/understand-your-smoking-triggers-and-cravings/",
    note: "son güncelleme 24.11.2026",
  },
  { title: "Nikitabs Kullanma Talimatı (22.12.2022)", href: "https://www.nobel.com.tr/cmsfiles/turkey/products/nikitabs-1-5-mg-film-kapli-tablet-medication-guide-1.pdf?v=44" },
  { title: "ALO 171: Nasıl destek alabilirim?", href: "https://alo171.saglik.gov.tr/TR-66752/nasil-destek-alabilirim-.html" },
];

export default function GuidePage() {
  return (
    <div className="wrap">
      <div className="page-head stack-sm narrow">
        <p className="eyebrow">Rehber</p>
        <h1>Yolda işine yarayacaklar</h1>
        <p className="lede">Kısa, kaynaklı notlar. Her madde herkese uymayabilir; sana iyi geleni seç.</p>
      </div>

      <article className="prose">
        <nav aria-label="Bu sayfada" className="card card-sunk">
          <ul className="small">
            <li><a href="#ilk-gunler">İlk günler</a></li>
            <li><a href="#yoksunluk">Yoksunluk belirtileri</a></li>
            <li><a href="#tetikleyiciler">Tetikleyiciler ve alışkanlıklar</a></li>
            <li><a href="#uyku">Uyku</a></li>
            <li><a href="#beslenme">Beslenme ve hareket</a></li>
            <li><a href="#stres">Stres</a></li>
            <li><a href="#destek">Sosyal destek</a></li>
            <li><a href="#kalicilik">Uzun vadede</a></li>
          </ul>
        </nav>

        <h2 id="ilk-gunler">İlk günler</h2>
        <p>
          Nikitabs kullanma talimatı, sigaranın tedavinin başından itibaren azaltılmasını ve en geç 5. günde tamamen bırakılmasını ister.
          Bırakma gününden önce evdeki çakmak, kül tablası ve kalan paketleri kaldırmak, o günü yoğun olmayan bir güne denk getirmek ve
          yakınlarına haber vermek işini kolaylaştırır.
        </p>
        <p>
          Bıraktıktan sonraki ilk saatlerde bile vücutta değişim başlar: Dünya Sağlık Örgütü&apos;ne göre 20 dakika içinde kalp hızı ve
          tansiyon düşer, 12 saat içinde kandaki karbonmonoksit düzeyi normale döner. 2–12 hafta içinde dolaşım ve akciğer fonksiyonu
          iyileşir, 1–9 ay içinde öksürük ve nefes darlığı azalır.
        </p>

        <h2 id="yoksunluk">Yoksunluk belirtileri</h2>
        <p>
          İstek, huzursuzluk, sinirlilik, odaklanma güçlüğü, uyku sorunları, iştah artışı ve kaygı ya da hüzün sık görülür. CDC&apos;ye göre bu
          belirtiler sigarasız kaldıkça azalır; huzursuzluk genellikle ilk günlerde ya da haftalarda belirgindir.
        </p>
        <ul>
          <li>Bu belirtilerin vücudun nikotinsiz düzene alışması olduğunu hatırlamak işe yarar.</li>
          <li>Odak gerektiren işleri ilk günlerde mümkünse hafiflet.</li>
          <li>
            Ruh hâlin birkaç hafta içinde düzelmezse ya da çok ağırlaşırsa bir sağlık profesyoneliyle konuş. Kullanma talimatı, sigarayı
            bırakmanın nadiren ağır duygu durum değişiklikleriyle ilişkili olabileceğini belirtir.
          </li>
        </ul>
        <p className="small muted">
          Bazı yan etkiler Nikitabs&apos;a bağlı da olabilir (ağız kuruluğu, bulantı, uyku sorunları gibi). Hangisinin ne olduğundan emin
          değilsen eczacına sor. Ayrıntılar <Link href="/nikitabs">Nikitabs bilgi sayfasında</Link>.
        </p>

        <h2 id="tetikleyiciler">Tetikleyiciler ve alışkanlıklar</h2>
        <p>
          NHS tetikleyicileri üç grupta toplar: rutinler (kahve, yemek sonrası, mola, telefon görüşmesi, uyanınca), duygular (stres, can
          sıkıntısı, öfke, hatta sevinç) ve ortamlar (içen biriyle olmak, alkol, dumanın kokusu). İstekler genellikle birkaç dakika sürer.
        </p>
        <ul>
          <li>Molalarını farklı saatte ya da farklı yerde ver; molada kısa bir yürüyüş yap.</li>
          <li>Yemekten sonra hemen kalk; dişlerini fırçala ya da şekersiz sakız çiğne.</li>
          <li>&quot;Hayır, teşekkürler, bıraktım&quot; gibi kısa bir cevabı önceden hazırla.</li>
          <li>İlk haftalarda alkol tetikleyici olabilir; mümkünse alkolsüz içecek seç.</li>
          <li>
            Her hafta seni neyin zorladığını ve neyin işe yaradığını not et. <Link href="/kriz">Zor an sayfasındaki</Link> tek dokunuşluk
            kayıt bunu senin için toplar.
          </li>
        </ul>

        <h2 id="uyku">Uyku</h2>
        <p>
          Uyku sorunları hem bırakmanın hem de ilacın yaygın etkilerindendir. Öğleden sonra ve akşam kafeinli içecekleri azaltmak, her gün
          aynı saatte yatıp kalkmak ve yatmadan önce ekranı bırakmak yardımcı olur. Uyku sorunu uzun sürerse hekimine danış.
        </p>

        <h2 id="beslenme">Beslenme ve hareket</h2>
        <p>
          İştah artışı sık görülür. Elinin altında meyve, sebze dilimleri ve su bulundurmak, yemeği yavaş yemek ve hareketi günlük rutine
          eklemek işe yarar. Kısa yürüyüşler hem isteği hem huzursuzluğu azaltabilir. Bu dönemde katı bir diyete başlamak yerine düzenli
          ve dengeli beslenmek çoğu kişi için daha sürdürülebilir.
        </p>

        <h2 id="stres">Stres</h2>
        <p>
          Sigaranın stresi azalttığı hissi büyük ölçüde yoksunluğun geçici olarak giderilmesinden gelir. Zor bir anda yavaş nefes (4 saniye
          al, 5 saniye tut, 6 saniyede ver), kısa bir yürüyüş ya da ortam değiştirmek iyi gelebilir. <Link href="/kriz">Zor an sayfasında</Link>{" "}
          adım adım bir akış var.
        </p>

        <h2 id="destek">Sosyal destek</h2>
        <p>
          Bir yakınından zorlandığında mesaj atabileceğin biri olmasını istemek, sigara içmeyen arkadaşlarla daha çok vakit geçirmek ve
          profesyonel destek almak bırakmayı kolaylaştırır. ALO 171 her gün 24 saat ücretsizdir; sigara bırakma polikliniklerinde tedavi
          ve ilaç desteği ücretsizdir. <Link href="/resmi-destek">Resmî destekler</Link>.
        </p>

        <h2 id="kalicilik">Uzun vadede</h2>
        <p>
          Dünya Sağlık Örgütü&apos;ne göre bir yıl sonra koroner kalp hastalığı riski içmeye devam eden birine göre yaklaşık yarıya iner. Bir
          kez kayarsan bunu bir son değil, öğrenilecek bir an olarak görmek önemli: neyin tetiklediğini not et, planına dön ve hekiminle ya
          da eczacınla paylaş.
        </p>
        <p className="small muted">
          E-sigara gibi ürünler bu rehberde bırakma yöntemi olarak önerilmez. Kanıtı yetersiz yöntemler (örneğin bazı bitkisel ürünler)
          kesin çözüm olarak sunulmaz.
        </p>

        <hr className="rule" />
        <Sources items={SOURCES} verified="12 Aralık 2026" />
      </article>
    </div>
  );
}
