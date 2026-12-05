"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingCart, Zap, Scale, X } from "lucide-react";
import { ProductItem, ProductVariantItem } from "@/types";
import { useFormatPrice } from "@/stores/useCurrencyStore";

interface ProductStickyBarProps {
  product: ProductItem;
  selectedVariant: ProductVariantItem | null;
  comparedProducts?: ProductItem[];
  onRemoveComparedProduct?: (p: ProductItem) => void;
  onClearCompared?: () => void;
  onOpenCompareModal?: () => void;
  isVisible?: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export const ProductStickyBar: React.FC<ProductStickyBarProps> = ({
  product,
  selectedVariant,
  comparedProducts = [],
  onRemoveComparedProduct,
  onClearCompared,
  onOpenCompareModal,
  isVisible: controlledVisible,
  onAddToCart,
  onBuyNow,
}) => {
  const formatPrice = useFormatPrice();
  const [internalVisible, setInternalVisible] = useState(false);

  useEffect(() => {
    if (controlledVisible !== undefined) return;
    const handleScroll = () => {
      // Show product buy actions when scrolled past 400px
      if (window.scrollY > 400) {
        setInternalVisible(true);
      } else {
        setInternalVisible(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [controlledVisible]);

  const isScrolled = controlledVisible !== undefined ? controlledVisible : internalVisible;
  const hasCompared = comparedProducts.length > 0;
  const isVisible = isScrolled || hasCompared;

  const currentPrice = selectedVariant?.price || product.price || product.minPrice || 0;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.aside
          key="product-unified-sticky-bar"
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 350, damping: 28, mass: 0.8 }}
          aria-label="Thanh điều khiển Dynamic Island hợp nhất"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-2xl bg-zinc-900/95 text-white backdrop-blur-2xl rounded-full p-2 sm:px-4 shadow-2xl border border-zinc-700/80 flex items-center justify-between gap-2.5 transition-all"
        >
        {/* CASE 1: USER IS SCROLLED DOWN -> UNIFIED MODE (Product Info + Compare Pill + Buy Actions) */}
        {isScrolled ? (
          <>
            {/* Left: Product Thumbnail & Title */}
            <div className="flex items-center gap-2.5 min-w-0 pl-1">
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden bg-zinc-800 shrink-0 border border-zinc-700">
                <Image
                  src={
                    product.imageUrl ||
                    "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=120"
                  }
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="40px"
                />
              </div>
              <div className="min-w-0 text-left">
                <h4 className="text-xs sm:text-sm font-bold text-zinc-100 truncate max-w-[120px] sm:max-w-[200px]">
                  {product.name}
                </h4>
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-black text-emerald-400">
                    {formatPrice(currentPrice)}
                  </span>
                  {selectedVariant && (
                    <span className="text-[10px] text-zinc-400 hidden lg:inline truncate max-w-[110px]">
                      • {selectedVariant.variantName}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Middle: Integrated Compare Badge (If products are being compared) */}
            {hasCompared && onOpenCompareModal && (
              <button
                type="button"
                onClick={onOpenCompareModal}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-800/90 hover:bg-zinc-700 border border-zinc-700 text-xs font-bold transition-all cursor-pointer active:scale-95 text-emerald-400 shrink-0 shadow-xs"
                title="Mở bảng so sánh chi tiết"
              >
                <div className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">
                  <Scale className="w-2.5 h-2.5" />
                </div>
                <span className="hidden sm:inline">So sánh ({comparedProducts.length})</span>
                <span className="sm:hidden font-bold">{comparedProducts.length}</span>
              </button>
            )}

            {/* Right: Cart & Buy Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 pr-1">
              <button
                type="button"
                onClick={onAddToCart}
                className="px-3 sm:px-3.5 py-2 rounded-full border border-emerald-500/40 text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/80 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-xs"
                title="Thêm vào giỏ hàng"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Thêm giỏ</span>
              </button>

              <button
                type="button"
                onClick={onBuyNow}
                className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-600/30 transition-all active:scale-95 whitespace-nowrap"
                title="Mua ngay"
              >
                <Zap className="w-3.5 h-3.5 fill-white" />
                <span>Mua ngay</span>
              </button>
            </div>
          </>
        ) : (
          /* CASE 2: USER IS NEAR TOP OF PAGE BUT HAS PRODUCTS IN COMPARE -> PURE COMPARE BAR MODE */
          <>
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
                  Đang so sánh ({comparedProducts.length}/4)
                </h4>
                <span className="text-[10px] text-zinc-400 hidden sm:inline truncate">
                  Đối chiếu thông số & giá
                </span>
              </div>
            </div>

            {/* Thumbnails */}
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
                  {onRemoveComparedProduct && (
                    <button
                      type="button"
                      onClick={() => onRemoveComparedProduct(p)}
                      className="absolute inset-0 bg-black/60 text-white flex items-center justify-center text-[10px] font-black opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Xóa khỏi so sánh"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 shrink-0 pr-1">
              {onClearCompared && (
                <button
                  type="button"
                  onClick={onClearCompared}
                  className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-zinc-400 hover:text-rose-400 cursor-pointer transition-colors"
                >
                  Xóa
                </button>
              )}

              {onOpenCompareModal && (
                <button
                  type="button"
                  onClick={onOpenCompareModal}
                  className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer shadow-md shadow-emerald-600/30 whitespace-nowrap active:scale-95"
                >
                  Xem so sánh
                </button>
              )}
            </div>
          </>
        )}
      </motion.aside>
      )}
    </AnimatePresence>
  );
};
