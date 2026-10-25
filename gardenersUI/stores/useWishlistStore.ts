"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "@/components/ui/Toast";
import { ProductItem } from "@/types";

interface WishlistState {
  favorites: string[];
  savedProducts: Record<string, ProductItem>;
  toggleFavorite: (productId: string, productName?: string, productData?: ProductItem) => void;
  isFavorite: (productId: string) => boolean;
  saveProductData: (product: ProductItem) => void;
  removeFavorite: (productId: string, productName?: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      favorites: [],
      savedProducts: {},

      toggleFavorite: (productId: string, productName?: string, productData?: ProductItem) => {
        const { favorites, savedProducts } = get();
        const exists = favorites.includes(productId);

        if (exists) {
          const updated = favorites.filter((id) => id !== productId);
          const updatedSaved = { ...savedProducts };
          delete updatedSaved[productId];
          set({ favorites: updated, savedProducts: updatedSaved });
          toast.info(
            "Đã xóa khỏi yêu thích",
            productName ? `${productName} đã được bỏ khỏi danh sách yêu thích.` : "Đã bỏ khỏi danh sách yêu thích."
          );
        } else {
          const updated = [...favorites, productId];
          const updatedSaved = { ...savedProducts };
          if (productData) {
            updatedSaved[productId] = productData;
          }
          set({ favorites: updated, savedProducts: updatedSaved });
          toast.success(
            "Đã thêm vào yêu thích",
            productName ? `${productName} đã được lưu vào danh sách yêu thích.` : "Đã lưu vào danh sách yêu thích."
          );
        }
      },

      removeFavorite: (productId: string, productName?: string) => {
        const { favorites, savedProducts } = get();
        const updated = favorites.filter((id) => id !== productId);
        const updatedSaved = { ...savedProducts };
        delete updatedSaved[productId];
        set({ favorites: updated, savedProducts: updatedSaved });
        toast.info(
          "Đã xóa khỏi yêu thích",
          productName ? `${productName} đã được bỏ khỏi danh sách yêu thích.` : "Đã bỏ khỏi danh sách yêu thích."
        );
      },

      saveProductData: (product: ProductItem) => {
        const { savedProducts } = get();
        set({
          savedProducts: {
            ...savedProducts,
            [product.id]: product,
          },
        });
      },

      isFavorite: (productId: string) => {
        return get().favorites.includes(productId);
      },

      clearWishlist: () => {
        set({ favorites: [], savedProducts: {} });
        toast.info("Đã xóa toàn bộ", "Danh sách yêu thích đã được làm trống.");
      },
    }),
    {
      name: "gardeners_wishlist",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
