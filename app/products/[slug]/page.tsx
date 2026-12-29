"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Product } from "@/types";
import { useCartStore } from "@/store/useCartStore";
import {
  ArrowLeft,
  ShoppingBag,
  Box,
  Check,
  Ruler,
  ShieldCheck,
  Truck,
} from "lucide-react";
import dynamic from "next/dynamic";

// 3D Görüntüleyici bileşenini SSR olmadan yükle
const ProductViewer3D = dynamic(
  () => import("@/components/3d/ProductViewer3D"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] w-full items-center justify-center rounded-2xl bg-[#F5F2ED] text-xs text-[#6E685F]">
        3D Sahne Yükleniyor...
      </div>
    ),
  },
);

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"3d" | "image">("3d");
  const [added, setAdded] = useState(false);

  const { addItem, openCart } = useCartStore();

  useEffect(() => {
    async function fetchProduct() {
      setLoading(true);
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .single();

      if (!error && data) {
        setProduct(data);
        if (!data.glb_model_url) {
          setViewMode("image");
        }
      }
      setLoading(false);
    }

    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product);
    setAdded(true);
    openCart();
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div className="h-[460px] animate-pulse rounded-3xl bg-[#EFEAE2]" />
            <div className="space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded-lg bg-[#EFEAE2]" />
              <div className="h-6 w-1/3 animate-pulse rounded-lg bg-[#EFEAE2]" />
              <div className="h-28 w-full animate-pulse rounded-xl bg-[#EFEAE2]" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#FAF8F5] px-6 text-center">
        <h1 className="text-xl font-semibold text-[#1C1B19]">
          Ürün Bulunamadı
        </h1>
        <p className="mt-2 text-xs text-[#6E685F]">
          Aradığınız ürün kaldırılmış veya bağlantısı değişmiş olabilir.
        </p>
        <Link
          href="/products"
          className="mt-6 rounded-full bg-[#1C1B19] px-6 py-2.5 text-xs font-semibold text-[#FAF8F5] hover:bg-[#8C6D46]"
        >
          Tüm Ürünlere Dön
        </Link>
      </main>
    );
  }

  const effectivePrice = product.discount_price ?? product.price;

  return (
    <main className="min-h-screen bg-[#FAF8F5] py-10 text-[#1C1B19]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Geri Dön Linki */}
        <Link
          href="/products"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#6E685F] transition hover:text-[#1C1B19]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Koleksiyona Dön</span>
        </Link>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* SOL: 3D Sahne / Ürün Görseli */}
          <div className="lg:col-span-7">
            <div className="relative h-[440px] overflow-hidden rounded-3xl border border-[#E8E2D9] bg-[#F5F2ED] sm:h-[520px]">
              {/* 3D / Görsel Geçiş Butonları */}
              {product.glb_model_url && (
                <div className="absolute top-4 left-4 z-20 flex items-center gap-1 rounded-full bg-white/90 p-1 shadow-xs backdrop-blur-xs">
                  <button
                    type="button"
                    onClick={() => setViewMode("3d")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      viewMode === "3d"
                        ? "bg-[#1C1B19] text-[#FAF8F5]"
                        : "text-[#5C564E] hover:text-[#1C1B19]"
                    }`}
                  >
                    <Box className="h-3.5 w-3.5 text-[#D8B98A]" /> 3D İncele
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("image")}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      viewMode === "image"
                        ? "bg-[#1C1B19] text-[#FAF8F5]"
                        : "text-[#5C564E] hover:text-[#1C1B19]"
                    }`}
                  >
                    Fotoğraf
                  </button>
                </div>
              )}

              {viewMode === "3d" && product.glb_model_url ? (
                <ProductViewer3D modelUrl={product.glb_model_url} />
              ) : (
                <img
                  src={product.image_url || "/placeholder.png"}
                  alt={product.title}
                  className="h-full w-full object-contain p-8"
                />
              )}
            </div>
          </div>

          {/* SAĞ: Ürün Bilgileri & Sepet */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6D46] uppercase">
                ARVENHOME ÖZEL TASARIM
              </span>

              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#1C1B19] sm:text-3xl">
                {product.title}
              </h1>

              {/* Fiyat Alanı */}
              <div className="mt-4 flex items-baseline gap-3 border-b border-[#E8E2D9] pb-5">
                {product.discount_price ? (
                  <>
                    <span className="text-2xl font-bold text-[#2E7D5B]">
                      {product.discount_price.toLocaleString("tr-TR")} ₺
                    </span>
                    <span className="text-sm text-[#9A9389] line-through">
                      {product.price.toLocaleString("tr-TR")} ₺
                    </span>
                  </>
                ) : (
                  <span className="text-2xl font-bold text-[#1C1B19]">
                    {effectivePrice.toLocaleString("tr-TR")} ₺
                  </span>
                )}
              </div>

              {/* Açıklama */}
              <p className="mt-5 text-sm leading-relaxed text-[#5C564E]">
                {product.description ||
                  "Modern çizgileri, yüksek kaliteli malzeme yapısı ve zamansız tasarımıyla yaşam alanlarınıza estetik ve konfor katar."}
              </p>

              {/* Ölçüler (Varsa) */}
              {product.dimensions && (
                <div className="mt-6 rounded-2xl border border-[#E8E2D9] bg-white p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#1C1B19]">
                    <Ruler className="h-4 w-4 text-[#8C6D46]" />
                    <span>Ürün Ölçüleri (cm)</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    <div className="rounded-xl bg-[#FAF8F5] p-2.5">
                      <span className="block text-[11px] text-[#8C857B]">
                        Genişlik
                      </span>
                      <span className="mt-0.5 block font-bold text-[#1C1B19]">
                        {product.dimensions.width ?? "-"} cm
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#FAF8F5] p-2.5">
                      <span className="block text-[11px] text-[#8C857B]">
                        Yükseklik
                      </span>
                      <span className="mt-0.5 block font-bold text-[#1C1B19]">
                        {product.dimensions.height ?? "-"} cm
                      </span>
                    </div>
                    <div className="rounded-xl bg-[#FAF8F5] p-2.5">
                      <span className="block text-[11px] text-[#8C857B]">
                        Derinlik
                      </span>
                      <span className="mt-0.5 block font-bold text-[#1C1B19]">
                        {product.dimensions.depth ?? "-"} cm
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Sepete Ekle Butonu */}
              <div className="mt-7">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1C1B19] py-4 text-xs font-bold tracking-wider text-[#FAF8F5] uppercase transition hover:bg-[#8C6D46]"
                >
                  {added ? (
                    <>
                      <Check className="h-4 w-4 text-[#D8B98A]" />
                      <span>Sepete Eklendi</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4 text-[#D8B98A]" />
                      <span>Sepete Ekle</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Güvence Bilgileri */}
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#E8E2D9] pt-5 text-xs text-[#5C564E]">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-[#8C6D46]" />
                <span>Ücretsiz Kurulum & Teslimat</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#8C6D46]" />
                <span>2 Yıl Arvenhome Garantisi</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
