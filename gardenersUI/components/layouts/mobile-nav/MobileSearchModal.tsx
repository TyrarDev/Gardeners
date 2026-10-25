"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Search,
  X,
  Clock,
  TrendingUp,
  Sparkles,
  Menu,
  ChevronRight,
  ArrowRight,
  Layers,
  Trash2,
} from "lucide-react";
import { useCategoryStore } from "@/stores/useCategoryStore";

interface MobileSearchModalProps {
  onClose: () => void;
  onOpenMenu: () => void;
}

const TRENDING_SEARCHES = [
  "Monstera lá xẻ",
  "Phân trùn quế hữu cơ",
  "Hạt giống hoa hồng leo",
  "Kéo cắt cành Nhật Bản",
  "Chậu gốm Bát Tràng",
  "Hệ thống tưới nhỏ giọt",
  "Sen đá kim cương",
  "Đất sạch Tribat",
];

const DEFAULT_RECENT = [
  "Cây kim tiền",
  "Phân bón NPK 20-20-15",
  "Hạt giống cà chua bi",
];

export default function MobileSearchModal({
  onClose,
  onOpenMenu,
}: MobileSearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const { categories } = useCategoryStore();

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>(DEFAULT_RECENT);

  const handleSearchSubmit = (keyword: string) => {
    const trimmed = keyword.trim();
    if (!trimmed) return;

    // Add to recent searches
    setRecentSearches((prev) => {
      const filtered = prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase());
      return [trimmed, ...filtered].slice(0, 6);
    });

    onClose();
    router.push(`/category/all?search=${encodeURIComponent(trimmed)}`);
  };

  const handleRemoveRecent = (itemToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches((prev) => prev.filter((item) => item !== itemToRemove));
  };

  const handleClearAllRecent = () => {
    setRecentSearches([]);
  };

  // Matching categories when user types
  const matchingCategories = searchQuery.trim()
    ? categories.filter((cat) =>
        cat.name.toLowerCase().includes(searchQuery.toLowerCase().trim())
      )
    : [];

  return (
    <div className="space-y-5">
      {/* Search Header Bar with Input and Navigation */}
      <div className="flex items-center gap-2 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        {/* Switch to Menu button */}
        <button
          type="button"
          onClick={onOpenMenu}
          className="p-2 rounded-xl text-zinc-500 hover:text-emerald-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
          title="Chuyển sang menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearchSubmit(searchQuery);
          }}
          className="flex-1 relative flex items-center"
        >
          <Search className="absolute left-3.5 w-4 h-4 text-emerald-600 dark:text-emerald-400 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm cây cảnh, hạt giống, phân bón..."
            className="w-full pl-9.5 pr-8 py-2.5 rounded-2xl text-xs sm:text-sm bg-zinc-100 dark:bg-zinc-800 border-none text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 p-1 rounded-full text-zinc-400 hover:text-zinc-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
          aria-label="Đóng tìm kiếm"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Real-time Category Search Suggestions (when typing) */}
      {searchQuery.trim() !== "" ? (
        <div className="space-y-4">
          {/* Quick Submit Action Button */}
          <button
            type="button"
            onClick={() => handleSearchSubmit(searchQuery)}
            className="w-full p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-semibold text-xs sm:text-sm flex items-center justify-between hover:bg-emerald-100/70 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              <span>
                Tìm tất cả sản phẩm cho &ldquo;{searchQuery}&rdquo;
              </span>
            </div>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Matching categories */}
          {matchingCategories.length > 0 && (
            <div>
              <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                Danh mục gợi ý phù hợp ({matchingCategories.length})
              </p>
              <div className="space-y-1">
                {matchingCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push(`/category/${cat.id}`);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-4 h-4 text-emerald-600" />
                      <span>{cat.name}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Default Search Discovery (when query is empty) */
        <div className="space-y-5">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Tìm kiếm gần đây</span>
                </div>
                <button
                  type="button"
                  onClick={handleClearAllRecent}
                  className="text-[11px] text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  Xóa tất cả
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {recentSearches.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSearchSubmit(item)}
                    className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-300 border border-zinc-200/60 dark:border-zinc-700/60 transition-colors cursor-pointer"
                  >
                    <span>{item}</span>
                    <span
                      onClick={(e) => handleRemoveRecent(item, e)}
                      className="text-zinc-400 group-hover:text-zinc-600 hover:text-rose-500 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Trending Searches */}
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Tìm kiếm phổ biến</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {TRENDING_SEARCHES.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSearchSubmit(item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-300 border border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/30 transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Category Chips Fast Filter */}
          {categories.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2.5">
                <Layers className="w-3.5 h-3.5 text-teal-600" />
                <span>Khám phá theo danh mục</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {categories.slice(0, 6).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push(`/category/${cat.id}`);
                    }}
                    className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800 text-left text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span className="truncate">{cat.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
