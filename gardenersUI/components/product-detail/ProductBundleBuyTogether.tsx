"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Check, ShoppingCart, Layers } from "lucide-react";
import { ProductItem, ProductVariantItem } from "@/types";
import { toast } from "@/components/ui/Toast";
import Checkbox from "@/components/ui/Checkbox";
import { encodeProductId } from "@/lib/productToken";
import { useFormatPrice } from "@/stores/useCurrencyStore";

interface ProductBundleBuyTogetherProps {
  currentProduct: ProductItem;
  selectedVariant: ProductVariantItem | null;
  bundleItems: ProductItem[];
  onAddToCart: (product: ProductItem, quantity?: number) => void;
  onOpenComboModal?: () => void;
}

export const ProductBundleBuyTogether: React.FC<ProductBundleBuyTogetherProps> = ({
  currentProduct,
  selectedVariant,
  bundleItems = [],
  onAddToCart,
  onOpenComboModal,
}) => {
  const formatPrice = useFormatPrice();
  // Track selection state: include current product (id: 'current') and bundle items by their id
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "current",
    ...(bundleItems || []).map((b) => b.id),
  ]);

  if (!bundleItems || bundleItems.length === 0) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 1) {
          toast.info("Vui lòng chọn ít nhất 1 sản phẩm", "Combo cần tối thiểu 1 sản phẩm để thêm giỏ.");
          return prev;
        }
        return prev.filter((i) => i !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const currentPrice = selectedVariant?.price || currentProduct.price || currentProduct.minPrice || 0;

  // Calculate total price based on selected items
  const totalPrice =
    (selectedIds.includes("current") ? currentPrice : 0) +
    bundleItems.reduce((acc, item) => {
      if (selectedIds.includes(item.id)) {
        return acc + (item.price || item.minPrice || 0);
      }
      return acc;
    }, 0);

  const handleAddBundleToCart = () => {
    let addedCount = 0;
    if (selectedIds.includes("current")) {
      onAddToCart(currentProduct, 1);
      addedCount++;
    }
    bundleItems.forEach((item) => {
      if (selectedIds.includes(item.id)) {
        onAddToCart(item, 1);
        addedCount++;
      }
    });

    toast.success(
      "Đã thêm combo vào giỏ hàng!",
      `Đã thêm ${addedCount} sản phẩm canh tác kết hợp thành công.`
    );
  };

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-linear-to-br from-emerald-500/10 via-emerald-500/5 to-teal-500/10 dark:from-emerald-950/40 dark:via-zinc-900/60 dark:to-teal-950/30 border border-emerald-500/20 dark:border-emerald-800/30 space-y-4 text-left shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Gợi ý mua cùng (Combo tối ưu)
            </h4>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Thường được các nhà vườn đặt mua chung để cây đạt năng suất tối đa
            </p>
          </div>
        </div>

        {onOpenComboModal && (
          <button
            type="button"
            onClick={onOpenComboModal}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all self-start sm:self-auto"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Xem Các Gói Combo</span>
          </button>
        )}
      </div>

      {/* Visual Bundle Chain: Item + Item + Item */}
      <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto no-scrollbar py-1">
        {/* 1. Current Product */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => toggleSelect("current")}
            className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-slate-100 dark:bg-zinc-800 ${
              selectedIds.includes("current")
                ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-xs"
                : "border-zinc-200 dark:border-zinc-700 opacity-50"
            }`}
            title={currentProduct.name}
          >
            <Image
              src={currentProduct.imageUrl || "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=200"}
              alt={currentProduct.name}
              fill
              className="object-cover"
              sizes="80px"
            />
            {selectedIds.includes("current") && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">
                <Check className="w-3 h-3" />
              </span>
            )}
            <span className="absolute bottom-1 left-1 right-1 text-[9px] font-bold py-0.5 px-1 bg-black/60 text-white rounded text-center truncate backdrop-blur-xs">
              Đang xem
            </span>
          </button>

          <div className="text-zinc-400 font-black text-sm">
            <Plus className="w-4 h-4" />
          </div>
        </div>

        {/* 2. Bundle Items */}
        {bundleItems.map((item, idx) => {
          const isSelected = selectedIds.includes(item.id);
          const isLast = idx === bundleItems.length - 1;
          return (
            <React.Fragment key={item.id}>
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleSelect(item.id)}
                  className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer bg-slate-100 dark:bg-zinc-800 ${
                    isSelected
                      ? "border-emerald-600 ring-2 ring-emerald-500/20 shadow-xs"
                      : "border-zinc-200 dark:border-zinc-700 opacity-50"
                  }`}
                  title={item.name}
                >
                  <Image
                    src={item.imageUrl || "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=200"}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                  {isSelected && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                  <span className="absolute bottom-1 left-1 right-1 text-[9px] font-bold py-0.5 px-1 bg-black/60 text-white rounded text-center truncate backdrop-blur-xs">
                    {formatPrice(item.price || item.minPrice || 0)}
                  </span>
                </button>

                {!isLast && (
                  <div className="text-zinc-400 font-black text-sm">
                    <Plus className="w-4 h-4" />
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Item Checkbox list for clarity */}
      <div className="space-y-2 pt-1 border-t border-emerald-500/10 dark:border-zinc-800 text-xs">
        {/* Current Product line */}
        <div className="flex items-center justify-between gap-2">
          <Checkbox
            size="sm"
            checked={selectedIds.includes("current")}
            onChange={() => toggleSelect("current")}
            label={
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                {currentProduct.name} {selectedVariant ? `(${selectedVariant.variantName})` : ""}
              </span>
            }
            containerClassName="cursor-pointer select-none flex-1 min-w-0"
          />
          <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
            {formatPrice(currentPrice)}
          </span>
        </div>

        {/* Bundle items lines */}
        {bundleItems.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-2">
            <Checkbox
              size="sm"
              checked={selectedIds.includes(item.id)}
              onChange={() => toggleSelect(item.id)}
              label={
                <span className="text-zinc-700 dark:text-zinc-300 font-medium">
                  {item.name}
                </span>
              }
              containerClassName="cursor-pointer select-none flex-1 min-w-0"
            />

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {formatPrice(item.price || item.minPrice || 0)}
              </span>
              <Link
                href={`/products/${encodeProductId(item.id)}`}
                className="text-[11px] text-zinc-400 hover:text-emerald-600 transition-colors"
                title="Xem chi tiết"
              >
                Chi tiết →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Total & Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-emerald-500/10 dark:border-zinc-800">
        <div>
          <span className="text-[11px] text-zinc-500 block">
            Tổng ({selectedIds.length} sản phẩm đã chọn):
          </span>
          <span className="text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-400">
            {formatPrice(totalPrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddBundleToCart}
          className="py-2.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          <span>Thêm cả {selectedIds.length} món vào giỏ</span>
        </button>
      </div>
    </div>
  );
};
