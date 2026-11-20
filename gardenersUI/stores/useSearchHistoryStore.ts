"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface SearchHistoryState {
  searches: string[];
  addSearch: (query: string) => void;
  removeSearch: (query: string) => void;
  clearSearches: () => void;
}

export const useSearchHistoryStore = create<SearchHistoryState>()(
  persist(
    (set, get) => ({
      searches: [
        "Hạt giống cà chua bi",
        "Phân trùn quế",
        "Đất vi sinh hữu cơ",
        "Kéo tỉa cành cây",
      ],

      addSearch: (query: string) => {
        const trimmed = query.trim();
        if (!trimmed) return;
        const current = get().searches;
        // Loại bỏ từ trùng lặp và đưa từ mới nhất lên đầu danh sách (tối đa 10 từ)
        const filtered = current.filter(
          (item) => item.toLowerCase() !== trimmed.toLowerCase()
        );
        set({ searches: [trimmed, ...filtered].slice(0, 10) });
      },

      removeSearch: (query: string) => {
        set({
          searches: get().searches.filter(
            (item) => item.toLowerCase() !== query.toLowerCase()
          ),
        });
      },

      clearSearches: () => {
        set({ searches: [] });
      },
    }),
    {
      name: "gardeners_recent_searches",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

