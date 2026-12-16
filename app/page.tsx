'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import HeroSlider from '@/components/home/HeroSlider';
import DealsOfTheMonth from '@/components/home/DealsOfTheMonth';

// Veritabanındaki Ürün Tipi (TypeScript)
interface Product {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  glb_model_url: string | null;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Supabase'den ürünleri çeken fonksiyon
  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('products')
          .select('*');

        if (error) {
          throw error;
        }

        if (data) {
          setProducts(data);
        }
      } catch (err) {
        setError((err as Error).message || 'Ürünler yüklenirken bir hata oluştu.');
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-gray-600">Ürünler yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg text-red-500">Hata: {error}</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      {/* 1. KISIM: 5 Saniyede Bir Kayan Hero Slider */}
      <HeroSlider />

      {/* 2. Ayın Fırsat Ürünleri (Supabase'den Çekilen 8 Ürün) */}
      <DealsOfTheMonth />
    </main>

  );
}