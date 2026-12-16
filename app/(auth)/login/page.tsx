'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Üye Girişi State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // Üye Ol State
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

 const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setStatusMessage('Lütfen e-posta ve şifre alanlarını doldurun.');
      return;
    }

    setLoading(true);
    setStatusMessage(null);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    });

    if (error) {
      setLoading(false);
      setStatusMessage(
        error.message === 'Invalid login credentials'
          ? 'E-posta adresi veya şifre hatalı.'
          : error.message === 'Email not confirmed'
            ? 'Lütfen önce e-posta adresinize gelen doğrulama bağlantısına tıklayın.'
            : `Giriş başarısız: ${error.message}`
      );
      return;
    }

    // Kullanıcının telefon bilgisi kayıtlı mı kontrol et
    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('phone')
        .eq('id', data.user.id)
        .single();

      setLoading(false);

      if (!profile?.phone) {
        router.push('/account?welcome=1');
        router.refresh();
        return;
      }
    }

    setLoading(false);
    router.push('/');
    router.refresh();
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setStatusMessage('Lütfen ad soyad, e-posta ve şifre alanlarını doldurun.');
      return;
    }

    setLoading(true);
    setStatusMessage(null);

    const { data, error } = await supabase.auth.signUp({
      email: regEmail.trim(),
      password: regPassword.trim(),
      options: {
        data: { full_name: fullName.trim() },
      },
    });

    setLoading(false);

    if (error) {
      setStatusMessage(`Kayıt başarısız: ${error.message}`);
      return;
    }

    if (data.session) {
      router.push('/account?welcome=1');
      router.refresh();
      return;
    }

    setStatusMessage('Üyeliğiniz oluşturuldu! E-posta adresinizi doğruladıktan sonra giriş yapabilirsiniz.');
    setMode('login');
    setEmail(regEmail);
  };
  
  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setStatusMessage('Şifre sıfırlama bağlantısı için önce E-Postanız alanını doldurun.');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`,
    });
    setLoading(false);

    if (error) {
      setStatusMessage(`Hata: ${error.message}`);
    } else {
      setStatusMessage('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#1C1B19]">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-12">
        {/* SOL SÜTUN: Marka, Sekmeler ve Form */}
        <div className="flex flex-col justify-center bg-white px-6 py-12 sm:px-14 lg:col-span-6">
          <div className="mx-auto w-full max-w-md">
            <div className="text-center">
              <Link
                href="/"
                className="inline-block text-3xl font-semibold tracking-[0.14em] text-[#1C1B19] lowercase"
              >
                arven<span className="font-normal text-[#8C6D46]">home</span>
              </Link>
            </div>

            {/* Üye Girişi / Üye Ol Sekmeleri */}
            <div className="mt-8 grid grid-cols-2 border-b border-[#E8E2D9] text-sm">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setStatusMessage(null);
                }}
                className={`pb-3 text-center font-medium transition ${
                  mode === 'login'
                    ? 'border-b-2 border-[#8C6D46] font-semibold text-[#1C1B19]'
                    : 'text-[#8C857B] hover:text-[#1C1B19]'
                }`}
              >
                Üye Girişi
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setStatusMessage(null);
                }}
                className={`pb-3 text-center font-medium transition ${
                  mode === 'register'
                    ? 'border-b-2 border-[#8C6D46] font-semibold text-[#1C1B19]'
                    : 'text-[#8C857B] hover:text-[#1C1B19]'
                }`}
              >
                Üye Ol
              </button>
            </div>

            {statusMessage && (
              <div className="mt-5 rounded-lg border border-[#8C6D46]/40 bg-[#FAF8F5] px-4 py-2.5 text-xs font-medium text-[#8C6D46]">
                {statusMessage}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="mt-7 space-y-5">
                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12 sm:gap-4">
                  <label
                    htmlFor="login-email"
                    className="text-xs font-medium text-[#2E2B26] sm:col-span-3"
                  >
                    E-Postanız
                  </label>
                  <div className="sm:col-span-9">
                    <input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="E-Postanız"
                      className="h-11 w-full rounded border border-[#E3DDD3] bg-white px-3.5 text-xs text-[#1C1B19] placeholder-[#9A9389] outline-none transition focus:border-[#8C6D46]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-12 sm:gap-4">
                  <label
                    htmlFor="login-password"
                    className="text-xs font-medium text-[#2E2B26] sm:col-span-3"
                  >
                    Şifre
                  </label>
                  <div className="sm:col-span-9">
                    <input
                      id="login-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Şifre"
                      className="h-11 w-full rounded border border-[#E3DDD3] bg-white px-3.5 text-xs text-[#1C1B19] placeholder-[#9A9389] outline-none transition focus:border-[#8C6D46]"
                    />
                  </div>
                </div>

                <div className="pt-1 sm:pl-[25%]">
                  <button
                    type="submit"
                    disabled={loading}
                    className="h-11 w-full rounded bg-[#1C1B19] text-xs font-bold tracking-[0.14em] text-[#FAF8F5] uppercase transition hover:bg-[#8C6D46] disabled:opacity-50"
                  >
                    {loading ? 'GİRİŞ YAPILIYOR...' : 'GİRİŞ YAP'}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1 text-xs sm:pl-[25%]">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[#5C564E]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border-[#D5CEC2] accent-[#8C6D46]"
                    />
                    <span>Beni Hatırla</span>
                  </label>

                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="font-medium text-[#8C6D46] hover:underline"
                  >
                    Şifremi Unuttum
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="mt-7 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#2E2B26]">
                    Ad Soyad
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Adınız Soyadınız"
                    className="h-11 w-full rounded border border-[#E3DDD3] bg-white px-3.5 text-xs text-[#1C1B19] placeholder-[#9A9389] outline-none transition focus:border-[#8C6D46]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#2E2B26]">
                    E-Postanız
                  </label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="E-Postanız"
                    className="h-11 w-full rounded border border-[#E3DDD3] bg-white px-3.5 text-xs text-[#1C1B19] placeholder-[#9A9389] outline-none transition focus:border-[#8C6D46]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#2E2B26]">
                    Şifre
                  </label>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="En az 6 karakter şifre"
                    className="h-11 w-full rounded border border-[#E3DDD3] bg-white px-3.5 text-xs text-[#1C1B19] placeholder-[#9A9389] outline-none transition focus:border-[#8C6D46]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 h-11 w-full rounded bg-[#8C6D46] text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-[#1C1B19] disabled:opacity-50"
                >
                  {loading ? 'KAYIT YAPILIYOR...' : 'ÜYE OL'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* SAĞ SÜTUN: Dekoratif Salon Görseli */}
        <div className="relative hidden min-h-[540px] lg:col-span-6 lg:block">
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=80"
            alt="Arvenhome Salon ve Aydınlatma Koleksiyonu"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B19]/30 via-transparent to-transparent" />
        </div>
      </div>
    </main>
  );
}