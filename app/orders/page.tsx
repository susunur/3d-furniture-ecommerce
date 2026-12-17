'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  Package,
  MapPin,
  Calendar,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

interface OrderItem {
  id: string;
  quantity: number;
  unit_price: number;
  products: {
    id: string;
    title: string;
    slug: string;
    image_url: string | null;
  } | null;
}

interface Order {
  id: string;
  total_amount: number;
  status: string;
  shipping_address: string | null;
  created_at: string | null;
  order_items: OrderItem[];
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'hazirlaniyor':
      return {
        label: 'Hazırlanıyor',
        icon: Clock,
        className: 'border-amber-200 bg-amber-50 text-amber-800',
      };
    case 'kargoda':
      return {
        label: 'Kargoda',
        icon: Truck,
        className: 'border-blue-200 bg-blue-50 text-blue-800',
      };
    case 'teslim_edildi':
      return {
        label: 'Teslim Edildi',
        icon: CheckCircle2,
        className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'iptal_edildi':
      return {
        label: 'İptal Edildi',
        icon: XCircle,
        className: 'border-red-200 bg-red-50 text-red-700',
      };
    default:
      return {
        label: status || 'İşlemde',
        icon: Package,
        className: 'border-[#E3DDD3] bg-[#F5F2ED] text-[#5C564E]',
      };
  }
}

function formatTL(amount: number): string {
  return `${Number(amount).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return 'Tarih belirtilmedi';
  return new Date(dateString).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadOrders() {
      setLoading(true);
      setError(null);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace('/login');
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('orders')
        .select(
          `
          id,
          total_amount,
          status,
          shipping_address,
          created_at,
          order_items (
            id,
            quantity,
            unit_price,
            products (
              id,
              title,
              slug,
              image_url
            )
          )
        `
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError(`Siparişler yüklenirken bir hata oluştu: ${fetchError.message}`);
      } else {
        setOrders((data as unknown as Order[]) || []);
      }

      setLoading(false);
    }

    loadOrders();
  }, [router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF8F5] py-12">
        <div className="mx-auto max-w-4xl space-y-4 px-6">
          <div className="h-10 w-48 animate-pulse rounded-xl bg-[#EFEAE2]" />
          <div className="h-44 animate-pulse rounded-3xl bg-[#EFEAE2]" />
          <div className="h-44 animate-pulse rounded-3xl bg-[#EFEAE2]" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] py-10 text-[#1C1B19]">
      <div className="mx-auto max-w-4xl px-6">
        <Link
          href="/account"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#6E685F] transition hover:text-[#1C1B19]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Hesabıma Dön</span>
        </Link>

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6D46] uppercase">
              HESABIM
            </span>
            <h1 className="mt-1 text-2xl font-semibold text-[#1C1B19]">Siparişlerim</h1>
          </div>
          <p className="text-xs text-[#6E685F]">
            Toplam <span className="font-semibold text-[#1C1B19]">{orders.length}</span> sipariş
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="rounded-3xl border border-[#E8E2D9] bg-white p-12 text-center shadow-xs">
            <ShoppingBag className="mx-auto h-12 w-12 text-[#D5CEC2]" />
            <h2 className="mt-4 text-base font-semibold text-[#1C1B19]">
              Henüz siparişiniz bulunmuyor
            </h2>
            <p className="mt-1.5 text-xs text-[#6E685F]">
              Koleksiyonumuzdaki ürünleri keşfedip ilk siparişinizi oluşturabilirsiniz.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#1C1B19] px-7 text-xs font-bold tracking-[0.12em] text-[#FAF8F5] uppercase transition hover:bg-[#8C6D46]"
            >
              Ürünlere Göz At
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const badge = getStatusBadge(order.status);
              const StatusIcon = badge.icon;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-3xl border border-[#E8E2D9] bg-white shadow-xs"
                >
                  {/* Sipariş Üst Bilgisi */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFEAE2] bg-[#FAF8F5]/60 px-6 py-4">
                    <div className="flex flex-wrap items-center gap-6 text-xs">
                      <div>
                        <span className="block text-[10px] font-semibold tracking-wider text-[#8C857B] uppercase">
                          Sipariş Kodu
                        </span>
                        <span className="font-mono font-semibold text-[#1C1B19]">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[10px] font-semibold tracking-wider text-[#8C857B] uppercase">
                          Tarih
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#4A453E]">
                          <Calendar className="h-3 w-3 text-[#8C6D46]" />
                          {formatDate(order.created_at)}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[10px] font-semibold tracking-wider text-[#8C857B] uppercase">
                          Toplam (KDV Dahil)
                        </span>
                        <span className="font-bold text-[#1C1B19]">
                          {formatTL(order.total_amount)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${badge.className}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {badge.label}
                    </span>
                  </div>

                  {/* Sipariş İçindeki Ürünler */}
                  <div className="divide-y divide-[#F0EBE3] px-6">
                    {order.order_items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 py-4">
                        <img
                          src={
                            item.products?.image_url ||
                            'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={item.products?.title || 'Ürün'}
                          className="h-16 w-16 shrink-0 rounded-xl border border-[#EFEAE2] bg-[#FAF8F5] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          {item.products?.slug ? (
                            <Link
                              href={`/products/${item.products.slug}`}
                              className="line-clamp-1 text-xs font-semibold text-[#1C1B19] hover:text-[#8C6D46]"
                            >
                              {item.products.title}
                            </Link>
                          ) : (
                            <p className="text-xs font-semibold text-[#1C1B19]">
                              {item.products?.title || 'Ürün bilgisi mevcut değil'}
                            </p>
                          )}
                          <p className="mt-1 text-[11px] text-[#7D766C]">
                            Adet: {item.quantity} × {formatTL(item.unit_price)}
                          </p>
                        </div>
                        <p className="text-xs font-semibold text-[#1C1B19]">
                          {formatTL(item.unit_price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Teslimat Adresi */}
                  {order.shipping_address && (
                    <div className="flex items-start gap-2 border-t border-[#EFEAE2] bg-[#FAF8F5]/40 px-6 py-3.5 text-xs text-[#5C564E]">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C6D46]" />
                      <span className="leading-relaxed">
                        <strong className="text-[#1C1B19]">Teslimat Adresi:</strong>{' '}
                        {order.shipping_address}
                      </span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}