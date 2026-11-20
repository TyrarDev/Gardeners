"use client";

import { create } from "zustand";

interface SearchModalState {
  isOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
}

export const useSearchModalStore = create<SearchModalState>((set) => ({
  isOpen: false,
  openSearch: () => set({ isOpen: true }),
  closeSearch: () => set({ isOpen: false }),
}));

