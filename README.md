# Reyon Market

**Fırat Ayer** tarafından geliştirilmiş market uygulaması. Ürünler [DummyJSON](https://dummyjson.com/docs/products) API'sinden gelir.

![Ürün listesi](docs/products-light.png)

| Ürün detayı                       | Gece teması, İngilizce, reyon seçimi |
| --------------------------------- | ------------------------------------ |
| ![Detay](docs/product-detail.png) | ![Gece](docs/products-dark-en.png)   |

| Sepetten kaldırma onayı  | Sipariş özeti                 |
| ------------------------ | ----------------------------- |
| ![Modal](docs/modal.png) | ![Sipariş](docs/checkout.png) |

| Mobil sepet                     | Mobil sipariş onayı             |
| ------------------------------- | ------------------------------- |
| ![Mobil sepet](docs/m-cart.png) | ![Mobil onay](docs/m-order.png) |

## Çalıştırma

Node.js 20.19 veya üzeri gerekir.

```bash
npm install
npm run dev
```

| Komut              | Ne yapar                                  |
| ------------------ | ----------------------------------------- |
| `npm run check`    | Biçim, lint, test ve derlemeyi çalıştırır |
| `npm test`         | Testleri çalıştırır                       |
| `npm run test:e2e` | Uçtan uca testleri çalıştırır             |
| `npm run build`    | `dist/` klasörüne üretim derlemesi alır   |
| `npm run preview`  | Üretim derlemesini yerelde açar           |

## Ekranlar

- **Ürünler:** ada göre arama, görselli reyon şeridi, indirime, önem derecesine ve fiyata göre sıralama, miktar seçerek sepete ekleme, favorileme, ürün ekleme / düzenleme / silme.
- **Ürün detayı:** görseller, marka, açıklama, stok durumu, kargo, garanti ve iade koşulları, yorumlar, benzer ürünler, miktar seçerek sepete ekleme ve favorileme.
- **Favoriler:** favori ürünler ve buradan sepete ekleme.
- **Sepet:** miktar artırma ve azaltma, onaylı kaldırma, anlık toplam. Ürün zaten favorideyse modalda yalnızca "Ürünü sepetten çıkar" düğmesi görünür.
- **Teslimat adresi:** kayıtlı adresler ve Formik + Yup ile doğrulanan adres formu.
- **Sipariş özeti ve onay:** adres ve ürünlerin son kontrolü, ardından sipariş numaralı onay ekranı.
- **Siparişlerim:** verilen siparişler, ürün dökümü ve teslimat adresiyle.

## Testler

- **Birim ve bileşen testleri** (`src/**/*.test.tsx`): Vitest ve Testing Library.
- **Uçtan uca testler** (`e2e/`): Playwright ile masaüstü Chromium ve iPhone boyutunda WebKit. Sipariş akışını, gerçek tarayıcı isteyen pencere ve menü davranışlarını, erişilebilirliği (axe) ve telefon ve tablet genişliğinde taşmayı dener. API taklit edilir. İlk çalıştırmadan önce tarayıcılar indirilmelidir: `npx playwright install chromium webkit`.
- **GitHub Actions** her gönderimde ikisini de çalıştırır.

## Teknolojiler

React 19, TypeScript, Redux Toolkit ve RTK Query, react-router-dom, SCSS Modules, Formik + Yup, i18next, Vite, Vitest + Testing Library, Playwright, ESLint, Prettier.

## Klasör yapısı

```
src/
├── app/         store, kalıcılık, rotalar
├── components/  yeniden kullanılabilir, tipli bileşenler
├── features/    alan bazlı kod: products, cart, favorites, addresses, settings, toast
├── pages/       rotalara karşılık gelen ekranlar
├── i18n/        Türkçe ve İngilizce metinler
├── styles/      tema değişkenleri ve mixin'ler
├── test/        test kurulumu ve yardımcıları
└── utils/       ortak yardımcılar
```

## Kararlar

- **CRUD değişiklikleri oturumluktur.** DummyJSON yazma isteklerini kabul eder ama saklamaz. İstekler gerçekten gönderilir, sonuç RTK Query önbelleğine işlenir. Sayfa yenilenince liste API'deki haline döner. Uygulamada eklenen bir ürünün sunucuda kaydı olmadığı için düzenleme ve silmesi yalnızca istemcide yapılır.
- **Arama istemcide yapılır.** API'nin arama ucu ürün adı dışındaki alanlara da bakar; burada yalnızca ada göre aranır.
- **"Önem derecesi" sıralaması ürün puanını (`rating`) kullanır.** API'de buna en yakın alan budur.
- **Sepette zaten olan ürün yeniden eklenirse miktarı artar.** İkinci bir satır açılmaz.
- **`price` indirimli fiyat sayıldı.** API indirim oranını verir ama fiyata yansıyıp yansımadığını belirtmez. Üstü çizili eski fiyat bu orandan hesaplanır. %5'in altındaki oranlar gösterilmez, fiyatı elle değiştirilen üründe indirim kalkar.
- **API'nin hazır metinleri uygulamada çevrilir.** Kargo, garanti, iade ve yorumlar sınırlı sayıda İngilizce kalıptan oluşur (`apiTexts.ts`). Ürün adı ve açıklaması API'deki gibi İngilizce kalır.
- **Sepet miktarı stoğu aşamaz.** Sepette son adet azaltılmak istenirse kaldırma onayı açılır.
- **Arama, kategori ve sıralama adres çubuğunda tutulur.** Filtreli liste paylaşılabilir, yenilemede ve geri gidince korunur. Menüdeki "Ürünler" kalınan filtrelere döner, logo filtreleri temizler.
- **Geri alınabilen işler onay sormaz.** Adres silme ve favoriden çıkarma, bildirimdeki "Geri al" ile geri döner.
- **Kaydedilmemiş ürün formu sormadan kapanmaz.** Değişiklik yoksa soru da çıkmaz.
- **Sipariş demodur.** Ödeme alınmaz, API'ye istek gönderilmez ve stok düşmez. Yalnızca bu tarayıcıda, en yeni 50 sipariş saklanır.
- **Sepet, favoriler, adresler, siparişler, tema ve dil `localStorage`'da saklanır.** Tema, kullanıcı seçene kadar cihazın ayarını izler.

## Yayına alma

Vercel için `vercel.json`, Netlify için `public/_redirects` hazırdır. Depoyu içe aktarmak yeterlidir (derleme komutu `npm run build`, çıktı klasörü `dist`). Paylaşım görselinin tam adresi bu iki serviste kendiliğinden bulunur; başka yerde `VITE_SITE_URL` ortam değişkeniyle verilir.
