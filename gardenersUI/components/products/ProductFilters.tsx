"use client";

import React from "react";
import { SlidersHorizontal, Star, Check, Heart, Truck } from "lucide-react";
import { CategoryItem } from "@/types";

export interface PriceRangeOption {
  id: string;
  label: string;
  min: number;
  max: number;
}

export const PRICE_RANGES: PriceRangeOption[] = [
  { id: "all", label: "Tất cả mức giá", min: 0, max: Infinity },
  { id: "under-50k", label: "Dưới 50.000đ", min: 0, max: 50000 },
  { id: "50k-150k", label: "50.000đ - 150.000đ", min: 50000, max: 150000 },
  { id: "150k-300k", label: "150.000đ - 300.000đ", min: 150000, max: 300000 },
  { id: "over-300k", label: "Trên 300.000đ", min: 300000, max: Infinity },
];

const CATEGORY_ICONS: Record<string, string> = {
  "Hạt giống F1": "🌱",
  "Đất sạch & Giá thể": "🪴",
  "Phân bón hữu cơ": "🌿",
  "Dụng cụ làm vườn": "✂️",
  "Thuốc sinh học": "💧",
};

interface ProductFiltersProps {
  categories: CategoryItem[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
  selectedPriceRange: string;
  onSelectPriceRange: (id: string) => void;
  minRating: number;
  onSelectMinRating: (rating: number) => void;
  onlyInStock: boolean;
  onToggleInStock: (val: boolean) => void;
  onlyCombos: boolean;
  onToggleCombos: (val: boolean) => void;
  onlyWishlist: boolean;
  onToggleWishlist: (val: boolean) => void;
  wishlistCount: number;
  totalProductsCount: number;
  getCategoryProductCount: (categoryId: string) => number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  selectedPriceRange,
  onSelectPriceRange,
  minRating,
  onSelectMinRating,
  onlyInStock,
  onToggleInStock,
  onlyCombos,
  onToggleCombos,
  onlyWishlist,
  onToggleWishlist,
  wishlistCount,
  totalProductsCount,
  getCategoryProductCount,
  hasActiveFilters,
  onResetFilters,
}) => {
  return (
    <aside className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-6">
        {/* Header Bộ Lọc */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2 font-bold text-sm text-zinc-900 dark:text-zinc-100">
            <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
            <span>Bộ lọc nâng cao</span>
          </div>
          {hasActiveFilters && (
            <button
              onClick={onResetFilters}
              className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-semibold cursor-pointer"
            >
              Xóa tất cả
            </button>
          )}
        </div>

        {/* 1. Danh mục sản phẩm */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            Danh mục nông nghiệp
          </h3>
          <div className="space-y-1.5">
            <button
              onClick={() => onSelectCategory(null)}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                selectedCategoryId === null
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              <span className="flex items-center gap-2">
                <span>🌾</span> Tất cả danh mục
              </span>
              <span className="text-[11px] opacity-80">{totalProductsCount}</span>
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              const icon = CATEGORY_ICONS[cat.name] || "🌿";
              const count = getCategoryProductCount(cat.id);
              return (
                <button
                  key={cat.id}
                  onClick={() => onSelectCategory(isSelected ? null : cat.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span>{icon}</span> {cat.name}
                  </span>
                  <span className="text-[11px] opacity-80 shrink-0">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Khoảng giá (Price Range Filter) */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            Khoảng giá (VNĐ)
          </h3>
          <div className="space-y-2">
            {PRICE_RANGES.map((range) => {
              const isSelected = selectedPriceRange === range.id;
              return (
                <label
                  key={range.id}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50"
                      : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent"
                  }`}
                >
                  <input
                    type="radio"
                    name="price-filter"
                    checked={isSelected}
                    onChange={() => onSelectPriceRange(range.id)}
                    className="accent-emerald-600 w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>{range.label}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* 3. Đánh giá chất lượng (Rating Filter) */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            Đánh giá tối thiểu
          </h3>
          <div className="space-y-1.5">
            {[
              { stars: 4.5, label: "Từ 4.5 sao trở lên" },
              { stars: 4.0, label: "Từ 4.0 sao trở lên" },
              { stars: 0, label: "Tất cả đánh giá" },
            ].map((item) => (
              <button
                key={item.stars}
                onClick={() => onSelectMinRating(item.stars)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  minRating === item.stars
                    ? "bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{item.label}</span>
                </span>
                {minRating === item.stars && <Check className="w-3.5 h-3.5 text-amber-500" />}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Trạng thái & Ưu đãi đặc biệt */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            Tình trạng hàng & Tùy chọn
          </h3>
          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyInStock}
                onChange={(e) => onToggleInStock(e.target.checked)}
                className="accent-emerald-600 w-4 h-4 rounded-md cursor-pointer"
              />
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                Chỉ hiện sản phẩm còn hàng
              </span>
            </label>

            <label className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyCombos}
                onChange={(e) => onToggleCombos(e.target.checked)}
                className="accent-emerald-600 w-4 h-4 rounded-md cursor-pointer"
              />
              <span className="font-medium text-zinc-700 dark:text-zinc-300">
                Combo làm vườn tiết kiệm
              </span>
            </label>

            <label className="flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWishlist}
                onChange={(e) => onToggleWishlist(e.target.checked)}
                className="accent-rose-500 w-4 h-4 rounded-md cursor-pointer"
              />
              <span className="font-medium text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                Chỉ xem Wishlist ({wishlistCount})
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Banner hỗ trợ nhà vườn */}
      <div className="rounded-3xl p-6 bg-gradient-to-br from-emerald-600 to-teal-800 text-white shadow-md space-y-3">
        <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
          <Truck className="w-5 h-5 text-white" />
        </div>
        <h4 className="font-bold text-sm">Giao Hỏa Tốc Đô Thị</h4>
        <p className="text-xs text-emerald-100 leading-relaxed">
          Đơn hàng đất sạch, phân bón và dụng cụ cồng kềnh được hỗ trợ giao ngay trong 2-4h tại TP.HCM & Hà Nội.
        </p>
      </div>
    </aside>
  );
};
