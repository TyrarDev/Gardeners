"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Sparkles, Plus, Check } from "lucide-react";
import { ProductItem } from "@/types";
import { ProductCard } from "@/components/products";
import { toast } from "@/components/ui/Toast";

interface ProductRelatedProps {
  currentProduct: ProductItem;
  allProducts: ProductItem[];
  favorites: string[];
  comparedProducts: ProductItem[];
  onToggleFavorite: (product: ProductItem) => void;
  onToggleCompare: (product: ProductItem) => void;
  onOpenQuickView: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem) => void;
}

export const ProductRelated: React.FC<ProductRelatedProps> = ({
  currentProduct,
  allProducts,
  favorites,
  comparedProducts,
  onToggleFavorite,
  onToggleCompare,
  onOpenQuickView,
  onAddToCart,
}) => {
  // 1. Related products in the same category
  const sameCategoryProducts = allProducts.filter(
    (p) => p.id !== currentProduct.id && p.categoryId === currentProduct.categoryId
  );

  // If not enough in same category, supplement with others
  const otherProducts = allProducts.filter(
    (p) => p.id !== currentProduct.id && p.categoryId !== currentProduct.categoryId
  );

  const relatedProducts = [...sameCategoryProducts, ...otherProducts].slice(0, 4);

  return (
    <div className="space-y-12 text-left">
      {/* SECTION 1: CÙNG DANH MỤC */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                  Sản Phẩm Cùng Danh Mục Gợi Ý
                </h3>
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Các vật tư & giống cây được nhà vườn tin dùng cùng danh mục {currentProduct.categoryName}
              </p>
            </div>

            <Link
              href={`/products?categoryId=${currentProduct.categoryId}`}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 flex items-center gap-1 group"
            >
              <span>Xem tất cả danh mục này</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                viewMode="grid"
                isFavorite={favorites.includes(p.id)}
                isCompared={comparedProducts.some((c) => c.id === p.id)}
                onToggleFavorite={onToggleFavorite}
                onToggleCompare={onToggleCompare}
                onOpenQuickView={onOpenQuickView}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
