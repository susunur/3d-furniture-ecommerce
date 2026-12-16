'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Slayt Görselleri ve Başlık Verileri
const slides = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=1600&auto=format&fit=crop', // Örnek mobilya görseli
    title: 'Yeni Sezon Yemek Odası Koleksiyonu',
    subtitle: 'Doğal dokular ve modern çizgilerin buluşması',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=1600&auto=format&fit=crop',
    title: 'Konforlu & Şık Koltuk Takımları',
    subtitle: 'Oturma odanıza özel tasarım dokunuşlar',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?q=80&w=1600&auto=format&fit=crop',
    title: 'Huzurlu Yatak Odaları',
    subtitle: 'Günün yorgunluğunu atacağınız estetik mekanlar',
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=1600&auto=format&fit=crop',
    title: 'Aksesuar & Tamamlayıcı Ürünler',
    subtitle: 'Evinizin havasını değiştiren ince detaylar',
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=1600&auto=format&fit=crop',
    title: 'Mood Collection 2026',
    subtitle: 'Trend renkler ve fonksiyonel çözümler',
  },
];

export default function HeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Sonraki Slayta Geçiş
  const nextSlide = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex === slides.length - 1 ? 0 : prevIndex + 1));
  }, []);

  // Önceki Slayta Geçiş
  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? slides.length - 1 : prevIndex - 1));
  };

  // 5 Saniyede Bir Otomatik Geçiş (Auto-play)
  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 5000); // 5000 milisaniye = 5 saniye

    // Bileşen kapandığında veya indeks değiştiğinde zamanlayıcıyı temizle
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <div className="relative w-full h-[450px] md:h-[600px] overflow-hidden group bg-gray-900">
      {/* Slayt Fotoğrafları ve Yumuşak Geçiş */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
            index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Arka Plan Görseli */}
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover"
          />

          {/* Görsel Üzerindeki Hafif Karartma & Yazı Alanı */}
          <div className="absolute inset-0 bg-black/25 flex items-end p-8 md:p-16">
            <div className="max-w-7xl mx-auto w-full text-white space-y-2">
              <h2 className="text-2xl md:text-4xl font-bold tracking-wide drop-shadow-md">
                {slide.title}
              </h2>
              <p className="text-sm md:text-lg opacity-90 drop-shadow">
                {slide.subtitle}
              </p>
            </div>
          </div>
        </div>
      ))}

      {/* SOL OK (Önceki Görsel) */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 text-amber-500 hover:text-amber-400 hover:scale-110 transition-all p-2 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-sm"
        aria-label="Önceki Slayt"
      >
        <ChevronLeft className="w-8 h-8 md:w-10 md:h-10" />
      </button>

      {/* SAĞ OK (Sonraki Görsel) */}
      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 text-amber-500 hover:text-amber-400 hover:scale-110 transition-all p-2 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-sm"
        aria-label="Sonraki Slayt"
      >
        <ChevronRight className="w-8 h-8 md:w-10 md:h-10" />
      </button>

      {/* ALT NOKTALAR / ÇİZGİLER (Hangi slaytta olunduğunu gösterir) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? 'w-8 bg-amber-500'
                : 'w-2 bg-white/60 hover:bg-white'
            }`}
            aria-label={`Slayt ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}