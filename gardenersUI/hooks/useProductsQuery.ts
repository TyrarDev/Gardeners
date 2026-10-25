"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { ProductItem } from "@/types";

interface UseProductsParams {
  categoryId?: string;
  keyword?: string;
  isFeatured?: boolean;
  limit?: number;
}

export function useProductsQuery(params: UseProductsParams = {}) {
  const { categoryId, keyword, isFeatured, limit = 20 } = params;

  return useQuery({
    queryKey: ["products", { categoryId, keyword, isFeatured, limit }],
    queryFn: async (): Promise<ProductItem[]> => {
      const res = await api.get<ProductItem[]>("/api/products", {
        params: {
          categoryId: categoryId || undefined,
          keyword: keyword || undefined,
          isFeatured: isFeatured !== undefined ? isFeatured : undefined,
          limit,
        },
      });
      return Array.isArray(res.data) ? res.data : [];
    },
    staleTime: 1000 * 60 * 5,
    refetchOnReconnect: "always",
    refetchOnWindowFocus: true,
  });
}

export function useFeaturedProductsQuery(limit: number = 8) {
  return useQuery({
    queryKey: ["products", "featured", limit],
    queryFn: async (): Promise<ProductItem[]> => {
      const res = await api.get<ProductItem[]>("/api/products/featured", {
        params: { limit },
      });
      return Array.isArray(res.data) ? res.data : [];
    },
    staleTime: 1000 * 60 * 5,
    refetchOnReconnect: "always",
    refetchOnWindowFocus: true,
  });
}

export function useProductDetailQuery(id?: string) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: async (): Promise<ProductItem | null> => {
      if (!id) return null;
      const res = await api.get<ProductItem>(`/api/products/${id}`);
      return res.status === 200 && res.data ? res.data : null;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
  });
}

export interface ProductReviewItem {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export function useProductReviewsQuery(productId?: string) {
  return useQuery({
    queryKey: ["product-reviews", productId],
    queryFn: async (): Promise<ProductReviewItem[]> => {
      if (!productId) return [];
      const res = await api.get<ProductReviewItem[]>(`/api/products/${productId}/reviews`);
      return Array.isArray(res.data) ? res.data : [];
    },
    enabled: !!productId,
    staleTime: 1000 * 60 * 2,
  });
}

