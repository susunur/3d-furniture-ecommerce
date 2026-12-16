'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Product } from '@/types';
import { Search, SlidersHorizontal, X, Box, ArrowUpDown } from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialSearch = searchParams.get('search') || searchParams.get('q') || '';
  const initialCategorySlug = searchParams.get('category') || 'all';
  const initialDeals = searchParams.get('filter') === 'deals' || searchParams.get('deals') === 'true';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState(initialCategorySlug);
  const [onlyDeals, setOnlyDeals] = useState(initialDeals);
  const [maxPrice, setMaxPrice] = useState<number>(50000);
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'name-asc'>('default');

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || searchParams.get('q') || '');
    setSelectedCategorySlug(searchParams.get('category') || 'all');
    setOnlyDeals(searchParams.get('filter') === 'deals' || searchParams.get('deals') === 'true');
  }, [searchParams]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        supabase.from('products').select('*').eq('is_active', true).order('title', { ascending: true }),
        supabase.from('categories').select('id, name, slug').order('name', { ascending: true }),
      ]);

      if (!productsRes.error && productsRes.data) {
        setProducts(productsRes.data);
      }
      if (!categoriesRes.error && categoriesRes.data) {
        setCategories(categoriesRes.data);
      }
      setLoading(false);
    }

    fetchData();
  }, []);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug),
    [categories, selectedCategorySlug]
  );

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const title = (product.title || '').toLowerCase();
        const desc = (product.description || '').toLowerCase();
        const effectivePrice = product.discount_price ?? product.price;

        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase().trim();
          if (!title.includes(q) && !desc.includes(q)) return false;
        }

        if (selectedCategorySlug !== 'all' && activeCategoryObj) {
          if (product.category_id !== activeCategoryObj.id) return false;
        }

        if (onlyDeals && !product.discount_price && !product.is_deal) {
          return false;
        }

        if (effectivePrice > maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = a.discount_price ?? a.price;
        const priceB = b.discount_price ?? b.price;

        if (sortBy === 'price-asc') return priceA - priceB;
        if (sortBy === 'price-desc') return priceB - priceA;
        if (sortBy === 'name-asc') return (a.title || '').localeCompare(b.title || '', 'tr');
        return 0;
      });
  }, [products, searchQuery, selectedCategorySlug, activeCategoryObj, onlyDeals, maxPrice, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategorySlug('all');
    setOnlyDeals(false);
    setMaxPrice(50000);
    setSortBy('default');
    router.replace('/products');
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] py-10 text-[#1C1B19]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Üst Başlık ve Arama Alanı */}
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E8E2D9] pb-6 md:flex-row md:items-end">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6D46] uppercase">
              ARVENHOME KOLEKSİYON
            </span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#1C1B19] sm:text-3xl">
              {onlyDeals
                ? 'Fırsat Ürünleri'
                : activeCategoryObj
                  ? activeCategoryObj.name
                  : 'Tüm Ürünler'}
            </h1>
            <p className="mt-1 text-xs text-[#6E685F]">
              3D inceleme destekli {filteredProducts.length} tasarım listeleniyor
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ürün adı veya özellik ara (örn: masa, halı, dolap)..."
              className="w-full rounded-full border border-[#DFD8CE] bg-white py-3 pr-10 pl-11 text-xs text-[#1C1B19] placeholder-[#9A9389] shadow-xs transition outline-none focus:border-[#8C6D46]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#8C857B] hover:text-[#1C1B19]"
                aria-label="Aramayı temizle"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Yatay Kategori Hapları & Sıralama Barı */}
        <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategorySlug('all')}
              className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                selectedCategorySlug === 'all'
                  ? 'bg-[#1C1B19] text-[#FAF8F5]'
                  : 'bg-[#F5F2ED] text-[#5C564E] hover:bg-[#EAE4DB] hover:text-[#1C1B19]'
              }`}
            >
              Tümü
            </button>

            {categories.map((cat) => {
              const active = selectedCategorySlug === cat.slug;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategorySlug(cat.slug)}
                  className={`rounded-full px-4 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-[#1C1B19] text-[#FAF8F5]'
                      : 'bg-[#F5F2ED] text-[#5C564E] hover:bg-[#EAE4DB] hover:text-[#1C1B19]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#EFEAE2] pt-3">
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-[#E8E2D9] px-3.5 py-1.5 text-xs text-[#5C564E] select-none hover:border-[#8C6D46]">
              <input
                type="checkbox"
                checked={onlyDeals}
                onChange={(e) => setOnlyDeals(e.target.checked)}
                className="accent-[#8C6D46]"
              />
              <span>Sadece Fırsatlar</span>
            </label>

            <div className="flex items-center gap-2 rounded-full border border-[#E8E2D9] px-3.5 py-1.5 text-xs text-[#5C564E]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#8C6D46]" />
              <span>Max: {maxPrice.toLocaleString('tr-TR')} ₺</span>
              <input
                type="range"
                min={2000}
                max={50000}
                step={1000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-24 accent-[#8C6D46]"
              />
            </div>

            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#8C6D46]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-full border border-[#E8E2D9] bg-white py-1.5 pr-4 pl-8 text-xs text-[#1C1B19] outline-none focus:border-[#8C6D46]"
              >
                <option value="default">Varsayılan Sıralama</option>
                <option value="price-asc">Fiyat: Düşükten Yükseğe</option>
                <option value="price-desc">Fiyat: Yüksekten Düşüğe</option>
                <option value="name-asc">İsim: A - Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Ürün Listesi Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-80 animate-pulse rounded-2xl bg-[#EFEAE2]" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-14 text-center">
            <p className="text-sm font-medium text-[#1C1B19]">
              Bu kriterlere uygun ürün bulunamadı.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-full bg-[#1C1B19] px-6 py-2.5 text-xs font-semibold text-[#FAF8F5] transition hover:bg-[#8C6D46]"
            >
              Tüm Ürünleri Göster
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#EAE4DB] bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#D4C7B4] hover:shadow-md"
              >
                <div>
                  <Link href={`/products/${product.slug}`} className="relative block overflow-hidden rounded-xl bg-[#F5F2ED]">
                    {product.glb_model_url && (
                      <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 rounded-full bg-[#1C1B19]/85 px-2.5 py-1 text-[10px] font-medium text-[#FAF8F5] backdrop-blur-xs">
                        <Box className="h-3 w-3 text-[#D8B98A]" /> 3D Model
                      </span>
                    )}
                    <img
                      src={product.image_url || '/placeholder.png'}
                      alt={product.title}
                      loading="lazy"
                      className="h-56 w-full object-contain p-3 transition duration-300 group-hover:scale-105"
                    />
                  </Link>

                  <Link href={`/products/${product.slug}`}>
                    <h2 className="mt-4 line-clamp-1 text-sm font-semibold text-[#1C1B19] transition group-hover:text-[#8C6D46]">
                      {product.title}
                    </h2>
                  </Link>

                  <div className="mt-1.5 flex items-baseline gap-2">
                    {product.discount_price ? (
                      <>
                        <span className="text-sm font-bold text-[#2E7D5B]">
                          {product.discount_price.toLocaleString('tr-TR')} ₺
                        </span>
                        <span className="text-xs text-[#9A9389] line-through">
                          {product.price.toLocaleString('tr-TR')} ₺
                        </span>
                      </>
                    ) : (
                      <span className="text-sm font-bold text-[#1C1B19]">
                        {product.price.toLocaleString('tr-TR')} ₺
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  href={`/products/${product.slug}`}
                  className="mt-4 block w-full rounded-xl bg-[#F5F2ED] py-2.5 text-center text-xs font-semibold text-[#1C1B19] transition hover:bg-[#1C1B19] hover:text-[#FAF8F5]"
                >
                  İncele
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] p-12 text-center text-xs text-[#6E685F]">
          Koleksiyon yükleniyor...
        </div>
      }
    >
      <ProductsCatalogContent />
    </Suspense>
  );
}