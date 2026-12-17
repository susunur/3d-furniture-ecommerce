import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, CartItem } from '@/types';
import { supabase } from '@/lib/supabase';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  syncing: boolean;
  stockMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  clearStockMessage: () => void;
  addItem: (product: Product) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, delta: number) => Promise<void>;
  clearCart: () => Promise<void>;
  syncWithSupabase: () => Promise<void>;
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      syncing: false,
      stockMessage: null,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false, stockMessage: null }),
      clearStockMessage: () => set({ stockMessage: null }),

      addItem: async (product) => {
        const availableStock = product.stock ?? 0;
        if (availableStock <= 0) {
          set({
            stockMessage: 'Stok sınırı aşıldı.',
            isOpen: true,
          });
          return;
        }

        const currentItems = get().items;
        const existing = currentItems.find((i) => i.product.id === product.id);
        const nextQuantity = existing ? existing.quantity + 1 : 1;

        if (nextQuantity > availableStock) {
          set({
            stockMessage: 'Stok sınırı aşıldı.',
            isOpen: true,
          });
          return;
        }

        // 1. Arayüzü anında güncelle (Optimistic UI)
        if (existing) {
          set({
            items: currentItems.map((i) =>
              i.product.id === product.id ? { ...i, quantity: nextQuantity } : i
            ),
            isOpen: true,
            stockMessage: null,
          });
        } else {
          set({
            items: [...currentItems, { product, quantity: 1 }],
            isOpen: true,
            stockMessage: null,
          });
        }

        // 2. Kullanıcı giriş yapmışsa Supabase cart_items tablosuna kaydet
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        if (existing) {
          await supabase
            .from('cart_items')
            .update({ quantity: nextQuantity })
            .eq('user_id', user.id)
            .eq('product_id', product.id);
        } else {
          await supabase.from('cart_items').insert({
            user_id: user.id,
            product_id: product.id,
            quantity: 1,
          });
        }
      },

      removeItem: async (productId) => {
        set({
          items: get().items.filter((i) => i.product.id !== productId),
          stockMessage: null,
        });

        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);
      },

      updateQuantity: async (productId, delta) => {
        const targetItem = get().items.find((i) => i.product.id === productId);
        if (!targetItem) return;

        const availableStock = targetItem.product.stock ?? 0;
        const nextQty = targetItem.quantity + delta;

        if (nextQty < 1) return;

        if (nextQty > availableStock) {
          set({
            stockMessage: 'Stok sınırı aşıldı.',
          });
          return;
        }

        set({
          items: get().items.map((i) =>
            i.product.id === productId ? { ...i, quantity: nextQty } : i
          ),
          stockMessage: null,
        });

        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        await supabase
          .from('cart_items')
          .update({ quantity: nextQty })
          .eq('user_id', user.id)
          .eq('product_id', productId);
      },

      clearCart: async () => {
        set({ items: [], stockMessage: null });

        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        await supabase.from('cart_items').delete().eq('user_id', user.id);
      },

      syncWithSupabase: async () => {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        set({ syncing: true });

        // Veritabanındaki mevcut sepeti ürün detaylarıyla birlikte çek
        const { data: dbItems, error } = await supabase
          .from('cart_items')
          .select('product_id, quantity, products(*)')
          .eq('user_id', user.id);

        if (error) {
          set({ syncing: false });
          return;
        }

        const localItems = get().items;
        const mergedMap = new Map<string, CartItem>();

        // Önce veritabanındaki ürünleri haritaya al
        if (dbItems) {
          for (const row of dbItems as unknown as Array<{
            product_id: string;
            quantity: number;
            products: Product;
          }>) {
            if (!row.products) continue;
            mergedMap.set(row.product_id, {
              product: row.products,
              quantity: Math.min(row.quantity, row.products.stock ?? row.quantity),
            });
          }
        }

        // Yerelde (giriş yapmadan önce) eklenen ürünler varsa birleştir ve DB'ye yaz
        for (const local of localItems) {
          const existing = mergedMap.get(local.product.id);
          const maxStock = local.product.stock ?? local.quantity;
          if (existing) {
            const combinedQty = Math.min(existing.quantity + local.quantity, maxStock);
            mergedMap.set(local.product.id, {
              product: local.product,
              quantity: combinedQty,
            });
            await supabase
              .from('cart_items')
              .update({ quantity: combinedQty })
              .eq('user_id', user.id)
              .eq('product_id', local.product.id);
          } else {
            const safeQty = Math.min(local.quantity, maxStock);
            if (safeQty > 0) {
              mergedMap.set(local.product.id, {
                product: local.product,
                quantity: safeQty,
              });
              await supabase.from('cart_items').insert({
                user_id: user.id,
                product_id: local.product.id,
                quantity: safeQty,
              });
            }
          }
        }

        set({
          items: Array.from(mergedMap.values()),
          syncing: false,
        });
      },

      getTotalItems: () => {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce((sum, i) => {
          const activePrice = i.product.discount_price ?? i.product.price;
          return sum + activePrice * i.quantity;
        }, 0);
      },
    }),
    {
      name: 'arvenhome-cart-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);