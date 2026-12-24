# Diyabet Rehberi – TEMD 2026

Birinci basamak hekimleri için tip 2 diyabet rehberi: tanı, tarama, yaşam tarzı, tedavi, komplikasyonlar ve özel durumlar. Klinik bilgiler TEMD Diabetes Mellitus Kılavuzu 2026'ya dayanır.

**Site:** https://diaguide.vercel.app

Hazırlayan: Dr. Suat ERBAŞ. Tasarım, içerik düzenlemesi ve yazılım ona aittir; izinsiz çoğaltılamaz.

## İçerik

- **Risk & Tanı:** tanı eşikleri ve sonuç yorumlayıcı, tarama, FINDRISK, prediyabet, ayırıcı tanı
- **Yaşam Tarzı:** beslenme, egzersiz, kilo yönetimi (BKİ hesaplayıcı), günlük yaşam
- **Tedavi:** komorbiditeye göre tedavi seçici, ilaç sınıfları, eGFR'ye göre doz, Türkiye'de ruhsatlı ilaç listesi (TİTCK), insülin hesaplayıcıları
- **Komplikasyonlar:** tarama takvimi, akut komplikasyonlar, KV risk ve LDL hedefi, böbrek ve göz, ayak, FIB-4
- **Özel Durumlar:** gebelik, yaşlı, Ramazan, hasta günü ve cerrahi, steroid, çocuk ve genç
- **Vaka Testleri:** 41 klinik vaka (konu seçimi, soru sayısı, yanlışları tekrar çözme)
- **ADA 2027:** yeni ADA standartlarının TEMD 2026 ile farkları ve ortak noktaları

Site hiçbir veri toplamaz; hesaplayıcılara girilen değerler tarayıcıdan çıkmaz.

## Geliştirme

React 19, Vite, TypeScript ve Tailwind CSS. Gereken: Node.js 20+.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # dist/ klasörüne üretim derlemesi
```

`main` dalına gelen her değişiklik Vercel'de otomatik yayımlanır.

### İlaç listesini güncellemek

TİTCK "Ruhsatlı Beşeri Tıbbi Ürünler Listesi"nden ATC A10 grubu `scripts/titck_a10.py` ile `components/treatment/drugListBrands.ts` dosyasına aktarılır (Python 3 ve `openpyxl` gerekir). Dozlar ve böbrek notları elle yazılmıştır: `components/treatment/drugListMeta.ts`.

### Güvenlik

`vercel.json` sıkı bir içerik güvenlik politikası (CSP) gönderir: yalnızca sitenin kendi dosyaları ve Google Fonts yüklenebilir. Siteye dışarıdan yeni bir kaynak (yazı tipi, betik, görsel, API) eklenirse CSP'de de izin verilmelidir.
