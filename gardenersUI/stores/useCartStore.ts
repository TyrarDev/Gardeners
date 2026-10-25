"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { ProductItem, ProductVariantItem } from "@/types";

export interface CartItem {
  id: string; // unique item id: productId or productId_variantId
  productId: string;
  productName: string;
  variantId?: string;
  variantName?: string;
  price: number;
  originalPrice?: number | null;
  imageUrl?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (
    product: ProductItem,
    variant?: ProductVariantItem | null,
    quantity?: number
  ) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalCount: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, variant = null, quantity = 1) => {
        const { items } = get();
        const itemId = variant ? `${product.id}_${variant.id}` : product.id;
        const itemPrice =
          variant?.price || product.price || product.minPrice || 0;
        const itemOriginalPrice =
          variant?.originalPrice || product.originalPrice || null;

        const existingIndex = items.findIndex((i) => i.id === itemId);

        if (existingIndex > -1) {
          const updated = [...items];
          updated[existingIndex].quantity += quantity;
          set({ items: updated });
        } else {
          const newItem: CartItem = {
            id: itemId,
            productId: product.id,
            productName: product.name,
            variantId: variant?.id,
            variantName: variant?.variantName,
            price: itemPrice,
            originalPrice: itemOriginalPrice,
            imageUrl: product.imageUrl,
            quantity: Math.max(1, quantity),
          };
          set({ items: [...items, newItem] });
        }
      },

      removeItem: (itemId) => {
        set({ items: get().items.filter((i) => i.id !== itemId) });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }
        const updated = get().items.map((i) =>
          i.id === itemId ? { ...i, quantity } : i
        );
        set({ items: updated });
      },

      clearCart: () => {
        set({ items: [] });
      },

      getTotalCount: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },
    }),
    {
      name: "gardeners_cart",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
