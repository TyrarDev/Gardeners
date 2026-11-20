"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  History,
  TrendingUp,
  ArrowRight,
  Trash2,
  Sparkles,
} from "lucide-react";
import { useSearchModalStore } from "@/stores/useSearchModalStore";
import { useSearchHistoryStore } from "@/stores/useSearchHistoryStore";

const POPULAR_SEARCHES = [
  "Cà chua bi cherry",
  "Phân bón hữu cơ trùn quế",
  "Chậu nhựa tự dưỡng",
  "Kéo tỉa cành SK5 Nhật",
  "Đất sạch Tribat hữu cơ",
  "Bình xịt áp suất 2L",
];

export default function HeaderSearchModal() {
  const router = useRouter();
  const { isOpen, closeSearch } = useSearchModalStore();
  const { searches, addSearch, removeSearch, clearSearches } = useSearchHistoryStore();

  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setQuery("");
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeSearch();
      }
      // Ctrl + K hoặc Cmd + K để mở tìm kiếm nhanh
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) closeSearch();
        else useSearchModalStore.getState().openSearch();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeSearch]);

  const handleExecuteSearch = (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    addSearch(trimmed);
    closeSearch();
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleExecuteSearch(query);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
            onClick={closeSearch}
            aria-hidden="true"
          />

          {/* Search Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -15 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl shadow-2xl z-10 overflow-hidden flex flex-col"
          >
            {/* Input Header */}
            <form onSubmit={handleFormSubmit} className="relative flex items-center px-4 py-4 sm:px-6 border-b border-zinc-100 dark:border-zinc-800">
              <Search className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mr-3" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm cây cảnh, hạt giống, phân bón, dụng cụ làm vườn..."
                className="w-full bg-transparent text-sm sm:text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors mr-2 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
              >
                Tìm
              </button>
            </form>

            {/* Results / Suggestions / Recent Searches */}
            <div className="max-h-[60vh] overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* 1. TÌM KIẾM GẦN ĐÂY */}
              {searches.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" />
                      Tìm kiếm gần đây
                    </span>
                    <button
                      type="button"
                      onClick={clearSearches}
                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-500 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Xóa tất cả
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {searches.map((item, idx) => (
                      <div
                        key={idx}
                        className="group flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 border border-zinc-200/60 dark:border-zinc-700/60 hover:border-emerald-400 transition-all cursor-pointer"
                      >
                        <span
                          onClick={() => handleExecuteSearch(item)}
                          className="hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1.5"
                        >
                          <History className="w-3 h-3 text-zinc-400" />
                          <span>{item}</span>
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSearch(item);
                          }}
                          className="p-0.5 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-400 hover:text-rose-600 transition-colors"
                          title="Xóa từ khóa này"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. GỢI Ý TÌM KIẾM NỔI BẬT */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 px-1">
                  <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                  Từ khóa xu hướng
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {POPULAR_SEARCHES.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleExecuteSearch(item)}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800 hover:border-emerald-300 dark:hover:border-emerald-800 text-left transition-all cursor-pointer group"
                    >
                      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                        {item}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 flex items-center justify-between text-[11px] text-zinc-400">
              <span>Mẹo: Nhấn <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[10px]">Enter</kbd> để tìm kiếm hoặc <kbd className="px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-mono text-[10px]">ESC</kbd> để đóng</span>
              <span className="hidden sm:inline">Phím tắt: Ctrl + K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

