"use client";

import React from "react";
import { Search, X } from "lucide-react";

export interface FilterTabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export interface FilterToolbarProps<T extends string = string> {
  tabs: FilterTabOption<T>[];
  activeTab: T;
  onTabChange: (tabId: T) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  rightSlot?: React.ReactNode;
}

export default function FilterToolbar<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Tìm kiếm...",
  rightSlot,
}: FilterToolbarProps<T>) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-3.5 sm:p-4 shadow-2xs space-y-3.5">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Horizontal Scrollable Filter Tabs */}
        <div
          role="tablist"
          aria-label="Bộ lọc danh mục"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/25"
                    : "bg-slate-100/80 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-300"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-zinc-200/80 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search Input & Optional Right Slot */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative flex-1 md:w-72 lg:w-80">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-8 py-2 rounded-2xl bg-slate-50 dark:bg-zinc-800/70 border border-zinc-200/80 dark:border-zinc-700/80 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="p-1 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {rightSlot}
        </div>
      </div>
    </div>
  );
}

