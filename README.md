# Jewen — demo e-ticaret

Altın ve pırlanta takı satan bir mağaza için Next.js 16 demo sitesi.

## Özellikler
- Ana sayfa, kategori/malzeme filtreli ve aramalı ürün listesi, ürün detay sayfası (yüzük ölçüsü, galeri)
- Sepet (çekmece + sayfa), favoriler
- Üyelik: kayıt, giriş, çıkış, profil güncelleme, sipariş geçmişi
- Ödeme: adres, demo kart formu, taksit seçimi, sipariş onayı

## Teknoloji
Next.js 16 (App Router, Cache Components, Turbopack) · React 19 · Tailwind CSS 4 · TypeScript

## Demo notu
Veritabanı yoktur. Üyeler, sepet, favoriler ve siparişler tarayıcının `localStorage`'ında tutulur
(`src/lib/store.ts`). Gerçek kullanıma geçerken yalnızca bu dosyadaki aksiyonlar bir API ile değiştirilir.
Ürün verisi `src/lib/products.ts` içindedir; görseller Unsplash'tan gelir.

## Çalıştırma
```bash
npm install
npm run dev
```

## Vercel'e yayınlama
Depoyu GitHub'a gönderip Vercel'de "Import Project" deyin ya da `npx vercel --prod` çalıştırın. Ek ortam değişkeni gerekmez.
