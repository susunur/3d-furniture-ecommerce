import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, CartItem } from '@/types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      addItem: (product) => {
        const currentItems = get().items;
        const existing = currentItems.find((i) => i.product.id === product.id);

        if (existing) {
          set({
            items: currentItems.map((i) =>
              i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
            isOpen: true, // Ürün eklenince sağdan çekmeceyi açar
          });
        } else {
          set({
            items: [...currentItems, { product, quantity: 1 }],
            isOpen: true,
          });
        }
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((i) => i.product.id !== productId),
        });
      },

      updateQuantity: (productId, delta) => {
        set({
          items: get().items.map((i) => {
            if (i.product.id !== productId) return i;
            const nextQty = i.quantity + delta;
            return { ...i, quantity: nextQty < 1 ? 1 : nextQty };
          }),
        });
      },

      clearCart: () => set({ items: [] }),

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