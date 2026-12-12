# Nefes – Mimari

Bu belge Nefes'in nasıl kurulduğunu, neden böyle kurulduğunu ve bilinen sınırlarını anlatır. Tıbbi içeriğin kaynakları için [ARASTIRMA.md](./ARASTIRMA.md).

## 1. Genel bakış

```
Tarayıcı (Next.js istemci bileşenleri)
 ├─ localStorage "nefes:v1"  ← tüm kişisel kayıtlar burada, sunucuya gitmez
 ├─ Service worker (public/sw.js)  ← çevrimdışı kabuk + push bildirimleri
 └─ POST /api/reminders  ← yalnızca push aboneliği ve bildirim saatleri
        │
        ▼
Vercel Function ──send(delaySeconds)──▶ Vercel Queues (topic: nefes-reminders)
                                              │  vakti gelince
                                              ▼
                               /api/queues/reminder ──web-push──▶ tarayıcının push servisi
```

- **Next.js 16 (App Router)**, React 19, TypeScript. Sayfaların neredeyse tamamı statik üretilir; dinamik olan yalnızca üç API rotasıdır.
- **Veritabanı yok.** Hesap, giriş, sunucuda profil yok. Bu, sağlık verisinin sunucuya hiç gelmemesi için bilinçli bir tercih.
- **Stil:** tek bir `globals.css` tasarım sistemi (renk, tipografi, boşluk belirteçleri, bileşen sınıfları). Harici font yok; sistem fontları kullanılır.

## 2. Klasör yapısı

| Klasör | İçerik |
| --- | --- |
| `src/app/` | Sayfalar, API rotaları, `manifest`, `sitemap`, `robots`, Open Graph görseli |
| `src/components/` | Paylaşılan bileşenler (başlık, alt bilgi, sekme çubuğu, modal, ikonlar) |
| `src/components/panel/` | Kurulum, Bugün paneli, tablet kartı, ilerleme, ayarlar |
| `src/components/crisis/` | 5 dakika sayacı ve nefes egzersizi |
| `src/lib/` | Saf iş mantığı: plan, zaman, doz kayıtları, tasarruf, kilometre taşları, istatistik, şema, depolama |
| `src/server/` | Yalnızca sunucuda çalışan kod: şifreleme, hatırlatma planlama, web push |
| `tests/unit`, `tests/integration`, `tests/e2e` | Vitest birim ve entegrasyon testleri, Playwright uçtan uca testler |
| `docs/` | Araştırma ve mimari belgeleri |

İş kuralları `src/lib` içinde, arayüzden bağımsız ve saf fonksiyonlar olarak durur. Testlerin büyük kısmı bu katmanı hedefler.

## 3. Veri modeli ve saklama

- Tek bir JSON belgesi, `localStorage` içinde `nefes:v1` anahtarıyla. Şema `src/lib/schema.ts` içinde zod ile tanımlı ve sürümlü (`version: 1`).
- Okurken şema doğrulanır. Bozuk veri sessizce silinmez; kullanıcıya "Kayıtlar okunamadı" ekranı gösterilir, yedeği içe aktarma ya da sıfırlama seçeneği sunulur.
- Ayarlar sayfasından JSON yedek indirilebilir, içe aktarılabilir ve tüm veri silinebilir. Silme, kuyruktaki hatırlatmaları da geçersiz kılar (bkz. 5.4).
- Farklı sekmeler `storage` olayıyla eşitlenir.

## 4. Zaman ve tedavi günü

