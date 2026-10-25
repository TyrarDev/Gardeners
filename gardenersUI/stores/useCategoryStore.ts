import { create } from "zustand";
import api from "@/lib/api";
import { CategoryStore, CategoryItem } from "@/types";

export const useCategoryStore = create<CategoryStore>((set) => ({
  categories: [],
  loading: false,
  error: null,

  fetchCategories: async (keyword?: string) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get<CategoryItem[]>("/api/categories", {
        params: keyword ? { keyword } : undefined,
      });

      const data = Array.isArray(res.data) ? res.data : [];
      set({ categories: data, loading: false });
      return data;
    } catch (err: unknown) {
      console.error("Lỗi khi tải danh mục từ cơ sở dữ liệu:", err);
      set({ error: "Không thể tải danh mục từ máy chủ.", loading: false });
      return [];
    }
  },
}));

// Tự động lắng nghe sự kiện khôi phục kết nối để nạp lại danh mục ngay lập tức
if (typeof window !== "undefined") {
  window.addEventListener("app:reconnected", () => {
    useCategoryStore.getState().fetchCategories();
  });
  window.addEventListener("online", () => {
    useCategoryStore.getState().fetchCategories();
  });
}

export default useCategoryStore;
