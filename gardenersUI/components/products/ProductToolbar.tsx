"use client";

import React, { useState, useRef, useEffect } from "react";
import { Search, X, Filter, ArrowUpDown, Grid3X3, List as ListIcon, History, Trash2 } from "lucide-react";
import { CategoryItem } from "@/types";
import { PRICE_RANGES } from "./ProductFilters";
import Select from "@/components/ui/Select";
import { useSearchHistoryStore } from "@/stores/useSearchHistoryStore";

export type SortOption = "featured" | "price-asc" | "price-desc" | "rating" | "newest";
export type ViewMode = "grid" | "list";

interface ProductToolbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onOpenMobileFilter: () => void;
  hasActiveFilters: boolean;
  activeCategory: CategoryItem | null;
  selectedPriceRange: string;
  minRating: number;
  onlyInStock: boolean;
  onlyCombos: boolean;
  onlyWishlist: boolean;
  onClearCategory: () => void;
  onClearPriceRange: () => void;
  onClearMinRating: () => void;
  onClearInStock: () => void;
  onClearCombos: () => void;
  onClearWishlist: () => void;
  onResetAll: () => void;
}

export const ProductToolbar: React.FC<ProductToolbarProps> = ({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  onOpenMobileFilter,
  hasActiveFilters,
  activeCategory,
  selectedPriceRange,
  minRating,
  onlyInStock,
  onlyCombos,
  onlyWishlist,
  onClearCategory,
  onClearPriceRange,
  onClearMinRating,
  onClearInStock,
  onClearCombos,
  onClearWishlist,
  onResetAll,
}) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const { searches, addSearch, removeSearch, clearSearches } = useSearchHistoryStore();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      addSearch(searchQuery.trim());
      setIsSearchFocused(false);
    }
  };

  const handleSelectRecentSearch = (term: string) => {
    onSearchChange(term);
    addSearch(term);
    setIsSearchFocused(false);
  };

  return (
    <div className="space-y-3">
      {/* Search Bar + Sort + Layout Toggle Controls */}
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 sm:p-5 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Bar With Recent Searches Dropdown */}
        <div ref={searchContainerRef} className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 z-10" />
          <input
            type="text"
            placeholder="Tìm theo tên sản phẩm, hạt giống, phân bón, mã SKU..."
            value={searchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onKeyDown={handleInputKeyDown}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-11 pr-10 py-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-zinc-400"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Dropdown Tìm kiếm gần đây */}
          {isSearchFocused && searches.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-2xl shadow-xl z-30 p-3 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-zinc-100 dark:border-zinc-800">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5" />
                  Tìm kiếm gần đây
                </span>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    clearSearches();
                  }}
                  className="text-[11px] font-semibold text-rose-600 hover:text-rose-500 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Xóa tất cả
                </button>
              </div>

              <div className="pt-2 flex flex-wrap gap-1.5">
                {searches.map((term, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs text-zinc-800 dark:text-zinc-200 border border-zinc-200/60 dark:border-zinc-700/60 hover:border-emerald-400 transition-colors"
                  >
                    <span
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectRecentSearch(term);
                      }}
                      className="cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 font-medium"
                    >
                      {term}
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeSearch(term);
                      }}
                      className="p-0.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-400 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sort + Layout Toggle Controls */}
        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          {/* Mobile Filter Button */}
          <button
            onClick={onOpenMobileFilter}
            className="lg:hidden flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs font-bold text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-emerald-600" />
            <span>Bộ lọc {hasActiveFilters && "•"}</span>
          </button>

          {/* Sort Dropdown */}
          <div className="w-48 sm:w-56 shrink-0">
            <Select
              value={sortBy}
              onChange={(val) => onSortChange(val as SortOption)}
              options={[
                { value: "featured", label: "Sản phẩm phổ biến nhất" },
                { value: "price-asc", label: "Giá: Thấp đến Cao" },
                { value: "price-desc", label: "Giá: Cao đến Thấp" },
                { value: "rating", label: "Đánh giá cao nhất" },
                { value: "newest", label: "Hàng mới về" },
              ]}
              size="sm"
              searchable={false}
              icon={<ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />}
            />
          </div>

          {/* View Mode Toggle (Grid / List) */}
          <div className="hidden sm:flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700">
            <button
              onClick={() => onViewModeChange("grid")}
              aria-label="Chế độ lưới"
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white dark:bg-zinc-700 text-emerald-600 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onViewModeChange("list")}
              aria-label="Chế độ danh sách"
              className={`p-2 rounded-xl transition-all cursor-pointer ${
                viewMode === "list"
                  ? "bg-white dark:bg-zinc-700 text-emerald-600 shadow-xs"
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filters Pill Bar */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-zinc-400 font-medium">Đang lọc theo:</span>

          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
              Từ khóa: &quot;{searchQuery}&quot;
              <button onClick={() => onSearchChange("")} className="hover:opacity-75 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {activeCategory && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
              Danh mục: {activeCategory.name}
              <button onClick={onClearCategory} className="hover:opacity-75 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {selectedPriceRange !== "all" && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
              {PRICE_RANGES.find((r) => r.id === selectedPriceRange)?.label}
              <button onClick={onClearPriceRange} className="hover:opacity-75 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {minRating > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/50">
              Từ {minRating} sao trở lên
              <button onClick={onClearMinRating} className="hover:opacity-75 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {onlyInStock && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
              Chỉ còn hàng
              <button onClick={onClearInStock} className="hover:opacity-75 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {onlyCombos && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50">
              Combo làm vườn
              <button onClick={onClearCombos} className="hover:opacity-75 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          {onlyWishlist && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/50">
              Chỉ Wishlist
              <button onClick={onClearWishlist} className="hover:opacity-75 cursor-pointer">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}

          <button
            onClick={onResetAll}
            className="text-zinc-500 hover:text-rose-600 dark:hover:text-rose-400 font-semibold underline ml-1 cursor-pointer"
          >
            Xóa tất cả
          </button>
        </div>
      )}
    </div>
  );
};
