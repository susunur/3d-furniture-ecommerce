'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  group_name: string | null;
}

export default function CollectionsPage() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      const { data } = await supabase
        .from('categories')
        .select('id, name, slug, group_name')
        .order('name', { ascending: true });

      setCategories((data as CategoryItem[]) || []);
      setLoading(false);
    }

    loadCategories();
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

        <div className="mb-10 border-b border-[#E8E2D9] pb-6">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6D46] uppercase">
            ARVENHOME TASARIM DÜNYASI
          </span>
          <h1 className="mt-1.5 text-3xl font-semibold">Koleksiyonlar</h1>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#5C564E]">
            Yaşam alanlarınıza sıcak ve zamansız bir dokunuş katacak tüm mobilya ve aksesuar gruplarımızı keşfedin.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-[#EFEAE2]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                className="group flex items-center justify-between rounded-2xl border border-[#E8E2D9] bg-white p-6 transition hover:border-[#8C6D46] hover:shadow-xs"
              >
                <div>
                  {cat.group_name && (
                    <span className="block text-[10px] font-semibold tracking-wider text-[#8C6D46] uppercase">
                      {cat.group_name}
                    </span>
                  )}
                  <h2 className="mt-0.5 text-base font-semibold text-[#1C1B19]">
                    {cat.name}
                  </h2>
                </div>
                <ArrowUpRight className="h-5 w-5 text-[#9A9389] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#8C6D46]" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}