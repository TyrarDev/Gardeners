"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Scale, Star, Plus, Search, Check, Sparkles } from "lucide-react";
import { ProductItem } from "@/types";
import { useFormatPrice } from "@/stores/useCurrencyStore";

interface ProductCompareModalProps {
  isOpen: boolean;
  comparedProducts: ProductItem[];
  allProducts?: ProductItem[];
  onClose: () => void;
  onAddToCart: (product: ProductItem) => void;
  onAddProductToCompare?: (product: ProductItem) => void;
  onRemoveProduct?: (product: ProductItem) => void;
}

export const ProductCompareModal: React.FC<ProductCompareModalProps> = ({
  isOpen,
  comparedProducts,
  allProducts = [],
  onClose,
  onAddToCart,
  onAddProductToCompare,
  onRemoveProduct,
}) => {
  const formatPrice = useFormatPrice();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");

  if (!isOpen) return null;

  // Filter products for the picker that are NOT already in comparedProducts
  const availableToPick = allProducts.filter(
    (p) =>
      !comparedProducts.some((c) => c.id === p.id) &&
      p.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white dark:bg-zinc-900 rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-zinc-200 dark:border-zinc-800"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50">
                  Bảng So Sánh Chi Tiết Sản Phẩm ({comparedProducts.length}/4)
                </h3>
                <p className="text-xs text-zinc-500">
                  Đối chiếu khách quan thông số, giá bán và đặc điểm canh tác song song
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {comparedProducts.length < 4 && allProducts.length > 0 && onAddProductToCompare && (
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(!isPickerOpen)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-600/30 hover:bg-emerald-100 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isPickerOpen ? "Đóng danh sách" : "Thêm sản phẩm so sánh"}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                aria-label="Đóng bảng so sánh"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Inline Product Picker Panel */}
          {isPickerOpen && onAddProductToCompare && (
            <div className="p-4 sm:p-5 bg-slate-50 dark:bg-zinc-800/80 border-b border-zinc-200 dark:border-zinc-700 animate-in slide-in-from-top-3 duration-200 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Tìm tên sản phẩm để thêm vào so sánh..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
                <span className="text-[11px] text-zinc-500">
                  Chọn thêm tối đa {4 - comparedProducts.length} sản phẩm
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-48 overflow-y-auto pr-1">
                {availableToPick.slice(0, 8).map((prod) => (
                  <div
                    key={prod.id}
                    className="p-2.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between gap-2 shadow-xs hover:border-emerald-500 transition-all text-left"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-zinc-100 shrink-0">
                        <Image
                          src={prod.imageUrl || "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=120"}
                          alt={prod.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h5 className="text-[11px] font-bold text-zinc-800 dark:text-zinc-200 truncate">
                          {prod.name}
                        </h5>
                        <span className="text-[10px] text-emerald-600 font-bold block">
                          {formatPrice(prod.price || prod.minPrice || 0)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onAddProductToCompare(prod);
                        if (comparedProducts.length + 1 >= 4) {
                          setIsPickerOpen(false);
                        }
                      }}
                      className="p-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shrink-0"
                      title="Thêm vào bảng so sánh"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comparison Table */}
          <div className="p-4 sm:p-6 overflow-auto">
            {comparedProducts.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
                  <Scale className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold">Chưa có sản phẩm nào trong danh sách so sánh</h4>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  Hãy bấm &quot;Thêm sản phẩm so sánh&quot; ở trên hoặc bấm biểu tượng cái cân tại các thẻ sản phẩm.
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="p-3 w-36 text-xs font-bold text-zinc-400 uppercase tracking-wider border-b border-zinc-100 dark:border-zinc-800">
                      Thông số
                    </th>
                    {comparedProducts.map((p) => (
                      <th
                        key={p.id}
                        className="p-3 min-w-[200px] border-b border-zinc-100 dark:border-zinc-800 relative align-top"
                      >
                        {onRemoveProduct && (
                          <button
                            type="button"
                            onClick={() => onRemoveProduct(p)}
                            className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-rose-50 text-zinc-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Xóa khỏi bảng so sánh"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <div className="space-y-2 text-center pt-2">
                          <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-slate-100 dark:bg-zinc-800 mx-auto border border-zinc-200 dark:border-zinc-700">
                            <Image
                              src={p.imageUrl || "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=400"}
                              alt={p.name}
                              fill
                              className="object-cover"
                              sizes="100px"
                            />
                          </div>
                          <h4 className="text-xs font-bold text-center line-clamp-2 text-zinc-900 dark:text-zinc-100">
                            {p.name}
                          </h4>
                        </div>
                      </th>
                    ))}

                    {/* Empty placeholder column if < 4 products */}
                    {comparedProducts.length < 4 && onAddProductToCompare && (
                      <th className="p-3 min-w-[180px] border-b border-zinc-100 dark:border-zinc-800 align-top">
                        <button
                          type="button"
                          onClick={() => setIsPickerOpen(true)}
                          className="w-full h-36 rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 flex flex-col items-center justify-center gap-2 text-zinc-400 hover:text-emerald-600 transition-all cursor-pointer p-4 mt-2"
                        >
                          <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                            <Plus className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold">Thêm sản phẩm</span>
                          <span className="text-[10px] text-zinc-400 text-center">
                            So sánh song song
                          </span>
                        </button>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="text-xs divide-y divide-zinc-100 dark:divide-zinc-800">
                  <tr>
                    <td className="p-3 font-bold text-zinc-500">Giá bán</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="p-3 font-black text-emerald-600 text-sm">
                        {formatPrice(p.price || p.minPrice || 0)}
                      </td>
                    ))}
                    {comparedProducts.length < 4 && onAddProductToCompare && <td className="p-3" />}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-zinc-500">Danh mục</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="p-3 text-zinc-700 dark:text-zinc-300 font-medium">
                        {p.categoryName}
                      </td>
                    ))}
                    {comparedProducts.length < 4 && onAddProductToCompare && <td className="p-3" />}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-zinc-500">Đánh giá</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="p-3">
                        <span className="flex items-center gap-1 font-bold text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {p.rating || 4.8} ({p.reviewCount || 24} reviews)
                        </span>
                      </td>
                    ))}
                    {comparedProducts.length < 4 && onAddProductToCompare && <td className="p-3" />}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-zinc-500">Quy cách biến thể</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="p-3">
                        {p.variants && p.variants.length > 0 ? (
                          <div className="space-y-1">
                            {p.variants.map((v) => (
                              <div key={v.id} className="text-[11px] text-zinc-600 dark:text-zinc-400">
                                • {v.variantName}: {formatPrice(v.price)}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-zinc-400">Quy cách tiêu chuẩn</span>
                        )}
                      </td>
                    ))}
                    {comparedProducts.length < 4 && onAddProductToCompare && <td className="p-3" />}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-zinc-500">Tồn kho</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="p-3 text-emerald-600 font-semibold">
                        Còn {p.totalStock || 50} sản phẩm
                      </td>
                    ))}
                    {comparedProducts.length < 4 && onAddProductToCompare && <td className="p-3" />}
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-zinc-500">Thao tác</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="p-3">
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart(p);
                            onClose();
                          }}
                          className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors cursor-pointer shadow-xs active:scale-95"
                        >
                          Mua ngay
                        </button>
                      </td>
                    ))}
                    {comparedProducts.length < 4 && onAddProductToCompare && <td className="p-3" />}
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
