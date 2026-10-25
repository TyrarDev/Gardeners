"use client";

import React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Scale } from "lucide-react";
import { ProductItem } from "@/types";

interface ProductCompareBarProps {
  comparedProducts: ProductItem[];
  onRemoveProduct: (product: ProductItem) => void;
  onClearAll: () => void;
  onOpenCompareModal: () => void;
  isElevated?: boolean;
}

export const ProductCompareBar: React.FC<ProductCompareBarProps> = ({
  comparedProducts,
  onRemoveProduct,
  onClearAll,
  onOpenCompareModal,
  isElevated = false,
}) => {
  const [isCollapsed, setIsCollapsed] = React.useState<boolean>(false);

  if (comparedProducts.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{
          y: 0,
          opacity: 1,
          bottom: isElevated ? "5.5rem" : "1.5rem",
        }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="fixed left-1/2 -translate-x-1/2 z-35 w-[95%] max-w-xl bg-zinc-900/95 text-white backdrop-blur-2xl rounded-full p-2 sm:px-4 shadow-2xl border border-zinc-700/80 flex items-center justify-between gap-2.5 transition-all"
      >
        {/* Left: Icon & Count */}
        <div className="flex items-center gap-2.5 min-w-0 pl-1">
          <button
            type="button"
            onClick={onOpenCompareModal}
            className="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shrink-0 cursor-pointer shadow-md shadow-emerald-600/30 transition-transform active:scale-95"
            title="Mở bảng so sánh chi tiết"
          >
            <Scale className="w-4 h-4" />
          </button>

          <div className="min-w-0 text-left">
            <h4 className="text-xs font-bold truncate">
              So sánh ({comparedProducts.length}/4)
            </h4>
            <span className="text-[10px] text-zinc-400 hidden md:inline truncate">
              Đối chiếu thông số
            </span>
          </div>
        </div>

        {/* Center: Thumbnails (hidden if collapsed or screen very small) */}
        {!isCollapsed && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {comparedProducts.map((p) => (
              <div
                key={p.id}
                className="relative w-8 h-8 rounded-full overflow-hidden bg-zinc-800 border border-zinc-700 shrink-0 group"
              >
                <Image
                  src={
                    p.imageUrl ||
                    "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=600"
                  }
                  alt={p.name}
                  fill
                  className="object-cover"
                  sizes="32px"
                />
                <button
                  type="button"
                  onClick={() => onRemoveProduct(p)}
                  className="absolute inset-0 bg-black/60 text-white flex items-center justify-center text-[11px] font-black opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title="Xóa khỏi so sánh"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 shrink-0 pr-1">
          <button
            type="button"
            onClick={onClearAll}
            className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-zinc-400 hover:text-rose-400 cursor-pointer transition-colors"
          >
            Xóa
          </button>

          <button
            type="button"
            onClick={onOpenCompareModal}
            className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-emerald-600/30 whitespace-nowrap active:scale-95"
          >
            Xem so sánh
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
