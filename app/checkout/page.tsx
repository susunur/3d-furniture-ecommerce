'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useCartStore } from '@/store/useCartStore';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Phone,
  ShoppingBag,
  ShieldCheck,
  AlertCircle,
  Package,
} from 'lucide-react';

interface ProfileData {
  full_name: string;
  phone: string;
  address: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getSubtotal, clearCart } = useCartStore();

  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderCompleteId, setOrderCompleteId] = useState<string | null>(null);

  const subtotal = getSubtotal();
  const vatAmount = subtotal * 0.1;
  const totalWithVat = subtotal + vatAmount;

  useEffect(() => {
    async function checkUserAndProfile() {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // 1. Giriş yapmamışsa login'e at
      if (!user) {
        router.replace('/login');
        return;
      }

      setUserId(user.id);

      // 2. Profil bilgilerini (özellikle phone ve address) kontrol et
      const { data: profileData } = await supabase
        .from('profiles')
        .select('full_name, phone, address')
        .eq('id', user.id)
        .single();

      // Telefon veya adres eksikse /account sayfasına yönlendirip doldurmaya zorla
      if (!profileData?.phone?.trim() || !profileData?.address?.trim()) {
        router.replace('/account?redirect=checkout');
        return;
      }

      setProfile({
        full_name: profileData.full_name || user.user_metadata?.full_name || 'Müşteri',
        phone: profileData.phone,
        address: profileData.address,
      });

      setLoading(false);
    }

    checkUserAndProfile();
  }, [router]);

  const handlePlaceOrder = async () => {
    if (!userId || !profile || items.length === 0) return;

    setSubmitting(true);
    setError(null);

    try {
      // 1. orders tablosuna siparişi ekle
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: userId,
          total_amount: totalWithVat,
          status: 'hazirlaniyor',
          shipping_address: profile.address,
          created_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (orderError || !orderData) {
        throw new Error(orderError?.message || 'Sipariş oluşturulamadı.');
      }

      // 2. order_items tablosuna ürünleri ekle
      const orderItemsPayload = items.map((item) => ({
        order_id: orderData.id,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.discount_price ?? item.product.price,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsPayload);

      if (itemsError) {
        throw new Error(`Sipariş kalemleri kaydedilemedi: ${itemsError.message}`);
      }

      // 3. Stokları güncelle (her ürün için mevcut stoktan düş)
      for (const item of items) {
        const currentStock = item.product.stock ?? 0;
        const newStock = Math.max(0, currentStock - item.quantity);
        await supabase
          .from('products')
          .update({ stock: newStock })
          .eq('id', item.product.id);
      }

      // 4. Sepeti (hem Zustand hem Supabase cart_items) temizle
      await clearCart();
      setOrderCompleteId(orderData.id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Beklenmeyen bir hata oluştu.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] py-14">
        <div className="mx-auto max-w-4xl px-6">
          <div className="h-80 animate-pulse rounded-3xl bg-[#EFEAE2]" />
        </div>
      </main>
    );
  }

  // Sipariş Başarıyla Tamamlandı Ekranı
  if (orderCompleteId) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] py-16 text-[#1C1B19]">
        <div className="mx-auto max-w-xl px-6">
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-10 text-center shadow-xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-5 text-2xl font-semibold">Siparişiniz Alındı!</h1>
            <p className="mt-2 text-xs leading-relaxed text-[#5C564E]">
              Teşekkür ederiz <strong>{profile?.full_name}</strong>. Siparişiniz başarıyla oluşturuldu ve hazırlık aşamasına alındı.
            </p>
            <div className="mt-5 rounded-xl bg-[#FAF8F5] px-4 py-3 text-xs text-[#6E685F]">
              Sipariş Kodu:{' '}
              <span className="font-mono font-semibold text-[#1C1B19]">
                {orderCompleteId.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/orders"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#1C1B19] px-7 text-xs font-bold tracking-[0.12em] text-[#FAF8F5] uppercase transition hover:bg-[#8C6D46]"
              >
                <Package className="h-4 w-4 text-[#D8B98A]" />
                <span>Siparişlerimi Gör</span>
              </Link>
              <Link
                href="/products"
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#DFD8CE] bg-white px-7 text-xs font-semibold text-[#1C1B19] transition hover:border-[#8C6D46]"
              >
                Alışverişe Devam Et
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Sepet Boşsa
  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] py-16 text-[#1C1B19]">
        <div className="mx-auto max-w-xl px-6 text-center">
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-10">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#9A9389]" />
            <h1 className="mt-4 text-xl font-semibold">Sepetiniz Boş</h1>
            <p className="mt-2 text-xs text-[#6E685F]">
              Sipariş oluşturmak için önce sepetinize ürün ekleyin.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#1C1B19] px-7 text-xs font-bold tracking-[0.12em] text-[#FAF8F5] uppercase transition hover:bg-[#8C6D46]"
            >
              Ürünlere Göz At
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] py-10 text-[#1C1B19]">
      <div className="mx-auto max-w-5xl px-6">
        <Link
          href="/products"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#6E685F] transition hover:text-[#1C1B19]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Alışverişe Dön</span>
        </Link>

        <h1 className="mb-6 text-2xl font-semibold">Siparişi Onayla</h1>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sol: Teslimat Bilgileri */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-4">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-[#1C1B19]">
                  Teslimat Bilgileri
                </h2>
                <Link
                  href="/account?redirect=checkout"
                  className="text-xs font-medium text-[#8C6D46] hover:underline"
                >
                  Değiştir
                </Link>
              </div>

              <div className="mt-5 space-y-4 text-xs text-[#4A453E]">
                <p className="text-sm font-semibold text-[#1C1B19]">{profile?.full_name}</p>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-[#8C6D46]" />
                  <span>{profile?.phone}</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6D46]" />
                  <span className="leading-relaxed">{profile?.address}</span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
              <h2 className="border-b border-[#EFEAE2] pb-4 text-sm font-semibold uppercase tracking-wider text-[#1C1B19]">
                Sepetteki Ürünler ({items.length})
              </h2>
              <ul className="mt-4 divide-y divide-[#F0EBE3]">
                {items.map((item) => {
                  const activePrice = item.product.discount_price ?? item.product.price;
                  return (
                    <li key={item.product.id} className="flex items-center gap-4 py-4">
                      <img
                        src={item.product.image_url || '/placeholder.png'}
                        alt={item.product.title}
                        className="h-16 w-16 rounded-xl bg-[#FAF8F5] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#1C1B19]">
                          {item.product.title}
                        </p>
                        <p className="mt-1 text-[11px] text-[#7D766C]">
                          Adet: {item.quantity}
                        </p>
                      </div>
                      <p className="text-xs font-semibold text-[#1C1B19]">
                        {(activePrice * item.quantity).toLocaleString('tr-TR')} ₺
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Sağ: Özet ve Onay Butonu */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
              <h2 className="border-b border-[#EFEAE2] pb-4 text-sm font-semibold uppercase tracking-wider text-[#1C1B19]">
                Sipariş Özeti
              </h2>

              <div className="mt-5 space-y-3 text-xs text-[#5C564E]">
                <div className="flex justify-between">
                  <span>Ara Toplam</span>
                  <span className="font-medium text-[#1C1B19]">
                    {subtotal.toLocaleString('tr-TR')} ₺
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>KDV (%10)</span>
                  <span className="font-medium text-[#1C1B19]">
                    {vatAmount.toLocaleString('tr-TR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    ₺
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Kargo / Teslimat</span>
                  <span className="font-medium text-emerald-700">Ücretsiz</span>
                </div>
                <div className="flex justify-between border-t border-[#EFEAE2] pt-3 text-sm font-bold text-[#1C1B19]">
                  <span>Toplam</span>
                  <span>
                    {totalWithVat.toLocaleString('tr-TR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    ₺
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={submitting}
                className="mt-6 h-12 w-full rounded-full bg-[#1C1B19] text-xs font-bold tracking-[0.14em] text-[#FAF8F5] uppercase transition hover:bg-[#8C6D46] disabled:opacity-50"
              >
                {submitting ? 'SİPARİŞ OLUŞTURULUYOR...' : 'SİPARİŞİ TAMAMLA'}
              </button>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#8C857B]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#8C6D46]" />
                <span>Güvenli Sipariş ve Teslimat Garantisi</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}