'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Truck,
  CalendarClock,
  Award,
  Wrench,
  PackageCheck,
  ChevronDown,
  ChevronUp,
  MapPin,
  Headphones,
  ArrowUp,
  Share2,
  Globe,
  QrCode,
  ShieldCheck,
} from 'lucide-react';

export function Footer() {
  const [expandedText, setExpandedText] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#E8E2D9] bg-white text-[#1C1B19]">
      {/* 1. Üst Marka Tanıtım & Devamını Göster Bölümü */}
      <div className="mx-auto max-w-7xl px-6 pt-14 pb-10 lg:px-8">
        <h2 className="text-xl font-medium tracking-tight text-[#1C1B19] sm:text-2xl">
          Arvenhome Koleksiyonlarını Keşfedin!
        </h2>

        <p className="mt-3 text-xs leading-relaxed text-[#6E685F] sm:text-sm">
          Sıradan bir evi estetik, konforlu, kullanışlı ve her detayıyla huzur veren bir yaşam
          alanına dönüştürecek her şeyi ve çok daha fazlasını yenilenen yüzüyle Arvenhome&apos;da
          keşfedebilirsiniz! Modası asla geçmeyen popüler tasarımlarımızın yanı sıra, iç mekân
          dekorasyonunda son trendlere yön verecek yepyeni koleksiyonlarımızı da inceleyebilirsiniz;
          her beğeniye, ihtiyaca ve yaşam alanına uyum sağlayacak birbirinden kaliteli ve şık mobilya
          ve aksesuarları keşfedebileceğiniz online kataloğumuzda, siz de evinize en uygun
          alternatifleri kolayca bulabilir, yaşam alanınızı Arvenhome ayrıcalığıyla yeniden
          tasarlayabilirsiniz.
        </p>

        {expandedText && (
          <p className="mt-3 text-xs leading-relaxed text-[#6E685F] sm:text-sm">
            Oturma odasından yemek odasına, yatak odasından genç odası ve tamamlayıcı aksesuarlara
            kadar tüm koleksiyonlarımızda doğal ahşap dokularını, uzun ömürlü kumaş seçeneklerini ve
            360° 3D inceleme teknolojisini bir araya getiriyoruz. Siparişinizden teslimat ve
            kuruluma kadar her aşamada uzman ekibimizle yanınızdayız.
          </p>
        )}

        <button
          type="button"
          onClick={() => setExpandedText((prev) => !prev)}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D46] transition-colors hover:text-[#1C1B19]"
        >
          <span>{expandedText ? 'Daha Az Göster' : 'Devamını Göster'}</span>
          {expandedText ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {/* 2. 5'li Hizmet & Güvence İkonları */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#EFEAE2] py-8 sm:grid-cols-3 lg:grid-cols-5">
          <div className="flex items-center gap-3.5">
            <Truck className="h-8 w-8 shrink-0 stroke-[1.5] text-[#8C6D46]" />
            <span className="text-xs font-medium text-[#2E2B26] sm:text-sm">
              Ücretsiz Teslimat
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <CalendarClock className="h-8 w-8 shrink-0 stroke-[1.5] text-[#8C6D46]" />
            <span className="text-xs font-medium text-[#2E2B26] sm:text-sm">
              Randevulu Teslimat
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <Award className="h-8 w-8 shrink-0 stroke-[1.5] text-[#8C6D46]" />
            <span className="text-xs font-medium text-[#2E2B26] sm:text-sm">
              2 Yıl Garantili
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <Wrench className="h-8 w-8 shrink-0 stroke-[1.5] text-[#8C6D46]" />
            <span className="text-xs font-medium text-[#2E2B26] sm:text-sm">
              Ücretsiz Kurulum
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <PackageCheck className="h-8 w-8 shrink-0 stroke-[1.5] text-[#8C6D46]" />
            <span className="text-xs font-medium text-[#2E2B26] sm:text-sm">
              Ücretsiz İade
            </span>
          </div>
        </div>

        {/* 3. Ana Kategori ve Kurumsal Link Sütunları */}
        <div className="mt-12 grid grid-cols-2 gap-8 sm:grid-cols-4 lg:grid-cols-5">
          {/* KURUMSAL */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.12em] text-[#8C6D46] uppercase">
              KURUMSAL
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#5C564E]">
              <li>
                <Link href="/about" className="transition-colors hover:text-[#1C1B19]">
                  Hakkımızda
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#1C1B19]">
                  Mağazalarımız
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#1C1B19]">
                  İletişim
                </Link>
              </li>
              <li>
                <Link href="/products?filter=deals" className="transition-colors hover:text-[#1C1B19]">
                  Fırsat Ürünleri
                </Link>
              </li>
            </ul>
          </div>

          {/* OTURMA ODASI */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.12em] text-[#8C6D46] uppercase">
              OTURMA ODASI
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#5C564E]">
              <li>
                <Link
                  href="/products?category=koltuk-takimi"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Koltuk Takımı
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=berjer"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Berjer
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=orta-sehpa"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Orta Sehpa
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=kitaplik"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Kitaplık
                </Link>
              </li>
            </ul>
          </div>

          {/* YEMEK ODASI */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.12em] text-[#8C6D46] uppercase">
              YEMEK ODASI
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#5C564E]">
              <li>
                <Link
                  href="/products?category=yemek-odasi"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Yemek Odası
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=mutfak-masa-ve-sandalye"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Mutfak Masa ve Sandalye
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=masa"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Masa
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=sandalye"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Sandalye
                </Link>
              </li>
            </ul>
          </div>

          {/* GENÇ ODASI & TAMAMLAYICI */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.12em] text-[#8C6D46] uppercase">
              GENÇ & TAMAMLAYICI
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#5C564E]">
              <li>
                <Link
                  href="/products?category=genc-odasi"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Genç Odası
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=dolap"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Dolap
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=komodin"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Komodin
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=ayna-tablo"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Ayna & Tablo
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=hali"
                  className="transition-colors hover:text-[#1C1B19]"
                >
                  Halı
                </Link>
              </li>
            </ul>
          </div>

          {/* YARDIM & SÖZLEŞMELER */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.12em] text-[#8C6D46] uppercase">
              BİLGİ & YARDIM
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#5C564E]">
              <li>
                <Link href="/about" className="transition-colors hover:text-[#1C1B19]">
                  İptal ve İade Koşulları
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#1C1B19]">
                  Mesafeli Satış Sözleşmesi
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-[#1C1B19]">
                  Satış Sonrası Hizmetler
                </Link>
              </li>
              <li>
                <Link href="/products?filter=3d" className="transition-colors hover:text-[#1C1B19]">
                  3D / Evinde Gör
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#1C1B19]">
                  İletişim Bilgileri
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-[#1C1B19]">
                  Sıkça Sorulan Sorular
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* 4. Marka Logosu, Bize Ulaşın, Çözüm Merkezi & Başa Dön */}
        <div className="mt-12 flex flex-col justify-between gap-8 border-t border-[#EFEAE2] pt-10 lg:flex-row lg:items-center">
          <Link
            href="/"
            className="text-2xl font-semibold tracking-[0.16em] text-[#1C1B19] uppercase"
          >
            arven<span className="font-light text-[#8C6D46]">home</span>
          </Link>

          <div className="flex flex-wrap items-center gap-8 sm:gap-12">
            <Link
              href="/contact"
              className="group flex items-center gap-3 text-left"
            >
              <MapPin className="h-7 w-7 stroke-[1.5] text-[#8C6D46]" />
              <div>
                <div className="text-xs font-medium text-[#5C564E]">Bize Ulaşın</div>
                <div className="text-sm font-semibold text-[#8C6D46] group-hover:underline">
                  İletişim Bilgileri
                </div>
              </div>
            </Link>

            <Link
              href="/contact"
              className="group flex items-center gap-3 text-left"
            >
              <Headphones className="h-7 w-7 stroke-[1.5] text-[#8C6D46]" />
              <div>
                <div className="text-xs font-medium text-[#5C564E]">Çözüm Merkezi</div>
                <div className="text-sm font-semibold text-[#8C6D46] group-hover:underline">
                  0850 222 33 11
                </div>
              </div>
            </Link>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8C6D46] px-4 py-2 text-xs font-semibold text-[#8C6D46] transition-all hover:bg-[#8C6D46] hover:text-white"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Başa Dön</span>
            </button>
          </div>
        </div>

        {/* 5. Sosyal Medya, Arvenhome Hakkında & ETBİS Alanı */}
        <div className="mt-10 flex flex-col justify-between gap-8 border-t border-[#EFEAE2] pt-8 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-10">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#5C564E]">
                <Share2 className="h-4 w-4 text-[#8C6D46]" />
                <span>Sosyal Medya</span>
              </div>
              <div className="mt-2.5 flex items-center gap-3 text-xs font-semibold text-[#8C6D46]">
                <Link href="/contact" className="hover:text-[#1C1B19]">FB</Link>
                <Link href="/contact" className="hover:text-[#1C1B19]">X</Link>
                <Link href="/contact" className="hover:text-[#1C1B19]">IG</Link>
                <Link href="/contact" className="hover:text-[#1C1B19]">YT</Link>
                <Link href="/contact" className="hover:text-[#1C1B19]">IN</Link>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#5C564E]">
                <Globe className="h-4 w-4 text-[#8C6D46]" />
                <span>Arvenhome Hakkında</span>
              </div>
              <Link
                href="/"
                className="mt-2.5 block text-sm font-semibold text-[#8C6D46] hover:underline"
              >
                arvenhome.com.tr
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end">
            <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-[#E3DDD3] bg-[#FAF8F5] text-[#1C1B19]">
              <QrCode className="h-12 w-12 stroke-[1.5]" />
            </div>
            <span className="mt-1.5 text-[11px] font-bold tracking-wide text-[#1C1B19]">
              ETBİS&apos;e Kayıtlıdır.
            </span>
          </div>
        </div>
      </div>

      {/* 6. En Alt Politika Şeridi */}
      <div className="border-t border-[#E8E2D9] bg-[#FAF8F5] py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-6 px-6 text-xs text-[#6E685F] lg:px-8">
          <Link href="/about" className="hover:text-[#1C1B19]">
            Bilgi Güvenliği Politikası
          </Link>
          <Link href="/about" className="hover:text-[#1C1B19]">
            Çerez Politikası
          </Link>
          <Link href="/about" className="hover:text-[#1C1B19]">
            KVKK
          </Link>
        </div>
      </div>

      {/* 7. En Alt Kart / Güvenlik & Telif Satırı */}
      <div className="border-t border-[#EFEAE2] bg-white py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-[11px] text-[#6E685F] sm:flex-row lg:px-8">
          <div className="flex items-center gap-4 font-semibold tracking-wider text-[#2E2B26]">
            <span>VISA</span>
            <span>Mastercard</span>
            <span className="inline-flex items-center gap-1 text-[#8C6D46]">
              <ShieldCheck className="h-4 w-4" /> 256-Bit SSL
            </span>
          </div>

          <div className="flex items-center gap-5">
            <Link href="/about" className="hover:text-[#1C1B19]">
              Bilgi Toplumu Hizmetleri
            </Link>
            <Link href="/about" className="hover:text-[#1C1B19]">
              Gizlilik ve Güvenlik
            </Link>
          </div>

          <div className="text-center sm:text-right">
            © Tüm hakları saklıdır. Arvenhome 2026
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;