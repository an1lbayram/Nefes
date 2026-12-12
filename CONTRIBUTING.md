# Katkıda bulunma / Contributing

Nefes'e katkı vermek istediğin için teşekkürler. *English below.*

## Türkçe

### Başlamadan önce

- Büyük bir değişiklik düşünüyorsan önce bir issue aç, birlikte konuşalım.
- Güvenlik açığı bulduysan issue açma; [SECURITY.md](SECURITY.md)'deki yolu izle.

### Tıbbi içerik

Bu projede en önemli kural şu: **tıbbi bilgi yalnızca resmî kaynaktan gelir.**

- Kullanım takvimi, günlük üst sınırlar, uyarılar ve yan etkiler Nikitabs'ın resmî kullanma talimatına (KT) ve kısa ürün bilgisine (KÜB) dayanır. Değişiklik önerirken kaynağı ve tarihini ekle, `docs/ARASTIRMA.md`'yi güncelle.
- Forum, sosyal medya ya da kişisel deneyim kaynak sayılmaz.
- Doz artırma, azaltma, telafi ya da çift doz önerisi yapan hiçbir değişiklik kabul edilmez.
- Uygulamanın ana panelinde, sayaçta ve bildirimlerde nötr bir dil kullanılır. Suçlayan ya da baskı kuran ifadeler kullanılmaz.

### Gizlilik

- Kişisel veya sağlık verisini sunucuya, analitiğe ya da loglara gönderen bir değişiklik kabul edilmez.
- Gizli anahtarları depoya koyma. `.env.example`'a yalnızca boş değer ekle.

### Geliştirme

```bash
npm install
npm run dev
```

Pull request açmadan önce:

```bash
npm run lint && npm run typecheck && npm test && npm run test:tz && npm run build
```

İş kuralı değiştiriyorsan (`src/lib`) test ekle. Arayüz değiştiriyorsan klavye ile kullanılabildiğini ve ekran okuyucuda anlamlı olduğunu kontrol et.

## English

- Open an issue before a large change. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
- Medical content must come from the official patient leaflet or summary of product characteristics, with source and date, and `docs/ARASTIRMA.md` updated. Forums, social media and personal experience are not sources.
- No change may suggest increasing, reducing, making up or doubling a dose.
- No change may send personal or health data to the server, analytics or logs. Never commit secrets.
- Before opening a pull request run `npm run lint && npm run typecheck && npm test && npm run test:tz && npm run build`, and add tests for changes in `src/lib`.
