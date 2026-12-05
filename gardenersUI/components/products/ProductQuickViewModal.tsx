"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Star,
  PackageCheck,
  ShoppingCart,
  ShieldCheck,
  Truck,
  RotateCcw,
  Plus,
  Minus,
  ArrowRight,
} from "lucide-react";
import { ProductItem, ProductVariantItem } from "@/types";
import { encodeProductId } from "@/lib/productToken";
import { useFormatPrice } from "@/stores/useCurrencyStore";

interface ProductQuickViewModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem, variant?: ProductVariantItem | null, quantity?: number) => void;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const formatPrice = useFormatPrice();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantItem | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants?.[0] || null);
      setQuantity(1);
      setActiveImageIndex(0);
      setIsZoomed(false);
    }
  }, [product]);

  if (!product) return null;

  const handleMouseMoveZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const unitPrice = selectedVariant?.price || product.price || product.minPrice || 0;
  const totalPrice = unitPrice * quantity;
  const availableStock = selectedVariant?.stockQuantity || product.totalStock || 100;
  const imageSrc = product.imageUrl || "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=600";
  const thumbnails = [imageSrc, imageSrc, imageSrc];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white dark:bg-zinc-900 rounded-3xl max-w-4xl w-full p-6 sm:p-8 relative shadow-2xl border border-zinc-200 dark:border-zinc-800 my-8"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Left: Product Image Gallery with Zoom */}
            <div className="space-y-4">
              <div
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleMouseMoveZoom}
                className="relative aspect-square w-full rounded-3xl overflow-hidden bg-slate-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800 cursor-crosshair"
              >
                <Image
                  src={thumbnails[activeImageIndex] || imageSrc}
                  alt={product.name}
                  fill
                  style={
                    isZoomed
                      ? {
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                          transform: "scale(2)",
                        }
                      : undefined
                  }
                  className="object-cover transition-transform duration-200"
                />
                <div className="absolute bottom-3 right-3 px-2 py-1 rounded-md bg-black/60 text-white text-[10px] backdrop-blur-md pointer-events-none">
                  Rê chuột để phóng to
                </div>
              </div>

              {/* Thumbnail Selector */}
              <div className="flex gap-2">
                {thumbnails.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                      activeImageIndex === idx
                        ? "border-emerald-600 scale-105 shadow-xs"
                        : "border-zinc-200 dark:border-zinc-700 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt="Thumb" fill className="object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Product Details & Actions */}
            <div className="space-y-5 text-left">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {product.categoryName}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-1">
                  {product.name}
                </h2>
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <span className="flex items-center gap-1 text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {product.rating || 4.9}
                  </span>
                  <span className="text-zinc-400">
                    ({product.reviewCount || 36} đánh giá)
                  </span>
                  <span className="text-zinc-400">•</span>
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <PackageCheck className="w-3.5 h-3.5" />
                    Còn {availableStock} trong kho
                  </span>
                </div>
              </div>

              {/* Price Banner */}
              <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40">
                <div className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400">
                  {formatPrice(totalPrice)}
                </div>
                {selectedVariant?.sku && (
                  <div className="text-[11px] text-zinc-500 mt-0.5">
                    Mã SKU: <span className="font-mono font-semibold">{selectedVariant.sku}</span>
                  </div>
                )}
              </div>

              {/* Variant Selector */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Chọn quy cách đóng gói:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                      const isSelected = selectedVariant?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          onClick={() => setSelectedVariant(v)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isSelected
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                              : "bg-slate-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-emerald-500"
                          }`}
                        >
                          <span>{v.variantName}</span>
                          <span className="ml-1.5 opacity-80 font-normal">
                            ({formatPrice(v.price)})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity Stepper & Add to Cart */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-2xl bg-slate-50 dark:bg-zinc-800 p-1">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-700 disabled:opacity-30 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-12 text-center text-xs font-black text-zinc-900 dark:text-zinc-100">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                      disabled={quantity >= availableStock}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-700 disabled:opacity-30 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(product, selectedVariant, quantity);
                      onClose();
                    }}
                    className="flex-1 py-3 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Thêm vào giỏ hàng • {formatPrice(totalPrice)}</span>
                  </button>
                </div>

                <div className="pt-1 text-center">
                  <Link
                    href={`/products/${encodeProductId(product.id)}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 transition-colors"
                  >
                    <span>Xem trang chi tiết đầy đủ (Đánh giá, Hướng dẫn canh tác)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Trust & Guarantee Badges */}
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 grid grid-cols-3 gap-2 text-center text-[10px] text-zinc-500">
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 flex flex-col items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>100% Chính hãng</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 flex flex-col items-center gap-1">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  <span>Giao hỏa tốc 2h</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 flex flex-col items-center gap-1">
                  <RotateCcw className="w-4 h-4 text-emerald-600" />
                  <span>Đổi trả 7 ngày</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