- **Takip günü 04:00'te başlar.** Gece 00:00–03:59 arasındaki kayıtlar bir önceki takip gününe sayılır. Böylece gece yarısını geçen bir günün planı ortadan bölünmez.
- **Tedavi günü** = (bugünün takip günü − başlangıç tarihi) + 1. Fark `Date.UTC` ile takvim günü olarak hesaplanır; yaz saati geçişlerinde 23 ya da 25 saatlik günler sonucu değiştirmez.
- **Günün planı ilk tabletten kurulur.** Sonraki saatler ilk tabletin gerçek anına aralık eklenerek (milisaniye cinsinden) bulunur, duvar saatine göre değil. Yaz saati değişse de iki tablet arası gerçek süre aynı kalır.
- Bir tablet erken ya da geç alınsa bile planlı saatler **kaymaz**. "Almadım" sonraki saati değiştirmez ve telafi önermez.
- Günlük üst sınıra ulaşınca kayıt eklenemez. Plan, takip gününün bittiği 04:00'ı geçen saat üretmez.
- Saat dilimi tarayıcıdan alınır. Testler İstanbul, Berlin, New York (yaz saati olan), UTC ve Kolkata saat dilimlerinde çalıştırılır.

## 5. Hatırlatmalar

### 5.1 Neden bu tasarım

Sayfa kapalıyken bildirim göndermek için sunucunun "vakti gelince" bir şey tetiklemesi gerekir. Değerlendirilen seçenekler:

| Seçenek | Sonuç |
| --- | --- |
| Sadece sayfa içi zamanlayıcı | Sayfa kapanınca çalışmaz. Reddedildi. |
| Vercel Cron | Hobby planda günde bir kez çalışabilir; dakikalık hatırlatma için yetersiz. |
| Veritabanı + dakikalık tarama | Sunucuda kullanıcı aboneliği ve saatleri saklamak gerekir; ek servis ve maliyet. |
| Upstash QStash vb. | Pazar yeri kurulumu ve ayrı hesap gerektirir. |
| **Vercel Queues, gecikmeli mesaj** | Her hatırlatma kendi gecikmesiyle kuyruğa girer, vakti gelince fonksiyon tetiklenir. Sunucuda kalıcı kayıt yok. **Seçildi.** |

### 5.2 Akış

1. Kullanıcı Ayarlar'dan bildirimleri açar; tarayıcı izni istenir ve push aboneliği oluşturulur.
2. İstemci (`useReminderSync`), önümüzdeki 24 saat içindeki planlı saatleri hesaplar (`src/lib/reminder-plan.ts`) ve `POST /api/reminders` ile gönderir. Gövdede yalnızca push aboneliği ve `{ id, at }` çiftleri vardır; tablet sayısı, plan veya sağlık bilgisi yoktur.
3. Sunucu aboneliği **AES-256-GCM ile mühürler** (`REMINDER_PAYLOAD_KEY`) ve her saat için gecikmeli bir kuyruk mesajı gönderir.
4. Vakti gelince `/api/queues/reminder` mesajı açar ve nötr metinli bildirimi gönderir: "Takip zamanın geldi. Günlük planını kontrol etmek ister misin?"
5. Bildirime dokununca `/panel` açılır.

### 5.3 Tekrar ve gecikmeler

- Her bildirimin `tag` değeri takip günü ve sıra numarasından oluşur; aynı saat için ikinci bir bildirim öncekinin yerine geçer, ikinci kez görünmez.
- 90 dakikadan eski kalmış bir mesaj gönderilmez.
- İstemci, kuyruğa verdiği saatleri `settings.scheduled` içinde tutar ve yalnızca yeni saatleri gönderir.

### 5.4 İptal

Kuyruktaki bir mesaj tek tek silinemez. Plan değişince ya da bildirimler kapatılınca istemci push aboneliğini yeniler (eskisini iptal eder). Eski abonelik adresine giden mesajlar push servisinden 404/410 alır ve düşer. Bu yüzden iptal, sunucuda kayıt tutmadan çalışır.

### 5.5 Kötüye kullanıma karşı

- `POST /api/reminders` yalnızca aynı kökenden gelen isteği kabul eder (`Origin` kontrolü).
- İstek gövdesi zod ile doğrulanır; tek istekte en fazla 8 hatırlatma, en fazla 24 saat ileri.
- Push adresi yalnızca bilinen push servislerinin alan adları olabilir (FCM, Mozilla, Apple, Microsoft).
- Kuyruk mesajları en geç teslim zamanı + 3 saat sonra silinir.

## 6. Güvenlik başlıkları

