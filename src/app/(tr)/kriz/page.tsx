import Link from "next/link";
import { CravingLogger } from "@/components/cravings/CravingLogger";
import { ReasonsCard } from "@/components/reasons/ReasonsCard";
import { Breathing } from "@/components/crisis/Breathing";
import { DelayTimer } from "@/components/crisis/DelayTimer";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("tr", "crisis", {
  title: "Zor an",
  description:
    "İstek geldiğinde adım adım: beş dakikalık erteleme, nefes egzersizi, zor anı tek dokunuşla kaydetme ve ücretsiz destek hatları.",
});

export default function CrisisPage() {
  return (
    <div className="wrap narrow">
      <div className="page-head stack-sm">
        <p className="eyebrow">Zor an</p>
        <h1>Şu an zorlanıyorsan</h1>
        <p className="lede">Bu his geçer. Aşağıdaki adımları sırayla dene; hepsini yapman gerekmiyor.</p>
      </div>

      <div className="stack-lg">
        <ReasonsCard />

        <section className="card" aria-labelledby="k-bekle">
          <h2 id="k-bekle" className="visually-hidden">
            Beş dakika bekle
          </h2>
          <DelayTimer />
        </section>

        <CravingLogger />

        <section className="card" aria-labelledby="k-nefes">
          <h2 id="k-nefes" style={{ fontSize: "var(--step-2)", textAlign: "center" }}>
            Nefesini yavaşlat
          </h2>
          <Breathing />
        </section>

        <section aria-labelledby="k-adimlar" className="stack">
          <h2 id="k-adimlar" style={{ fontSize: "var(--step-2)" }}>
            Sonra bunlardan birini seç
          </h2>
          <ol className="steps">
            <li>
              <h3>Bir bardak su iç</h3>
              <p className="muted">Yavaş yudumlarla. Ağzını ve ellerini meşgul eder.</p>
            </li>
            <li>
              <h3>Ortamı değiştir</h3>
              <p className="muted">Odadan çık, pencereyi aç, isteğin geldiği yerden birkaç dakika uzaklaş.</p>
            </li>
            <li>
              <h3>Kısa bir yürüyüş</h3>
              <p className="muted">Beş-on dakikalık bir yürüyüş, merdiven inip çıkmak ya da biraz esneme.</p>
            </li>
            <li>
              <h3>Ağzını ve ellerini oyala</h3>
              <p className="muted">Şekersiz sakız, havuç ya da salatalık; elinde bir kalem, stres topu ya da telefonunda kısa bir oyun.</p>
            </li>
            <li>
              <h3>Dikkatini başka yere ver</h3>
              <p className="muted">Birine mesaj at, bir şarkı aç, bulaşığı yıka. Küçük ve hemen yapılabilecek bir iş seç.</p>
            </li>
            <li>
              <h3>Tetikleyiciyi not et</h3>
              <p className="muted">
                Ne oldu da istek geldi? Kahve, stres, belli bir saat, belli biri… Yukarıdaki kayıt, en zor saatlerini ve en sık
                tetikleyicilerini İlerleme sayfasında gösterir; bilmek, bir dahakine hazırlıklı olmanı sağlar.
              </p>
            </li>
            <li>
              <h3>Birini ara</h3>
              <p className="muted">
                Bu süreçte yanında olan birine kısa bir mesaj ya da arama. Profesyonel destek istersen ALO 171 her gün 24 saat ücretsiz.
              </p>
            </li>
          </ol>
        </section>

        <section className="card stack" aria-labelledby="k-destek">
          <h2 id="k-destek" style={{ fontSize: "var(--step-2)" }}>
            Ücretsiz destek
          </h2>
          <div className="grid grid-2">
            <a className="btn btn-primary btn-large" href="tel:171">
              ALO 171&apos;i ara
            </a>
            <a className="btn btn-large" href="tel:112">
              Acil durum: 112
            </a>
          </div>
          <p className="small muted">
            ALO 171 Sigara Bırakma Danışma Hattı ücretsizdir. Sigara bırakma poliklinikleri için randevuyu MHRS&apos;den ya da 182&apos;den
            alabilirsin. Ayrıntılar <Link href="/resmi-destek">resmî destek sayfasında</Link>.
          </p>
          <p className="small muted">
            Göğüs ağrısı, nefes darlığı, bayılma ya da kendine zarar verme düşüncesi gibi bir durum varsa beklemeden 112&apos;yi ara.
          </p>
        </section>

        <p className="small faint">
          Bir kez içtiysen bu her şeyin bittiği anlamına gelmez. Kendini suçlamadan planına geri dön ve olanı hekiminle ya da eczacınla
          paylaş; tablet kullanırken sigara içmek nikotin fazlalığına yol açabilir.
        </p>
      </div>
    </div>
  );
}
