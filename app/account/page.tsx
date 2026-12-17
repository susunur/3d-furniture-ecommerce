'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  User,
  Phone,
  MapPin,
  Mail,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Shield,
  Package,
} from 'lucide-react';

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isWelcome = searchParams.get('welcome') === '1';
  const redirectTarget = searchParams.get('redirect'); // örn: 'checkout'

  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState('customer');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setMessage(null);

    async function loadProfile() {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/login');
        return;
      }

      setUserId(user.id);
      setEmail(user.email || '');

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, phone, address, role')
        .eq('id', user.id)
        .single();

      if (profile) {
        setFullName(profile.full_name || user.user_metadata?.full_name || '');
        setPhone(profile.phone || '');
        setAddress(profile.address || '');
        setRole(profile.role || 'customer');
      } else {
        setFullName(user.user_metadata?.full_name || '');
      }

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;

    if (!phone.trim()) {
      setMessage({ type: 'error', text: 'Lütfen geçerli bir telefon numarası girin.' });
      return;
    }

    if (redirectTarget === 'checkout' && !address.trim()) {
      setMessage({
        type: 'error',
        text: 'Siparişinizi tamamlayabilmeniz için teslimat adresinizi girmeniz zorunludur.',
      });
      return;
    }

    setSaving(true);
    setMessage(null);

    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      full_name: fullName.trim(),
      phone: phone.trim(),
      address: address.trim() || null,
      updated_at: new Date().toISOString(),
    });

    setSaving(false);

    if (error) {
      setMessage({ type: 'error', text: `Bilgiler kaydedilemedi: ${error.message}` });
      return;
    }

    setMessage({ type: 'success', text: 'Hesap bilgileriniz başarıyla güncellendi.' });

    setTimeout(() => {
      if (redirectTarget === 'checkout') {
        router.push('/checkout');
      } else {
        router.push('/');
      }
      router.refresh();
    }, 900);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] py-14">
        <div className="mx-auto max-w-2xl px-6">
          <div className="h-96 animate-pulse rounded-3xl bg-[#EFEAE2]" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] py-10 text-[#1C1B19]">
      <div className="mx-auto max-w-2xl px-6">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#6E685F] transition hover:text-[#1C1B19]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Ana Sayfaya Dön</span>
          </Link>

          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD8CE] bg-white px-4 py-1.5 text-xs font-medium text-[#1C1B19] transition hover:border-[#8C6D46] hover:text-[#8C6D46]"
          >
            <Package className="h-3.5 w-3.5 text-[#8C6D46]" />
            <span>Siparişlerim</span>
          </Link>

          {role === 'admin' && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1B19] px-4 py-1.5 text-xs font-medium text-[#FAF8F5] transition hover:bg-[#8C6D46]"
          >
          <Shield className="h-3.5 w-3.5 text-[#D8B98A]" />
          <span>Yönetim Paneli</span>
        </Link>
)}
        </div>

        {(isWelcome || !phone) && (
          <div className="mb-6 rounded-2xl border border-[#8C6D46]/40 bg-white p-4 shadow-2xs">
            <p className="text-xs font-semibold text-[#8C6D46]">
              {isWelcome ? 'Arvenhome’a Hoş Geldiniz!' : 'Eksik İletişim Bilgisi'}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
              Hesabınızı tamamlamak için lütfen <strong>telefon numaranızı</strong> girin. Teslimat adresinizi dilerseniz şimdi, dilerseniz sipariş aşamasında ekleyebilirsiniz.
            </p>
          </div>
        )}

        {redirectTarget === 'checkout' && !address && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
            <strong>Teslimat Adresi Gerekli:</strong> Sepetinizi onaylayıp siparişe devam edebilmek için lütfen açık teslimat adresinizi kaydedin.
          </div>
        )}

        <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 shadow-xs sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE2] pb-5">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6D46] uppercase">
                HESAP AYARLARI
              </span>
              <h1 className="mt-1 text-2xl font-semibold text-[#1C1B19]">
                Profil & Teslimat Bilgileri
              </h1>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F2ED] px-3 py-1 text-[11px] font-medium text-[#5C564E]">
              <Shield className="h-3.5 w-3.5 text-[#8C6D46]" />
              {role === 'admin' ? 'Yönetici' : 'Müşteri Hesabı'}
            </span>
          </div>

          {message && (
            <div
              className={`mt-6 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
                message.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#2E2B26]">
                Ad Soyad <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Adınız Soyadınız"
                  className="h-11 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] pr-4 pl-10 text-xs text-[#1C1B19] outline-none transition focus:border-[#8C6D46] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#2E2B26]">
                E-Posta Adresi
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
                <input
                  type="email"
                  value={email}
                  disabled
                  className="h-11 w-full cursor-not-allowed rounded-xl border border-[#EAE4DB] bg-[#F5F2ED] pr-4 pl-10 text-xs text-[#7D766C]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#2E2B26]">
                Telefon Numarası <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="h-11 w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] pr-4 pl-10 text-xs text-[#1C1B19] outline-none transition focus:border-[#8C6D46] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-[#2E2B26]">
                  Teslimat Adresi{' '}
                  {redirectTarget === 'checkout' ? (
                    <span className="text-red-500">*</span>
                  ) : (
                    <span className="text-[11px] font-normal text-[#8C857B]">(İsteğe bağlı)</span>
                  )}
                </label>
              </div>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[#8C857B]" />
                <textarea
                  rows={3}
                  required={redirectTarget === 'checkout'}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Mahalle, sokak, bina/daire no, ilçe ve il bilgilerinizi girin..."
                  className="w-full rounded-xl border border-[#DFD8CE] bg-[#FAF8F5] py-3 pr-4 pl-10 text-xs text-[#1C1B19] outline-none transition focus:border-[#8C6D46] focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="mt-2 h-12 w-full rounded-full bg-[#1C1B19] text-xs font-bold tracking-[0.14em] text-[#FAF8F5] uppercase transition hover:bg-[#8C6D46] disabled:opacity-50"
            >
              {saving
                ? 'KAYDEDİLİYOR...'
                : redirectTarget === 'checkout'
                  ? 'KAYDET VE SİPARİŞE DEVAM ET'
                  : 'BİLGİLERİ KAYDET'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] p-12 text-center text-xs text-[#6E685F]">
          Hesap bilgileri yükleniyor...
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}