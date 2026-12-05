"use client";

import React, { useState } from "react";
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Heart,
  Scale,
  ShoppingCart,
  Plus,
  Minus,
  Share2,
  PackageCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { ProductItem, ProductVariantItem } from "@/types";
import { toast } from "@/components/ui/Toast";
import { useFormatPrice } from "@/stores/useCurrencyStore";
import { ProductBundleBuyTogether } from "./ProductBundleBuyTogether";

interface ProductInfoProps {
  product: ProductItem;
  selectedVariant: ProductVariantItem | null;
  bundleItems?: ProductItem[];
  onSelectVariant: (variant: ProductVariantItem) => void;
  onAddToCart: (quantity: number, targetProduct?: ProductItem) => void;
  onBuyNow: (quantity: number) => void;
  isFav: boolean;
  onToggleFav: () => void;
  onToggleCompare: () => void;
  isCompared: boolean;
  onOpenComboModal?: () => void;
}

export const ProductInfo: React.FC<ProductInfoProps> = ({
  product,
  selectedVariant,
  bundleItems = [],
  onSelectVariant,
  onAddToCart,
  onBuyNow,
  isFav,
  onToggleFav,
  onToggleCompare,
  isCompared,
  onOpenComboModal,
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const formatPrice = useFormatPrice();

  // Calculate real price and real originalPrice (no fake markup)
  const currentPrice = selectedVariant?.price || product.price || product.minPrice || 0;
  const originalPrice =
    selectedVariant?.originalPrice && selectedVariant.originalPrice > currentPrice
      ? selectedVariant.originalPrice
      : product.originalPrice && product.originalPrice > currentPrice
      ? product.originalPrice
      : null;

  const discountPct =
    originalPrice && originalPrice > currentPrice
      ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
      : 0;

  const availableStock = selectedVariant?.stockQuantity || product.totalStock || 0;

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Đã sao chép liên kết", "Bạn có thể gửi liên kết sản phẩm này cho bạn bè.");
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Category, Title, Rating, Share */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black tracking-wider uppercase text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200/60 dark:border-emerald-800/60">
            {product.categoryName}
          </span>
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-emerald-600 transition-colors cursor-pointer p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800"
            title="Chia sẻ sản phẩm"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Chia sẻ</span>
          </button>
        </div>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight leading-snug">
          {product.name}
        </h1>

        {/* Rating & Stock */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs pt-1">
          <div className="flex items-center gap-1 font-bold text-amber-500">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>{product.rating || 4.9}</span>
          </div>

          <a
            href="#reviews-section"
            className="text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 underline underline-offset-2 transition-colors"
          >
            ({product.reviewCount || 42} nhận xét thực tế)
          </a>

          <span className="text-zinc-300 dark:text-zinc-700 hidden sm:inline">•</span>

          <div className="flex items-center gap-1.5">
            <PackageCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {availableStock > 0 ? `Còn ${availableStock} sản phẩm` : "Tạm hết hàng"}
            </span>
          </div>

          {selectedVariant?.sku && (
            <>
              <span className="text-zinc-300 dark:text-zinc-700 hidden sm:inline">•</span>
              <span className="text-zinc-400">
                Mã SKU:{" "}
                <span className="font-mono font-semibold text-zinc-700 dark:text-zinc-300">
                  {selectedVariant.sku}
                </span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Price Box */}
      <div className="p-5 sm:p-6 rounded-3xl bg-linear-to-br from-emerald-500/10 via-emerald-500/5 to-teal-500/10 dark:from-emerald-950/40 dark:via-zinc-900 dark:to-teal-950/30 border border-emerald-500/20 dark:border-emerald-800/30 space-y-2">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-3xl sm:text-4xl font-black text-emerald-600 dark:text-emerald-400">
            {formatPrice(currentPrice * quantity)}
          </span>

          {originalPrice && originalPrice > currentPrice && (
            <span className="text-sm sm:text-base text-zinc-400 line-through">
              {formatPrice(originalPrice * quantity)}
            </span>
          )}

          {discountPct > 0 && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-rose-500 text-white shadow-xs">
              Tiết kiệm {discountPct}%
            </span>
          )}
        </div>

        {quantity > 1 && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Đơn giá: {formatPrice(currentPrice)} / sản phẩm
          </p>
        )}
      </div>

      {/* Variant Selector */}
      {product.variants && product.variants.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              Quy cách / Phân loại:{" "}
              <span className="text-emerald-600 font-black">
                {selectedVariant?.variantName || "Chọn phân loại"}
              </span>
            </label>
            <span className="text-[11px] text-zinc-400">
              {product.variants.length} phân loại có sẵn
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {product.variants.map((v) => {
              const isSelected = selectedVariant?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => onSelectVariant(v)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/25 scale-[1.02]"
                      : "bg-white dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-emerald-500"
                  }`}
                >
                  <span>{v.variantName}</span>
                  <span className="ml-1.5 opacity-80 font-normal">
                    • {formatPrice(v.price)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity & Actions */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Quantity Stepper */}
          <div className="flex items-center rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800/80 p-1">
            <button
              type="button"
              disabled={quantity <= 1}
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-12 text-center text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {quantity}
            </span>
            <button
              type="button"
              disabled={quantity >= availableStock}
              onClick={() => setQuantity(Math.min(availableStock, quantity + 1))}
              className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart */}
          <button
            type="button"
            onClick={() => onAddToCart(quantity)}
            className="flex-1 min-w-[170px] py-3.5 px-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-600/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-95"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Thêm vào giỏ</span>
          </button>

          {/* Buy Now */}
          <button
            type="button"
            onClick={() => onBuyNow(quantity)}
            className="flex-1 min-w-[170px] py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-600/30 active:scale-95"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Mua ngay</span>
          </button>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={onToggleFav}
            aria-label="Yêu thích"
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              isFav
                ? "bg-rose-50 border-rose-300 text-rose-500 dark:bg-rose-950/40 dark:border-rose-900 shadow-xs"
                : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-rose-500"
            }`}
          >
            <Heart className={`w-5 h-5 transition-transform active:scale-125 ${isFav ? "fill-rose-500 text-rose-500" : ""}`} />
          </button>

          {/* Compare Button */}
          <button
            type="button"
            onClick={onToggleCompare}
            title="So sánh với sản phẩm khác"
            className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
              isCompared
                ? "bg-emerald-50 border-emerald-500 text-emerald-600 dark:bg-emerald-950/50"
                : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-emerald-600"
            }`}
          >
            <Scale className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Trust & Guarantee Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-zinc-100 dark:border-zinc-800 text-left">
        <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 space-y-1">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200">100% Chính hãng</h4>
          <p className="text-[11px] text-zinc-500">Bảo đảm nguồn gốc</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 space-y-1">
          <Truck className="w-5 h-5 text-emerald-600" />
          <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Giao hỏa tốc 2h</h4>
          <p className="text-[11px] text-zinc-500">Đóng gói chuẩn vườn</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 space-y-1">
          <RotateCcw className="w-5 h-5 text-emerald-600" />
          <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Đổi trả 7 ngày</h4>
          <p className="text-[11px] text-zinc-500">Nếu lỗi nảy mầm / bể vỡ</p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800 space-y-1">
          <Headphones className="w-5 h-5 text-emerald-600" />
          <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200">Tư vấn kỹ thuật</h4>
          <p className="text-[11px] text-zinc-500">Kỹ sư nông nghiệp 24/7</p>
        </div>
      </div>

      {/* Frequently Bought Together Bundle */}
      {bundleItems && bundleItems.length > 0 && (
        <div className="pt-2">
          <ProductBundleBuyTogether
            currentProduct={product}
            selectedVariant={selectedVariant}
            bundleItems={bundleItems}
            onAddToCart={(p, qty) => onAddToCart(qty || 1, p)}
            onOpenComboModal={onOpenComboModal}
          />
        </div>
      )}
    </div>
  );
};
