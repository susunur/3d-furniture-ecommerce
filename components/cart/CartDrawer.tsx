'use client';

import React from 'react';
import Link from 'next/link';
import { useCartStore } from '@/store/useCartStore';
import { X, Trash2, Plus, Minus, ShoppingBag, AlertCircle } from 'lucide-react';

const VAT_RATE = 0.1;

function formatTL(amount: number): string {
  return `${amount.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQuantity,
    getSubtotal,
    stockMessage,
    clearStockMessage,
  } = useCartStore();

  if (!isOpen) return null;

  const subtotal = getSubtotal();
  const vatAmount = subtotal * VAT_RATE;
  const totalWithVat = subtotal + vatAmount;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Arka Plan Karartması */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-[#1C1B19]/50 backdrop-blur-xs transition-opacity"
      />

      {/* Sağ Çekmece Paneli */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col justify-between bg-[#FAF8F5] text-[#1C1B19] shadow-2xl">
        {/* Üst Başlık */}
        <div className="flex items-center justify-between border-b border-[#E8E2D9] bg-white p-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#8C6D46]" />
            <h2 className="text-base font-semibold tracking-wide text-[#1C1B19]">
              Sepetim ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-full p-2 text-[#5C564E] transition hover:bg-[#FAF8F5] hover:text-[#1C1B19]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Stok Uyarısı */}
        {stockMessage && (
          <div className="mx-5 mt-4 flex items-start justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>{stockMessage}</span>
            </div>
            <button
              type="button"
              onClick={clearStockMessage}
              className="shrink-0 text-amber-700 hover:text-amber-950"
              aria-label="Uyarıyı kapat"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Ürün Listesi */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center space-y-3 text-center text-[#6E685F]">
              <ShoppingBag className="h-12 w-12 text-[#D5CEC2]" />
              <p className="text-sm font-medium text-[#1C1B19]">
                Sepetinizde henüz ürün bulunmuyor.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-2 rounded-full bg-[#1C1B19] px-5 py-2.5 text-xs font-semibold text-[#FAF8F5] transition hover:bg-[#8C6D46]"
              >
                Koleksiyonu Keşfet
              </Link>
            </div>
          ) : (
            items.map(({ product, quantity }) => {
              const activePrice = product.discount_price ?? product.price;
              const maxStock = product.stock ?? 0;
              const isAtMaxStock = maxStock > 0 && quantity >= maxStock;

              return (
                <div
                  key={product.id}
                  className="flex gap-4 rounded-2xl border border-[#E8E2D9] bg-white p-3.5"
                >
                  <img
                    src={
                      product.image_url ||
                      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80'
                    }
                    alt={product.title}
                    className="h-20 w-20 shrink-0 rounded-xl border border-[#EFEAE2] object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={closeCart}
                        className="line-clamp-1 text-xs font-semibold text-[#1C1B19] hover:text-[#8C6D46]"
                      >
                        {product.title}
                      </Link>
                      <p className="mt-1 text-xs font-bold text-[#8C6D46]">
                        {formatTL(activePrice)}{' '}
                        <span className="font-normal text-[#6E685F]">+ KDV</span>
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded border border-[#E3DDD3] bg-[#FAF8F5]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, -1)}
                          className="p-1.5 text-[#5C564E] hover:text-[#1C1B19]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, 1)}
                          className={`p-1.5 transition ${
                            isAtMaxStock
                              ? 'cursor-not-allowed text-[#C5BEB2]'
                              : 'text-[#5C564E] hover:text-[#1C1B19]'
                          }`}
                          title={isAtMaxStock ? `Maksimum stok: ${maxStock}` : 'Adet Artır'}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        className="p-1.5 text-[#8C857B] transition hover:text-red-600"
                        title="Sepetten Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Alt Toplam ve Sipariş Butonu */}
        {items.length > 0 && (
          <div className="space-y-3 border-t border-[#E8E2D9] bg-white p-5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5C564E]">
                <span>Ara Toplam</span>
                <span>{formatTL(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C564E]">
                <span>KDV (%10)</span>
                <span>{formatTL(vatAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EFEAE2] pt-2 text-sm font-bold text-[#1C1B19]">
                <span>Toplam</span>
                <span>{formatTL(totalWithVat)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full rounded bg-[#8C6D46] py-3.5 text-center text-xs font-bold tracking-[0.14em] text-white uppercase transition hover:bg-[#1C1B19]"
            >
              SİPARİŞİ TAMAMLA
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}