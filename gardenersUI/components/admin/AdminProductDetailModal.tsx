"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Edit2,
  Package,
  Layers,
  BookOpen,
  Tag,
  DollarSign,
  Boxes,
  Star,
  CheckCircle2,
  Calendar,
  Sparkles,
} from "lucide-react";
import { ProductItem } from "@/types/product";

interface AdminProductDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (product: ProductItem) => void;
  product: ProductItem | null;
}

export default function AdminProductDetailModal({
  isOpen,
  onClose,
  onEdit,
  product,
}: AdminProductDetailModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Lấy danh sách ảnh (ưu tiên mảng images, fallback về imageUrl)
  const allImages = React.useMemo(() => {
    if (!product) return [];
    if (product.images && product.images.length > 0) {
      return product.images;
    }
    return product.imageUrl ? [product.imageUrl] : [];
  }, [product]);

  useEffect(() => {
    setSelectedImageIndex(0);
  }, [product, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !product) return null;

  const currentDisplayImage =
    allImages[selectedImageIndex] ||
    product.imageUrl ||
    "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ type: "spring", damping: 25, stiffness: 350 }}
          className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-5 sm:p-7 z-10 select-none text-zinc-900 dark:text-zinc-100 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {product.name}
                  </h3>
                  {product.tag && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {product.tag}
                    </span>
                  )}
                  {product.isCombo && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      Combo Tiết Kiệm
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1.5">
                  <span>Danh mục: <strong className="text-zinc-700 dark:text-zinc-300">{product.categoryName || "Vật tư nông nghiệp"}</strong></span>
                  <span>•</span>
                  <span>Mã ID: <span className="font-mono text-[11px]">{product.id.substring(0, 13)}...</span></span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="space-y-6 pt-5 text-xs">
            {/* 1. Khu vực hình ảnh & Thông số nổi bật */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Cột trái: Gallery ảnh */}
              <div className="space-y-2.5">
                <div className="relative aspect-4/3 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 shadow-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentDisplayImage}
                    alt={product.name}
                    className="w-full h-full object-cover transition-all duration-200"
                  />
                  {allImages.length > 1 && (
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-[10px] text-white font-semibold">
                      {selectedImageIndex + 1} / {allImages.length}
                    </span>
                  )}
                </div>

                {/* Thumbnails row */}
                {allImages.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {allImages.map((img, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                          selectedImageIndex === idx
                            ? "border-emerald-500 ring-2 ring-emerald-500/20 scale-105"
                            : "border-zinc-200 dark:border-zinc-700 opacity-70 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img}
                          alt={`Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Cột phải: Thông số giá, tồn kho, đánh giá */}
              <div className="space-y-3">
                {/* Giá bán */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Giá bán niêm yết
                  </span>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                      {product.minPrice && product.maxPrice && product.minPrice !== product.maxPrice
                        ? `${product.minPrice.toLocaleString("vi-VN")}₫ - ${product.maxPrice.toLocaleString("vi-VN")}₫`
                        : `${(product.price || 0).toLocaleString("vi-VN")}₫`}
                    </span>
                    {product.originalPrice && product.originalPrice > product.price && (
                      <span className="text-xs text-zinc-400 line-through">
                        {product.originalPrice.toLocaleString("vi-VN")}₫
                      </span>
                    )}
                  </div>
                </div>

                {/* Grid 2 thông số: Tồn kho & Biến thể */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60">
                    <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-bold text-[11px]">
                      <Boxes className="w-3.5 h-3.5 text-amber-500" />
                      <span>Tổng tồn kho</span>
                    </div>
                    <p className="text-lg font-black text-zinc-900 dark:text-zinc-100 mt-1">
                      {product.totalStock ?? 100} <span className="text-xs font-semibold text-zinc-500">cái</span>
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60">
                    <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400 font-bold text-[11px]">
                      <Layers className="w-3.5 h-3.5 text-blue-500" />
                      <span>Quy cách biến thể</span>
                    </div>
                    <p className="text-lg font-black text-zinc-900 dark:text-zinc-100 mt-1">
                      {product.variants?.length || 0} <span className="text-xs font-semibold text-zinc-500">loại</span>
                    </p>
                  </div>
                </div>

                {/* Đánh giá & Phản hồi */}
                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400">
                      <Star className="w-4 h-4 fill-current" />
                    </div>
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">
                        {product.rating ? product.rating.toFixed(1) : "5.0"} / 5.0
                      </span>
                      <span className="text-[11px] text-zinc-500 ml-1.5">
                        ({product.reviewCount || 0} đánh giá từ khách mua)
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Đang kinh doanh
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Danh sách biến thể quy cách */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-zinc-800 dark:text-zinc-200 text-xs flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Danh sách phân loại & Biến thể ({product.variants.length})</span>
                  </h4>
                </div>

                <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 font-bold uppercase tracking-wider text-[10px] border-b border-zinc-100 dark:border-zinc-800">
                      <tr>
                        <th className="py-2 px-3.5">Tên quy cách</th>
                        <th className="py-2 px-3.5">Mã SKU</th>
                        <th className="py-2 px-3.5">Giá bán</th>
                        <th className="py-2 px-3.5">Giá gốc</th>
                        <th className="py-2 px-3.5 text-right">Tồn kho</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                      {product.variants.map((v, i) => (
                        <tr key={v.id || i} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                          <td className="py-2.5 px-3.5 font-bold text-zinc-800 dark:text-zinc-200">
                            {v.variantName}
                          </td>
                          <td className="py-2.5 px-3.5 font-mono text-[11px] text-zinc-500">
                            {v.sku || "—"}
                          </td>
                          <td className="py-2.5 px-3.5 font-bold text-emerald-600 dark:text-emerald-400">
                            {v.price.toLocaleString("vi-VN")}₫
                          </td>
                          <td className="py-2.5 px-3.5 text-zinc-400 line-through text-[11px]">
                            {v.originalPrice ? `${v.originalPrice.toLocaleString("vi-VN")}₫` : "—"}
                          </td>
                          <td className="py-2.5 px-3.5 text-right font-semibold text-zinc-700 dark:text-zinc-300">
                            {v.stockQuantity} cái
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. Mô tả sản phẩm */}
            {product.description && (
              <div className="space-y-1.5">
                <h4 className="font-bold text-zinc-800 dark:text-zinc-200 text-xs flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Mô tả chi tiết sản phẩm</span>
                </h4>
                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 whitespace-pre-line leading-relaxed">
                  {product.description}
                </div>
              </div>
            )}

            {/* 4. Hướng dẫn gieo trồng / sử dụng */}
            {product.usageInstruction && (
              <div className="space-y-1.5">
                <h4 className="font-bold text-zinc-800 dark:text-zinc-200 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Hướng dẫn gieo trồng & sử dụng</span>
                </h4>
                <div className="p-3.5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 text-amber-900 dark:text-amber-200 whitespace-pre-line leading-relaxed">
                  {product.usageInstruction}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-5 mt-5 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-xs"
            >
              Đóng
            </button>
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(product);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer flex items-center gap-1.5 text-xs"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Chỉnh sửa sản phẩm</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

