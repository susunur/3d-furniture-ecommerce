'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    // İstersen burada Supabase'deki bir 'contact_messages' tablosuna insert atabilirsin.
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1B19]">
      {/* Üst Başlık */}
      <section className="border-b border-[#E8E2D9] bg-white/60 px-6 py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8C6D46]">
          Bize Ulaşın
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          İletişim
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#6B665F]">
          Ürünlerimiz, 3D model inceleme desteği, özel ölçü siparişleriniz veya
          iş birlikleri için bizimle dilediğiniz zaman iletişime geçebilirsiniz.
        </p>
      </section>

      {/* İçerik Alanı */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-14 lg:grid-cols-5">
        {/* Sol: İletişim Bilgileri */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-[#E8E2D9] bg-white p-7 shadow-sm">
            <h2 className="text-lg font-bold">İletişim Bilgileri</h2>
            <p className="mt-1 text-xs text-[#6B665F]">
              Ekibimiz mesajlarınıza en kısa sürede dönüş sağlar.
            </p>

            <div className="mt-6 space-y-5 text-sm">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F2ED] text-[#8C6D46]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D46]">
                    Adres
                  </p>
                  <p className="mt-0.5 text-[#1C1B19]">
                    Arvenhome Showroom &amp; Ofis
                    <br />
                    Merkez / Kütahya, Türkiye
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F2ED] text-[#8C6D46]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D46]">
                    Telefon
                  </p>
                  <p className="mt-0.5 text-[#1C1B19]">+90 (274) 000 00 00</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F2ED] text-[#8C6D46]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D46]">
                    E-Posta
                  </p>
                  <p className="mt-0.5 text-[#1C1B19]">info@arvenhome.com</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F2ED] text-[#8C6D46]">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6D46]">
                    Çalışma Saatleri
                  </p>
                  <p className="mt-0.5 text-[#1C1B19]">
                    Pazartesi – Cumartesi: 09:00 – 19:00
                    <br />
                    Pazar: Kapalı
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sağ: İletişim Formu */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-[#E8E2D9] bg-white p-7 shadow-sm sm:p-9">
            <h2 className="text-lg font-bold">Mesaj Gönderin</h2>
            <p className="mt-1 text-xs text-[#6B665F]">
              Formu doldurup gönderin, sizinle en kısa sürede iletişime geçelim.
            </p>

            {submitted ? (
              <div className="mt-8 flex flex-col items-center rounded-xl border border-[#E8E2D9] bg-[#FAF8F5] p-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-[#8C6D46]" />
                <h3 className="mt-4 text-base font-bold">Mesajınız Alındı</h3>
                <p className="mt-1 max-w-sm text-xs text-[#6B665F]">
                  Bize ulaştığınız için teşekkür ederiz. Ekibimiz en kısa sürede
                  e-posta adresiniz üzerinden dönüş yapacaktır.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 rounded-lg border border-[#E8E2D9] bg-white px-5 py-2.5 text-xs font-semibold transition hover:border-[#8C6D46]"
                >
                  Yeni Mesaj Gönder
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#1C1B19]">
                      Ad Soyad *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      placeholder="Adınız Soyadınız"
                      className="w-full rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#1C1B19]">
                      E-Posta *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="ornek@mail.com"
                      className="w-full rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#8C6D46] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1C1B19]">
                    Konu
                  </label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    placeholder="Örn: Sipariş durumu, ürün bilgisi..."
                    className="w-full rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#8C6D46] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#1C1B19]">
                    Mesajınız *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    placeholder="Size nasıl yardımcı olabiliriz?"
                    className="w-full resize-none rounded-lg border border-[#E8E2D9] bg-[#FAF8F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#8C6D46] focus:bg-white"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#8C6D46] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#1C1B19] sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  Mesajı Gönder
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}