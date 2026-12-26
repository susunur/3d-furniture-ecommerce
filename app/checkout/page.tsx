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
  CreditCard,
  Lock,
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

  // Kart Bilgileri State'leri
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [paidCardLast4, setPaidCardLast4] = useState('');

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

      const fullName =
        profileData.full_name || user.user_metadata?.full_name || 'Müşteri';

      setProfile({
        full_name: fullName,
        phone: profileData.phone,
        address: profileData.address,
      });

      setLoading(false);
    }

    checkUserAndProfile();
  }, [router]);

  // Kart numarasını 4'lü gruplar halinde formatla (0000 0000 0000 0000)
  const handleCardNumberChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  // Son kullanma tarihini AA/YY formatla
  const handleExpiryChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setExpiry(digits);
    }
  };

  // CVV sadece rakam (max 3 hane)
  const handleCvvChange = (value: string) => {
    setCvv(value.replace(/\D/g, '').slice(0, 3));
  };

  const handlePlaceOrder = async () => {
    if (!userId || !profile || items.length === 0) return;

    // Kart bilgileri doğrulaması
    const rawCardDigits = cardNumber.replace(/\s/g, '');
    if (!cardName.trim()) {
      setError('Lütfen kart üzerindeki ad ve soyadı girin.');
      return;
    }
    if (rawCardDigits.length < 16) {
      setError('Lütfen 16 haneli kart numarasını eksiksiz girin.');
      return;
    }
    if (expiry.length < 5) {
      setError('Lütfen son kullanma tarihini AA/YY formatında girin.');
      return;
    }
    if (cvv.length < 3) {
      setError('Lütfen 3 haneli CVV güvenlik kodunu girin.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // 1. orders tablosuna siparişi ekle (kart bilgisi güvenlik gereği kaydedilmez)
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

      setPaidCardLast4(rawCardDigits.slice(-4));

      // 4. Sepeti (hem Zustand hem Supabase cart_items) temizle
      await clearCart();
      setOrderCompleteId(orderData.id);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Beklenmeyen bir hata oluştu.';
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
              Teşekkür ederiz <strong>{profile?.full_name}</strong>. Ödemeniz
              onaylandı ve siparişiniz hazırlık aşamasına alındı.
            </p>
            <div className="mt-5 space-y-1.5 rounded-xl bg-[#FAF8F5] px-4 py-3 text-xs text-[#6E685F]">
              <p>
                Sipariş Kodu:{' '}
                <span className="font-mono font-semibold text-[#1C1B19]">
                  {orderCompleteId.slice(0, 8).toUpperCase()}
                </span>
              </p>
              {paidCardLast4 && (
                <p>
                  Ödeme Yöntemi:{' '}
                  <span className="font-mono font-semibold text-[#1C1B19]">
                    •••• •••• •••• {paidCardLast4}
                  </span>
                </p>
              )}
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
          {/* Sol: Teslimat, Kart Bilgileri ve Ürünler */}
          <div className="space-y-6 lg:col-span-7">
            {/* Teslimat Bilgileri */}
            <div className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-4">
                <h2 className="text-sm font-semibold tracking-wider text-[#1C1B19] uppercase">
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
                <p className="text-sm font-semibold text-[#1C1B19]">
                  {profile?.full_name}
                </p>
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

            {/* Ödeme / Kart Bilgileri */}
            <div className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wider text-[#1C1B19] uppercase">
                  <CreditCard className="h-4 w-4 text-[#8C6D46]" />
                  <span>Kart Bilgileri</span>
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#8C857B]">
                  <Lock className="h-3 w-3 text-[#8C6D46]" />
                  SSL Korumalı
                </span>
              </div>

              {/* Canlı Kart Önizleme */}
              <div className="mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1C1B19] via-[#2C2824] to-[#8C6D46] p-5 text-white shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-[0.2em] text-white/80 uppercase">
                    Arvenhome
                  </span>
                  <CreditCard className="h-5 w-5 text-white/80" />
                </div>

                <div className="mt-6 font-mono text-base tracking-widest sm:text-lg">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>

                <div className="mt-6 flex items-end justify-between text-[11px]">
                  <div>
                    <p className="text-[9px] tracking-wider text-white/60 uppercase">
                      Kart Sahibi
                    </p>
                    <p className="mt-0.5 font-semibold tracking-wide uppercase">
                      {cardName || 'AD SOYAD'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] tracking-wider text-white/60 uppercase">
                      SKT
                    </p>
                    <p className="mt-0.5 font-mono font-semibold">
                      {expiry || 'AA/YY'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Kart Form Alanları */}
              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#4A453E]">
                    Kart Üzerindeki İsim
                  </label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Örn: Şeyma Nur Esen"
                    className="w-full rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1C1B19] outline-none transition focus:border-[#8C6D46] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#4A453E]">
                    Kart Numarası
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    placeholder="0000 0000 0000 0000"
                    className="w-full rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2.5 font-mono text-xs text-[#1C1B19] outline-none transition focus:border-[#8C6D46] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#4A453E]">
                      Son Kullanma Tarihi
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={expiry}
                      onChange={(e) => handleExpiryChange(e.target.value)}
                      placeholder="AA/YY"
                      className="w-full rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2.5 font-mono text-xs text-[#1C1B19] outline-none transition focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#4A453E]">
                      CVV
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      value={cvv}
                      onChange={(e) => handleCvvChange(e.target.value)}
                      placeholder="•••"
                      className="w-full rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2.5 font-mono text-xs text-[#1C1B19] outline-none transition focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-[#8C857B]">
                  * Bu proje sunum amaçlıdır; kart bilgileriniz veritabanında saklanmaz.
                </p>
              </div>
            </div>

            {/* Sepetteki Ürünler */}
            <div className="rounded-3xl border border-[#E8E2D9] bg-white p-6 sm:p-8">
              <h2 className="border-b border-[#EFEAE2] pb-4 text-sm font-semibold tracking-wider text-[#1C1B19] uppercase">
                Sepetteki Ürünler ({items.length})
              </h2>
              <ul className="mt-4 divide-y divide-[#F0EBE3]">
                {items.map((item) => {
                  const activePrice =
                    item.product.discount_price ?? item.product.price;
                  return (
                    <li
                      key={item.product.id}
                      className="flex items-center gap-4 py-4"
                    >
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
              <h2 className="border-b border-[#EFEAE2] pb-4 text-sm font-semibold tracking-wider text-[#1C1B19] uppercase">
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
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1C1B19] text-xs font-bold tracking-[0.14em] text-[#FAF8F5] uppercase transition hover:bg-[#8C6D46] disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {submitting ? 'SİPARİŞ OLUŞTURULUYOR...' : 'ÖDE VE SİPARİŞİ TAMAMLA'}
                </span>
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