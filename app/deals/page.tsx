'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Tag } from 'lucide-react';

interface DealProduct {
  id: string;
  title: string;
  slug: string;
  price: number;
  discount_price: number;
  image_url: string | null;
  stock: number | null;
}

export default function DealsPage() {
  const [products, setProducts] = useState<DealProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDeals() {
      setLoading(true);
      const { data } = await supabase
        .from('products')
        .select('id, title, slug, price, discount_price, image_url, stock')
        .not('discount_price', 'is', null)
        .eq('is_active', true)
        .order('title', { ascending: true });

      setProducts((data as DealProduct[]) || []);
      setLoading(false);
    }

    loadDeals();
  }, []);

  return (
    <main className="min-h-screen bg-[#FAF8F5] py-12 text-[#1C1B19]">
      <div className="mx-auto max-w-6xl px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#6E685F] transition hover:text-[#1C1B19]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ana Sayfaya Dön</span>
        </Link>

        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E2D9] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.2em] text-[#8C6D46] uppercase">
              <Tag className="h-3.5 w-3.5" />
              ÖZEL KAMPANYALAR
            </span>
            <h1 className="mt-1.5 text-3xl font-semibold">Fırsat Ürünleri</h1>
          </div>
          <p className="text-xs text-[#6E685F]">
            {products.length} indirimli tasarım
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-3xl bg-[#EFEAE2]" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-12 text-center text-xs text-[#6E685F]">
            Şu anda aktif indirimli ürün bulunmuyor.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const discountRate = Math.round(
                ((product.price - product.discount_price) / product.price) * 100
              );

              return (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white transition hover:border-[#8C6D46] hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#F5F2ED]">
                    <img
                      src={
                        product.image_url ||
                        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'
                      }
                      alt={product.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    {discountRate > 0 && (
                      <span className="absolute top-3 left-3 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white">
                        %{discountRate} İndirim
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <h2 className="line-clamp-1 text-sm font-semibold text-[#1C1B19]">
                      {product.title}
                    </h2>
                    <div className="mt-2 flex items-baseline gap-2.5">
                      <span className="text-base font-bold text-emerald-700">
                        {product.discount_price.toLocaleString('tr-TR')} ₺
                      </span>
                      <span className="text-xs text-[#9A9389] line-through">
                        {product.price.toLocaleString('tr-TR')} ₺
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}