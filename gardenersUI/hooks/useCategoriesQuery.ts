"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { CategoryItem } from "@/types";

export function useCategoriesQuery(keyword?: string) {
  return useQuery({
    queryKey: ["categories", keyword || ""],
    queryFn: async (): Promise<CategoryItem[]> => {
      const res = await api.get<CategoryItem[]>("/api/categories", {
        params: keyword ? { keyword } : undefined,
      });
      return Array.isArray(res.data) ? res.data : [];
    },
    staleTime: 1000 * 60 * 5, // 5 phút cache
    refetchOnReconnect: "always",
    refetchOnWindowFocus: true,
  });
}
