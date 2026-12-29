# 🪑 Arvenhome — 3D Furniture E-Commerce

![Durum](https://img.shields.io/badge/Durum-Tamamland%C4%B1-brightgreen)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Supabase](https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E)

Kullanıcıların mobilya ürünlerini **3 boyutlu (`.glb`)** olarak inceleyebildiği, modern, tam işlevli ve **Supabase** destekli e-ticaret web uygulaması.

## 🚀 Kullanılan Teknolojiler
- **Framework / Dil:** Next.js (App Router), React, TypeScript
- **3D Görselleştirme:** Three.js / React Three Fiber
- **Backend & Veritabanı:** Supabase (PostgreSQL, Authentication, Row Level Security)
- **State Management:** Zustand (Supabase senkronizasyonlu sepet yönetimi)
- **Stil & İkonlar:** Tailwind CSS, Lucide React

## ✨ Öne Çıkan Özellikler
- **Etkileşimli 3D Ürün İnceleme:** Ürün detay sayfalarında `.glb` modelleri döndürme, yakınlaştırma ve fotoğraf/3D görünüm geçişi.
- **Akıllı Sepet & Senkronizasyon:** Zustand + Supabase entegrasyonu ile stok kontrolü, anlık güncelleme ve oturumlar arası sepet senkronizasyonu.
- **Kullanıcı & Güvenlik:** Supabase Auth ile üyelik sistemi ve `RLS` (Row Level Security) politikaları ile korunan veritabanı işlemleri.
- **Ödeme Ekranı (Simülasyon):** Canlı kart önizlemeli, otomatik formatlamalı ve PCI-DSS prensiplerine uygun (kart verisi saklamayan) ödeme akışı.
- **Modern UI/UX:** Yumuşak geçişli mega menü, mobil uyumlu arayüz, kategori/arama filtreleri ve özel **Arvenhome** renk paleti.

## ⚙️ Kurulum ve Çalıştırma

1. Projeyi klonlayın ve klasöre girin:
```bash
git clone [https://github.com/susunur/3d-furniture-ecommerce.git](https://github.com/susunur/3d-furniture-ecommerce.git)
cd 3d-furniture-ecommerce
```

2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. Proje ana dizininde `.env.local` dosyası oluşturun ve Supabase bilgilerinizi ekleyin:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açarak uygulamayı görüntüleyebilirsiniz.

> **Not:** Projede kullanılan `.glb` 3D modeller Git LFS ile yönetiliyorsa, modellerin eksiksiz inmesi için klonlama sonrası `git lfs pull` komutunu çalıştırabilirsiniz.
