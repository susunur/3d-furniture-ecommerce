'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Tag, ArrowRight } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  discount_price: number | null;
  image_url: string | null;
  glb_model_url: string | null;
}

export default function DealsOfTheMonth() {
  const [dealProducts, setDealProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
  async function fetchDeals() {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_deal', true)
        .limit(8);

      if (error) {
        console.error('Supabase Hatası:', error.message, error.details);
        return;
      }

      if (data) {
        setDealProducts(data);
      }
    } catch (err: unknown) {
      console.error('Beklenmeyen hata:', err);
    } finally {
      setLoading(false);
    }
  }

  fetchDeals();
}, []);

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-8"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-80 bg-gray-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </section>
    );
  }

  if (dealProducts.length === 0) return null; // Fırsat ürünü yoksa alanı gizle

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      {/* Başlık Alanı */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="flex items-center space-x-2 text-blue-600 font-semibold text-sm mb-1">
            <Tag className="w-4 h-4" />
            <span>KAÇIRILMAYACAK FIRSATLAR</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Ayın Fırsat Ürünleri
          </h2>
        </div>
        <Link 
          href="/products" 
          className="flex items-center space-x-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors group"
        >
          <span>Tümünü Gör</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* 4'lü Grid Ürün Listesi (Toplam 8 Ürün) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {dealProducts.map((product) => (
          <div 
            key={product.id}
            className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative group"
          >
            {/* 3D Model Var İkonu/Rozeti */}
            {product.glb_model_url && (
              <span className="absolute top-6 left-6 z-10 bg-slate-900/80 backdrop-blur-sm text-white text-[10px] font-medium px-2.5 py-1 rounded-full">
                3D Model
              </span>
            )}

            {/* Görsel Alanı */}
            <div className="relative w-full h-52 bg-gray-50 rounded-xl overflow-hidden mb-4">
              <Link href={`/products/${product.slug}`}>
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                    Görsel Bulunamadı
                  </div>
                )}
              </Link>
            </div>

            {/* Ürün Başlığı & Fiyatı */}
            <div>
              <Link href={`/products/${product.slug}`}>
                <h3 className="font-semibold text-slate-800 text-base mb-2 hover:text-blue-600 transition-colors line-clamp-1">
                  {product.title}
                </h3>
              </Link>

              <div className="flex items-baseline space-x-2 mb-4">
                {product.discount_price ? (
                  <>
                    <span className="text-lg font-bold text-emerald-600">
                      {product.discount_price.toLocaleString('tr-TR')} ₺
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      {product.price.toLocaleString('tr-TR')} ₺
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-bold text-slate-900">
                    {product.price.toLocaleString('tr-TR')} ₺
                  </span>
                )}
              </div>
            </div>

            {/* Detay & Incele Butonu */}
            <Link
              href={`/products/${product.slug}`}
              className="w-full bg-gray-100 hover:bg-blue-600 hover:text-white text-slate-700 text-xs font-semibold py-2.5 rounded-xl transition-all text-center block"
            >
              İncele
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}