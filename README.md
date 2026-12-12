# Nefes

Nikitabs tedavisini takip etmek ve sigarayı bırakma sürecini kolaylaştırmak için açık kaynak bir web uygulaması.

**Canlı site:** https://nefes-takip.vercel.app

[Türkçe](#türkçe) · [English](#english)

![Nefes ana sayfası](docs/screenshots/ana-sayfa.png)

---

## Türkçe

### Hikâye

Ben de Nikitabs kullanarak bu süreci yaşayan biriyim. Süreç içinde ilaç kullanımını takip etmenin, zamanlamayı kaçırmamanın ve motivasyonu korumanın ne kadar önemli olduğunu fark ettim. Hangi gün hangi aşamada olduğumu, o gün kaçıncı tableti aldığımı ve sıradaki saatin ne zaman geldiğini tek bir yerden görmek istedim.

Bu ihtiyaçtan yola çıkarak Nefes'i geliştirdim. Ama yalnızca kendim için değil, benim gibi bu değişimi gerçekleştirmek isteyen herkesin kullanabileceği bir araç olsun istedim. Bu yüzden Nefes ücretsiz ve açık kaynak: isteyen kullanabilir, isteyen geliştirebilir.

### Ne yapar

- **Tablet takibi:** "İlk tableti aldım" ile günün planı kurulur. Sonraki planlı saatler, günün aşaması ve günlük üst sınır her an görünür. Her tablet saatiyle kaydedilir, yanlış kayıtlar düzeltilebilir.
- **Güvenli sınırlar:** Günlük üst sınır aşılamaz. "Almadım" telafi ya da çift doz önermez, sonraki saati değiştirmez. Kişisel plan girilebilir ama kullanma talimatındaki sınırları aşan bir plan kaydedilemez.
- **Hatırlatmalar:** Sayfa kapalıyken de çalışan Web Push bildirimleri. Metin nötrdür: "Takip zamanın geldi. Günlük planını kontrol etmek ister misin?" İstenince kapatılır.
- **Sayaç ve tasarruf:** Bırakma anından bu yana geçen süre canlı olarak, tahmini tasarruf ve alınmayan paket sayısı.
- **İlerleme:** Haftalık ve aylık tablet kayıtları, takip edilen günler, ilk 20 dakikadan 15 yıla kadar kilometre taşları ve her birinde vücutta olanları anlatan kaynaklı küçük kartlar (WHO, NHS, CDC).
- **Zor an:** Tek dokunuşla 5 dakikalık erteleme sayacı, nefes egzersizi, adım adım yapılacaklar ve ALO 171.
- **Zor an günlüğü:** Bir zor anı şiddeti ve tetikleyicisiyle tek dokunuşla kaydet. İlerleme sayfası en zor saatleri ve en sık tetikleyicileri gösterir.
- **Neden bırakıyorum:** Kendi bırakma nedenlerini yaz; zor an sayfasında en üstte görünür.
- **Görüşme özeti:** Tablet kayıtları, zor anlar ve yan etki ya da soru notların, hekim ya da eczacıya göstermek için yazdırılabilir tek sayfada. Teşhis ya da doz önerisi içermez.
- **Takvime ekle:** Planındaki tablet saatleri, bildirimlere yedek olarak takvime aktarılan bir `.ics` dosyası. Cihazda oluşturulur.
- **Paylaşım kartı:** "X gündür sigarasızım" görseli tarayıcıda çizilir, paylaşılır ya da indirilir. Kartta sağlık ya da ilaç bilgisi yoktur.
- **İki dil:** Türkçe ve İngilizce arayüz (`/en`), bildirim metinleri dahil.
- **Rehber ve resmî destek:** Yoksunluk, tetikleyiciler, uyku, beslenme, hareket; ALO 171, sigara bırakma poliklinikleri, MHRS. Her bölümde kaynak bağlantısı ve son doğrulama tarihi.
- **Telefona eklenebilir:** PWA olarak Ana Ekran'a eklenir, çevrimdışı açılır.

| Bugün | Zor an | İlerleme |
| --- | --- | --- |
| ![Bugün paneli](docs/screenshots/panel.png) | ![Zor an sayfası](docs/screenshots/zor-an.png) | ![İlerleme sayfası](docs/screenshots/ilerleme.png) |

Ekran görüntüleri canlı sitede, örnek verilerle alındı.

### Sağlık bilgilendirmesi

Nefes bir sağlık hizmeti değildir ve doktor ya da eczacı yerine geçmez. Uygulamadaki plan, Nikitabs'ın resmî kullanma talimatından (22.12.2022) alınmıştır; kişisel tedavi planını hekiminiz veya eczacınız belirler. Doz artırma, azaltma veya telafi önerisi yapılmaz. Ciddi bir yan etki fark ederseniz ilacı bırakıp bir sağlık profesyoneline başvurun. Acil durumda **112**'yi arayın.

Nikitabs, Nobel İlaç'ın ticari markasıdır. Bu proje Nobel İlaç ile bağlantılı değildir.

Tıbbi bilgilerin kaynakları: [docs/ARASTIRMA.md](docs/ARASTIRMA.md)

### Gizlilik ve güvenlik

- Hesap yok, giriş yok. Tüm kayıtlar yalnızca sizin tarayıcınızda (`localStorage`) durur.
- Bildirimler için sunucuya yalnızca tarayıcının push aboneliği ve bildirim saatleri gider. Bu bilgi şifrelenmiş olarak kuyrukta bekler, gönderildikten sonra silinir. Sağlık bilgisi gönderilmez.
- Vercel Web Analytics ve Speed Insights yalnızca sayfa görüntüleme ve performans ölçer; kişisel veya sağlık verisi gönderilmez.
- Ayarlar sayfasından tüm verilerinizi indirebilir veya silebilirsiniz.
- Ayrıntılar: [Gizlilik sayfası](https://nefes-takip.vercel.app/gizlilik), güvenlik açığı bildirimi: [SECURITY.md](SECURITY.md)

### Teknoloji

Next.js 16 (App Router), React 19, TypeScript, zod, Web Push (`web-push`), Vercel Queues, Vercel Web Analytics ve Speed Insights. Testler: Vitest, Playwright, axe-core. Veritabanı yok, harici font yok, CSS kütüphanesi yok.

Nasıl çalıştığı: [docs/MIMARI.md](docs/MIMARI.md)

### Kurulum

Gereksinim: Node.js 22 veya üzeri.

```bash
git clone https://github.com/an1lbayram/nefes.git
cd nefes
npm install
cp .env.example .env.local   # bildirim için anahtarları doldurun (isteğe bağlı)
npm run dev
```

http://localhost:3000 adresinde açılır. Bildirim anahtarları olmadan da her şey çalışır, yalnızca bildirim bölümü kapalı görünür. Service worker yalnızca production derlemesinde kaydolur (`npm run build && npm start`).

### Ortam değişkenleri

| Değişken | Açıklama |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Sitenin adresi (canonical, sitemap, Open Graph) |
| `NEXT_PUBLIC_REPO_URL` | Depo bağlantısı |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Web Push açık anahtarı |
| `VAPID_PRIVATE_KEY` | Web Push gizli anahtarı (**gizli**) |
| `VAPID_SUBJECT` | Push servisine iletişim adresi, sitenin https adresi |
| `REMINDER_PAYLOAD_KEY` | Kuyruktaki aboneliği şifreleyen 32 baytlık anahtar, base64 (**gizli**) |

Anahtar üretmek: `npx web-push generate-vapid-keys` ve `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. Gerçek değerleri depoya koymayın.

### Testler

```bash
npm test            # birim ve entegrasyon testleri
npm run test:tz     # aynı testler Berlin ve New York saat diliminde
npm run lint
npm run typecheck
npm run build
npx playwright install chromium webkit
npm run test:e2e    # uçtan uca testler (önce build alın)
```

Hepsi GitHub Actions'ta her gönderimde çalışır.

### Katkıda bulunma

Hata bildirimleri, öneriler ve pull request'ler memnuniyetle karşılanır. Başlamadan önce [CONTRIBUTING.md](CONTRIBUTING.md)'yi okuyun. Tıbbi içerikle ilgili değişikliklerde resmî kaynak göstermek zorunludur.

### Lisans

[MIT](LICENSE)

---

## English

### Story

I'm going through this process myself with Nikitabs. Along the way I noticed how much it matters to keep track of the medicine, not to miss the timing and to keep my motivation up. I wanted one place that shows which stage I'm in, how many tablets I've taken that day and when the next one is due.

Nefes grew out of that need. But I didn't want to build it only for myself; I wanted something that anyone making the same change could use. That's why Nefes ("breath" in Turkish) is free and open source: anyone can use it, and anyone can improve it.

### What it does

- **Tablet tracking:** tapping "I took the first tablet" sets up the day. The next planned times, the current stage and the daily maximum are always visible. Every tablet is logged with its time, and mistakes can be corrected.
- **Safe limits:** the daily maximum can't be exceeded. "Not taken" never suggests a make-up or double dose and never moves the next time. A personal plan can be entered, but one that exceeds the official leaflet's limits can't be saved.
- **Reminders:** Web Push notifications that work when the page is closed, with neutral wording. They can be turned off at any time.
- **Counter and savings:** live time since the quit moment, estimated savings and packs not bought.
- **Progress:** weekly and monthly tablet logs, tracked days, milestones from the first 20 minutes to 15 years, each with a small sourced card on what changes in the body (WHO, NHS, CDC).
- **Hard moments:** one tap to a 5-minute delay timer, a breathing exercise, step-by-step actions and Turkey's free quit line ALO 171.
- **Craving log:** log a craving's strength and trigger with one tap. The Progress page shows the hardest hours and the most common triggers.
- **Why I'm quitting:** write your own reasons; they show first on the craving help page.
- **Appointment summary:** tablet records, hard moments and your notes on side effects or questions, on one printable page for a doctor or pharmacist. No diagnosis, no dose advice.
- **Add to calendar:** the tablet times from your plan as an `.ics` file, a backup to notifications. Made on the device.
- **Share card:** an "X days smoke-free" image drawn in the browser, shared or downloaded. It holds no health or medicine details.
- **Two languages:** Turkish and English (`/en`), notifications included.
- **Guide and official support:** withdrawal, triggers, sleep, food, activity; ALO 171, smoking cessation clinics, MHRS appointments. Every section shows its sources and the date they were last checked.
- **Installable:** works as a PWA and opens offline.

Screenshots (taken on the live site with sample data): [today](docs/screenshots/panel.png), [hard moment](docs/screenshots/zor-an.png), [progress](docs/screenshots/ilerleme.png).

The interface is in Turkish, since the medicine and the support services it covers are in Turkey.

### Health notice

Nefes is not a medical service and does not replace a doctor or pharmacist. The plan comes from the official Nikitabs patient leaflet (22.12.2022); your personal plan is set by your doctor or pharmacist. The app never suggests increasing, reducing or making up doses. If you notice a serious side effect, stop and contact a health professional. In an emergency in Turkey call **112**.

Nikitabs is a trademark of Nobel İlaç. This project is not affiliated with Nobel İlaç.

Sources for the medical content: [docs/ARASTIRMA.md](docs/ARASTIRMA.md) (Turkish).

### Privacy and security

- No account, no sign-in. All records stay in your browser (`localStorage`).
- For reminders, only the browser's push subscription and the reminder times reach the server. They wait encrypted in a queue and are deleted after delivery. No health data is sent.
- Vercel Web Analytics and Speed Insights measure page views and performance only; no personal or health data is sent.
- You can download or delete all your data from the Settings page.
- Reporting a vulnerability: [SECURITY.md](SECURITY.md)

### Tech stack

Next.js 16 (App Router), React 19, TypeScript, zod, Web Push (`web-push`), Vercel Queues, Vercel Web Analytics and Speed Insights. Tests: Vitest, Playwright, axe-core. No database, no external fonts, no CSS framework.

How it works: [docs/MIMARI.md](docs/MIMARI.md) (Turkish).

### Getting started

Requires Node.js 22 or later.

```bash
git clone https://github.com/an1lbayram/nefes.git
cd nefes
npm install
cp .env.example .env.local   # fill in the keys for notifications (optional)
npm run dev
```

Open http://localhost:3000. Everything works without the push keys; only the notification section is disabled. The service worker registers in production builds only (`npm run build && npm start`).

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Site address (canonical, sitemap, Open Graph) |
| `NEXT_PUBLIC_REPO_URL` | Repository link |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Web Push public key |
| `VAPID_PRIVATE_KEY` | Web Push private key (**secret**) |
| `VAPID_SUBJECT` | Contact for push services, the site's https address |
| `REMINDER_PAYLOAD_KEY` | 32-byte base64 key that encrypts queued subscriptions (**secret**) |

Generate keys with `npx web-push generate-vapid-keys` and `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. Never commit real values.

### Tests

```bash
npm test            # unit and integration tests
npm run test:tz     # the same tests in the Berlin and New York time zones
npm run lint
npm run typecheck
npm run build
npx playwright install chromium webkit
npm run test:e2e    # end-to-end tests (build first)
```

All of them run in GitHub Actions on every push.

### Contributing

Issues, ideas and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first. Changes to medical content must cite an official source.

### License

[MIT](LICENSE)
