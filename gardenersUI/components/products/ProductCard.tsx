"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Star, Heart, Scale, Eye, ShoppingCart, PackageCheck } from "lucide-react";
import { ProductItem } from "@/types";
import { encodeProductId } from "@/lib/productToken";
import { useFormatPrice } from "@/stores/useCurrencyStore";

interface ProductCardProps {
  product: ProductItem;
  viewMode?: "grid" | "list";
  isFavorite: boolean;
  isCompared: boolean;
  onToggleFavorite: (product: ProductItem) => void;
  onToggleCompare: (product: ProductItem) => void;
  onOpenQuickView: (product: ProductItem) => void;
  onAddToCart: (product: ProductItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  viewMode = "grid",
  isFavorite,
  isCompared,
  onToggleFavorite,
  onToggleCompare,
  onOpenQuickView,
  onAddToCart,
}) => {
  const router = useRouter();
  const formatPrice = useFormatPrice();

  const handleCardClick = () => {
    router.push(`/products/${encodeProductId(product.id)}`);
  };

  const displayPrice = product.price || product.minPrice || 0;
  const originalPrice =
    product.originalPrice && product.originalPrice > displayPrice
      ? product.originalPrice
      : null;
  const discountPct =
    originalPrice && originalPrice > displayPrice
      ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100)
      : 0;
  const imageSrc =
    product.imageUrl ||
    "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=600";

  // ==========================================
  // 1. LIST VIEW MODE
  // ==========================================
  if (viewMode === "list") {
    return (
      <div
        onClick={handleCardClick}
        className="group bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-center hover:shadow-xl hover:border-emerald-500/40 transition-all duration-300 cursor-pointer"
      >
        {/* Thumbnail Image */}
        <div className="relative w-full sm:w-48 h-48 rounded-2xl overflow-hidden bg-slate-100 dark:bg-zinc-800 shrink-0">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, 200px"
          />
          {discountPct > 0 && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white shadow-xs">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Info Column */}
        <div className="flex-1 space-y-2 text-left w-full">
          <div className="flex items-center gap-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">
            <span>{product.categoryName}</span>
            {product.isCombo && (
              <span className="px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-[10px]">
                Combo
              </span>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {product.name}
          </h3>

          <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Rating & Stock */}
          <div className="flex items-center gap-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1 font-bold text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {product.rating || 4.8}
            </span>
            <span>({product.reviewCount || 24} đánh giá)</span>
            <span>•</span>
            <span className="text-emerald-600 font-medium">
              Còn {product.totalStock || 50} sản phẩm
            </span>
          </div>

          {/* Variants Pills */}
          {product.variants && product.variants.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {product.variants.map((v) => (
                <span
                  key={v.id}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                >
                  {v.variantName}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Price & Action Buttons */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800 shrink-0">
          <div className="text-left sm:text-right">
            <div className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400">
              {formatPrice(displayPrice)}
            </div>
            {originalPrice && originalPrice > displayPrice && (
              <div className="text-xs text-zinc-400 line-through">
                {formatPrice(originalPrice)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(product);
              }}
              title={isCompared ? "Bỏ so sánh" : "Thêm vào so sánh"}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isCompared
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                  : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 hover:border-emerald-500"
              }`}
            >
              <Scale className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(product);
              }}
              title="Yêu thích"
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                isFavorite
                  ? "bg-rose-50 text-rose-500 border-rose-200 shadow-xs"
                  : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 hover:border-rose-400"
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? "fill-rose-500" : ""}`} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddToCart(product);
              }}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Thêm giỏ</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. GRID VIEW MODE
  // ==========================================
  return (
    <div
      onClick={handleCardClick}
      className="group relative bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-5 flex flex-col justify-between hover:shadow-2xl hover:border-emerald-500/50 hover:-translate-y-1 transition-all duration-300 cursor-pointer text-left"
    >
      {/* Top Media Area */}
      <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-zinc-800 mb-4">
        <Image
          src={imageSrc}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-108 transition-transform duration-700"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />

        {/* Discount Badge */}
        {discountPct > 0 && (
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black bg-rose-500 text-white shadow-md">
            -{discountPct}%
          </div>
        )}

        {/* Floating Quick Action Buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
          {/* Wishlist Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(product);
            }}
            aria-label="Thêm vào yêu thích"
            className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all cursor-pointer ${
              isFavorite
                ? "bg-white text-rose-500 border-rose-200 shadow-md scale-110"
                : "bg-white/80 dark:bg-zinc-800/80 border-white/60 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-rose-500 hover:scale-105"
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-rose-500" : ""}`} />
          </button>

          {/* Compare Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(product);
            }}
            title={isCompared ? "Bỏ so sánh" : "So sánh sản phẩm"}
            className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all cursor-pointer ${
              isCompared
                ? "bg-emerald-600 text-white border-emerald-600 shadow-md scale-110"
                : "bg-white/80 dark:bg-zinc-800/80 border-white/60 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 hover:scale-105"
            }`}
          >
            <Scale className="w-4 h-4" />
          </button>

          {/* Quick View Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenQuickView(product);
            }}
            title="Xem nhanh"
            className="w-9 h-9 rounded-full bg-white/80 dark:bg-zinc-800/80 backdrop-blur-md border border-white/60 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 hover:scale-105 flex items-center justify-center transition-all cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Stock Badge */}
        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-zinc-900/80 backdrop-blur-md text-white text-[10px] font-semibold flex items-center gap-1">
          <PackageCheck className="w-3 h-3 text-emerald-400" />
          <span>Còn {product.totalStock || 50}</span>
        </div>
      </div>

      {/* Body Info */}
      <div className="space-y-2 flex-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            {product.categoryName}
          </span>
          <span className="flex items-center gap-1 text-amber-500 font-bold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {product.rating || 4.8}
          </span>
        </div>

        <h3 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
          {product.name}
        </h3>

        <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
      </div>

      {/* Card Footer: Price & CTA */}
      <div className="pt-4 mt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <div>
          <div className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400">
            {formatPrice(displayPrice)}
          </div>
          {originalPrice && originalPrice > displayPrice && (
            <div className="text-[11px] text-zinc-400 line-through">
              {formatPrice(originalPrice)}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
          className="w-10 h-10 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-all shadow-md shadow-emerald-600/20 active:scale-95 cursor-pointer z-10"
          title="Thêm vào giỏ hàng"
        >
          <ShoppingCart className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
