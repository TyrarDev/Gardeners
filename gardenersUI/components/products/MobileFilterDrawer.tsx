"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, SlidersHorizontal } from "lucide-react";
import { CategoryItem } from "@/types";
import { ProductFilters } from "./ProductFilters";

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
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

export const MobileFilterDrawer: React.FC<MobileFilterDrawerProps> = ({
  isOpen,
  onClose,
  ...filterProps
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex lg:hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Drawer Panel */}
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: 0 }}
          exit={{ x: "-100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-4/5 max-w-sm bg-white dark:bg-zinc-900 h-full overflow-y-auto shadow-2xl p-6 z-10 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2 font-bold text-sm text-zinc-900 dark:text-zinc-100">
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                <span>Bộ lọc sản phẩm</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ProductFilters {...filterProps} />
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-6">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md shadow-emerald-600/20"
            >
              Áp dụng bộ lọc
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
