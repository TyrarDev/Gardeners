"use client";

import React, { useId } from "react";
import { SlidersHorizontal, Star, Check, Heart, Truck } from "lucide-react";
import { CategoryItem } from "@/types";
import Checkbox from "@/components/ui/Checkbox";
import Radio from "@/components/ui/Radio";
import { useCurrencyStore, useFormatPrice } from "@/stores/useCurrencyStore";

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
  "Hạt giống": "🌱",
  "Hạt giống F1": "🌱",
  "Đất trồng & Giá thể": "🪴",
  "Đất sạch & Giá thể": "🪴",
  "Phân bón & Thuốc": "🧪",
  "Phân bón hữu cơ": "🌿",
  "Chậu & Dụng cụ": "🧰",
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
  const radioGroupName = useId();
  const formatPrice = useFormatPrice();
  const currency = useCurrencyStore((s) => s.currency);

  const renderRangeLabel = (range: PriceRangeOption) => {
    if (range.id === "all") return "Tất cả mức giá";
    if (range.min === 0) return `Dưới ${formatPrice(range.max)}`;
    if (!Number.isFinite(range.max)) return `Trên ${formatPrice(range.min)}`;
    return `${formatPrice(range.min)} - ${formatPrice(range.max)}`;
  };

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
              type="button"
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
              type="button"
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
              <span className="text-[11px] opacity-85 font-bold">{totalProductsCount}</span>
            </button>

            {categories.map((cat) => {
              const hasActiveSub = Boolean(
                cat.subCategories?.some((s) => s.id === selectedCategoryId)
              );
              const isSelected = selectedCategoryId === cat.id;
              const isExpanded = isSelected || hasActiveSub;
              const icon = CATEGORY_ICONS[cat.name] || "🌿";
              const count = getCategoryProductCount(cat.id);

              return (
                <div key={cat.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(isSelected ? null : cat.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-emerald-600 text-white shadow-xs"
                        : hasActiveSub
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/50"
                        : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span>{icon}</span> {cat.name}
                    </span>
                    <span className="text-[11px] opacity-85 font-bold shrink-0">{count}</span>
                  </button>

                  {/* Hiển thị danh mục con (Cấp 2) khi chọn nhóm cha */}
                  {isExpanded && cat.subCategories && cat.subCategories.length > 0 && (
                    <div className="pl-5 pr-1 py-1 space-y-1 border-l-2 border-emerald-200/70 dark:border-emerald-900/60 ml-4">
                      {cat.subCategories.map((sub) => {
                        const subSelected = selectedCategoryId === sub.id;
                        const subCount = getCategoryProductCount(sub.id);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => onSelectCategory(subSelected ? cat.id : sub.id)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                              subSelected
                                ? "bg-emerald-600 text-white font-bold"
                                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200"
                            }`}
                          >
                            <span className="truncate">{sub.name}</span>
                            <span className="opacity-75 shrink-0">{subCount}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Khoảng giá (Price Range Filter — dùng custom Radio chuẩn giao diện) */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            Khoảng giá ({currency === "usd" ? "USD" : "VNĐ"})
          </h3>
          <div className="space-y-1.5">
            {PRICE_RANGES.map((range) => {
              const isSelected = selectedPriceRange === range.id;
              return (
                <div
                  key={range.id}
                  className={`px-3.5 py-2 rounded-xl transition-colors ${
                    isSelected
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50"
                      : "hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent"
                  }`}
                >
                  <Radio
                    name={`price-filter-${radioGroupName}`}
                    checked={isSelected}
                    onChange={() => onSelectPriceRange(range.id)}
                    label={renderRangeLabel(range)}
                    size="sm"
                    containerClassName="w-full"
                  />
                </div>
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
                type="button"
                key={item.stars}
                onClick={() => onSelectMinRating(item.stars)}
                className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  minRating === item.stars
                    ? "bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent"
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

        {/* 4. Trạng thái & Ưu đãi đặc biệt (dùng Checkbox dùng chung của hệ thống) */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            Tình trạng hàng & Tùy chọn
          </h3>
          <div className="space-y-1.5">
            <div className="px-2.5 py-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors">
              <Checkbox
                size="sm"
                checked={onlyInStock}
                onChange={(e) => onToggleInStock(e.target.checked)}
                label="Chỉ hiện sản phẩm còn hàng"
              />
            </div>

            <div className="px-2.5 py-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors">
              <Checkbox
                size="sm"
                checked={onlyCombos}
                onChange={(e) => onToggleCombos(e.target.checked)}
                label="Combo làm vườn tiết kiệm"
              />
            </div>

            <div className="px-2.5 py-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors">
              <Checkbox
                size="sm"
                checked={onlyWishlist}
                onChange={(e) => onToggleWishlist(e.target.checked)}
                label={
                  <span className="inline-flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
                    <span>Chỉ xem Wishlist ({wishlistCount})</span>
                  </span>
                }
              />
            </div>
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
