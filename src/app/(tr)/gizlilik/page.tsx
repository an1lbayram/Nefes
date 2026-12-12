import Link from "next/link";
import { pageMetadata, SITE } from "@/lib/site";
import { CookieSettingsButton } from "@/components/consent/CookieSettingsButton";

export const metadata = pageMetadata("tr", "privacy", {
  title: "Gizlilik ve KVKK",
  description: "Nefes hangi veriyi nerede tutar, neyi tutmaz ve verilerini nasıl silersin.",
});

export default function PrivacyPage() {
  return (
    <div className="wrap">
      <div className="page-head stack-sm narrow">
        <p className="eyebrow">Gizlilik</p>
        <h1>Verilerin sende kalır</h1>
        <p className="lede">Nefes&apos;te hesap yok. Adın, e-postan ya da telefonun sorulmaz.</p>
      </div>

      <article className="prose">
        <h2>Cihazında tutulanlar</h2>
        <p>
          Tedavi başlangıç tarihin, bırakma tarihin, günlük ortalama adet ve paket fiyatı, tablet planın, tablet kayıtların, zor an
          günlüğün (istek geldiği saat, şiddeti ve seçtiğin tetikleyici), bırakma nedenlerin ve görüşme notların yalnızca bu tarayıcının yerel depolamasında (localStorage)
          tutulur. Bu veriler Nefes sunucusuna gönderilmez. Çerez tercihin de aynı yerde tutulur.
        </p>
        <p>
          Paylaşım kartı da tarayıcında çizilir; görsel sunucuya yüklenmez. Paylaşmayı seçersen cihazının paylaşım menüsü açılır ve
          görseli kiminle paylaşacağına sen karar verirsin. Kartta sağlık ya da ilaç bilgisi yer almaz; biriken tutar yalnızca sen
          işaretlersen eklenir.
        </p>

        <h2>Hatırlatmalar açıksa</h2>
        <p>
          Bildirimleri açarsan, tarayıcının bildirim adresi (push aboneliği) ve sıradaki hatırlatmaların saati, bildirimin zamanında gelmesi
          için Vercel&apos;in kuyruk hizmetine gönderilir. Bildirim adresi şifrelenmiş olarak saklanır ve mesaj en fazla 7 gün sonra silinir.
          Bu kayıtta tablet sayın, sağlık bilgin ya da kim olduğunu gösteren bir bilgi yoktur. Bildirimleri kapattığında ya da verilerini
          sildiğinde abonelik iptal edilir ve sırada bekleyen hatırlatmalar teslim edilmez.
        </p>

        <h2 id="cerezler">Çerezler ve tercihlerin</h2>
        <p>
          Nefes çerez kullanmaz, reklam göstermez ve seni başka sitelerde izlemez. Tarayıcında tutulanlar iki gruptur:
        </p>
        <ul>
          <li>
            <strong>Zorunlu, her zaman açık:</strong> tablet kayıtların, zor an günlüğün ve planın, çerez tercihin, sitenin internetsiz de açılması için
            sayfa önbelleği ve hatırlatmaları açarsan bildirim aboneliği. Bunlar olmadan site çalışmaz.
          </li>
          <li>
            <strong>Ziyaret istatistikleri, isteğe bağlı:</strong> sitenin nasıl kullanıldığını ve ne kadar hızlı açıldığını anlamak için
            Vercel Web Analytics ve Speed Insights. Bu araçlar çerez kullanmaz; sayfa adresi, tarayıcı türü ve ülke gibi toplu bilgileri
            kaydeder. Tablet kayıtların, zor an günlüğün, nedenlerin, notların, tarihlerin ya da sağlıkla ilgili herhangi bir bilgin bu araçlara gönderilmez. Sen izin vermedikçe
            yüklenmezler.
          </li>
        </ul>
        <p>
          Seçimin 12 ay saklanır, sonra yeniden sorulur. İstediğin zaman değiştirebilirsin; izni geri aldığında istatistik gönderimi hemen
          durur.
        </p>
        <p>
          <CookieSettingsButton className="btn">Çerez tercihlerini aç</CookieSettingsButton>
        </p>

        <h2>Verilerini dışa aktarma ve silme</h2>
        <p>
          <Link href="/panel/ayarlar#veri">Ayarlar</Link> sayfasından tüm verilerini JSON dosyası olarak indirebilir, başka bir cihazda içe
          aktarabilir ya da tamamen silebilirsin. Tarayıcının site verilerini temizlemek de kayıtları siler.
        </p>

        <h2>KVKK</h2>
        <p>
          Nefes, kişisel verileri kendi sunucusunda toplamaz ve işlemez; sağlık bilgilerin cihazından çıkmaz. Hatırlatma için kullanılan
          bildirim adresi yalnızca bu amaçla ve yukarıdaki süreyle sınırlı olarak işlenir. Sorun ya da talebin için proje deposunda{" "}
          <a href={`${SITE.repo}/issues`} rel="noopener">
            bir kayıt açabilirsin
          </a>
          .
        </p>

        <h2>Sağlık uyarısı</h2>
        <p>
          Nefes bir sağlık hizmeti ya da tıbbi cihaz değildir; hekim, eczacı veya kullanma talimatının yerini tutmaz. Dozu değiştirmeden önce
          mutlaka hekimine ya da eczacına danış. Acil bir durumda 112&apos;yi ara.
        </p>
      </article>
    </div>
  );
}