`next.config.ts` her yanıta şunları ekler: sıkı bir Content-Security-Policy (yalnızca kendi kaynakları ve Vercel Analytics/Speed Insights uç noktaları), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` (kamera, mikrofon, konum kapalı) ve HSTS. `X-Powered-By` kapalıdır.

## 7. Analitik

Vercel Web Analytics ve Speed Insights bileşenleri `layout.tsx` içinde yüklenir. Yalnızca sayfa görüntüleme ve performans ölçümleri gider. Özel olay gönderilmez; tablet kayıtları, tarihler veya tutarlar analitiğe girmez. Panel sayfalarının adresleri kişisel bilgi taşımaz.

## 8. Ortam değişkenleri

| Değişken | Ne için | Gizli mi |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical adresler, sitemap, Open Graph | Hayır |
| `NEXT_PUBLIC_REPO_URL` | Alt bilgideki depo bağlantısı | Hayır |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Push aboneliği (tarayıcıya gider) | Hayır |
| `VAPID_PRIVATE_KEY` | Push mesajlarını imzalamak | **Evet** |
| `VAPID_SUBJECT` | Push servisine iletişim adresi (sitenin https adresi) | Hayır |
| `REMINDER_PAYLOAD_KEY` | Kuyruktaki aboneliği şifrelemek (32 bayt, base64) | **Evet** |

Anahtar üretmek için: `npx web-push generate-vapid-keys` ve `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.

VAPID anahtarları yoksa uygulama çalışır, yalnızca bildirim bölümü kapalı görünür.

## 9. Testler

| Komut | Kapsam |
| --- | --- |
| `npm test` | Birim + entegrasyon (Vitest). Plan doğrulama, tedavi günü, 04:00 sınırı, yaz saati, slot ızgarası, üst sınır, telafi önermeme, tasarruf, depolama/şema, hatırlatma planı, şifreleme, API rotaları |
| `npm run test:tz` | Aynı testler Berlin ve New York saat diliminde |
| `npm run test:e2e` | Playwright: kurulum, doğrulama hataları, ilk tablet, erken alım uyarısı, "Almadım", günlük üst sınır, 04:00'te yeni gün, sayaç ve tasarruf, yedek indirme/silme/içe aktarma, kriz sayfası, güvenlik başlıkları, axe erişilebilirlik taraması. Masaüstü Chrome, Android (Pixel 7) ve iPhone 14 profiliyle WebKit |
| `npm run lint`, `npm run typecheck`, `npm run build` | Statik kontroller |

CI (`.github/workflows/ci.yml`) bunların hepsini her gönderimde çalıştırır.

## 10. Bilinen sınırlar

- **Gerçek iPhone'da test edilmedi.** E2E testlerinde iPhone profiliyle WebKit kullanılır; bu, iOS Safari'nin yakın bir taklididir ama gerçek cihaz değildir. iOS'ta bildirimler yalnızca uygulama Ana Ekran'a eklendiğinde (iOS 16.4+) çalışır; uygulama bunu kullanıcıya anlatır.
- **Hatırlatmalar 24 saat ileriye kurulur.** Uygulama en az günde bir kez açılmazsa ertesi günün ilk hatırlatması dışında yeni hatırlatma kurulmaz. Uygulama, her açılışta ve görünür olduğunda kuyruğu tazeler.
- **Push teslimi garanti değildir.** Tarayıcı, işletim sistemi ve pil tasarrufu ayarları bildirimleri geciktirebilir ya da engelleyebilir. Ayarlar sayfası "Bildirim gelmezse" başlığı altında bunu anlatır.
- **Veri tek cihazda durur.** Cihazlar arası eşitleme yok; taşımak için yedek dosyası kullanılır. Tarayıcı verisi silinirse kayıtlar da silinir.
- **API'de istek sınırı yok.** Köken kontrolü ve istek başına sınır var, ama IP başına hız sınırı yok. Kötüye kullanım görülürse Vercel Firewall kuralı eklenebilir.
- **Vercel Queues** bu yazı yazıldığında beta. Ücretsiz kullanım kotası dahilinde kalır; kullanım artarsa maliyet gözden geçirilmeli.
