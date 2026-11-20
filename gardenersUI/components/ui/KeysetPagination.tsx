"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import Select from "./Select";

export interface KeysetPaginationProps {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  onNextPage: () => void;
  onPreviousPage: () => void;
  pageSize: number;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  totalCount?: number;
  isLoading?: boolean;
  itemCount?: number;
  itemName?: string;
  className?: string;
}

export default function KeysetPagination({
  hasNextPage,
  hasPreviousPage,
  onNextPage,
  onPreviousPage,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [3, 5, 10],
  totalCount,
  isLoading = false,
  itemCount,
  itemName = "mục",
  className = "",
}: KeysetPaginationProps) {
  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xs shadow-xs text-xs ${className}`}
    >
      {/* 1. Thông tin bản ghi */}
      <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-start">
        <span className="text-zinc-600 dark:text-zinc-400 font-medium">
          {itemCount !== undefined ? (
            <>
              Hiển thị <strong className="text-zinc-900 dark:text-zinc-100">{itemCount}</strong> {itemName}
              {totalCount !== undefined && totalCount > 0 && (
                <> / Tổng <strong className="text-zinc-900 dark:text-zinc-100">{totalCount}</strong></>
              )}
            </>
          ) : (
            <>Phân trang theo con trỏ thời gian thực</>
          )}
        </span>
      </div>

      {/* 2. Bộ chọn PageSize & Nút điều hướng Trước / Sau */}
      <div className="flex items-center gap-3 shrink-0 flex-nowrap">
        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 shrink-0 flex-nowrap">
            <span className="text-[11px] font-medium whitespace-nowrap shrink-0 select-none">Hiển thị:</span>
            <div className="w-28 shrink-0">
              <Select
                value={pageSize}
                onChange={(val) => onPageSizeChange(Number(val))}
                options={pageSizeOptions.map((opt) => ({
                  value: opt,
                  label: `${opt} / trang`,
                }))}
                disabled={isLoading}
                size="sm"
                dropdownPlacement="top"
                searchable={false}
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={!hasPreviousPage || isLoading}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold transition-all ${
              hasPreviousPage && !isLoading
                ? "bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 cursor-pointer active:scale-95"
                : "bg-zinc-50 dark:bg-zinc-800/40 text-zinc-300 dark:text-zinc-600 cursor-not-allowed border border-transparent"
            }`}
            title="Tải trang trước bằng Cursor"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Trước</span>
          </button>

          <button
            type="button"
            onClick={onNextPage}
            disabled={!hasNextPage || isLoading}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold transition-all ${
              hasNextPage && !isLoading
                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer active:scale-95"
                : "bg-zinc-100 dark:bg-zinc-800/50 text-zinc-400 dark:text-zinc-600 cursor-not-allowed border border-transparent"
            }`}
            title="Tải trang tiếp theo bằng Cursor"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span className="hidden sm:inline">Tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
