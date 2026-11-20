"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Plus,
  Trash2,
  Edit2,
  Save,
  Layers,
  Package,
  Check,
  AlertCircle,
} from "lucide-react";
import { ProductItem, ProductVariantItem } from "@/types/product";

interface AdminVariantModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductItem | null;
  onSaveVariants: (productId: string, variants: ProductVariantItem[]) => void;
}

export default function AdminVariantModal({
  isOpen,
  onClose,
  product,
  onSaveVariants,
}: AdminVariantModalProps) {
  const [variants, setVariants] = useState<ProductVariantItem[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // Form input state cho biến thể mới hoặc đang sửa
  const [variantName, setVariantName] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState(50000);
  const [originalPrice, setOriginalPrice] = useState(65000);
  const [stockQuantity, setStockQuantity] = useState(100);

  useEffect(() => {
    if (product && product.variants) {
      setVariants([...product.variants]);
    } else {
      setVariants([]);
    }
    resetForm();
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

  const resetForm = () => {
    setEditingIndex(null);
    setVariantName("");
    setSku("");
    setPrice(50000);
    setOriginalPrice(65000);
    setStockQuantity(100);
  };

  const handleEditClick = (index: number) => {
    const item = variants[index];
    setEditingIndex(index);
    setVariantName(item.variantName);
    setSku(item.sku || "");
    setPrice(item.price);
    setOriginalPrice(item.originalPrice || item.price * 1.2);
    setStockQuantity(item.stockQuantity);
  };

  const handleDeleteVariant = (index: number) => {
    const updated = variants.filter((_, i) => i !== index);
    setVariants(updated);
    if (editingIndex === index) resetForm();
  };

  const handleAddOrUpdateVariant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!variantName.trim()) return;

    if (editingIndex !== null) {
      // Cập nhật biến thể đang sửa
      const updated = [...variants];
      updated[editingIndex] = {
        ...updated[editingIndex],
        variantName: variantName.trim(),
        sku: sku.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        price,
        originalPrice,
        stockQuantity,
      };
      setVariants(updated);
      resetForm();
    } else {
      // Thêm biến thể mới
      const newVar: ProductVariantItem = {
        id: `var-${Date.now()}`,
        productId: product?.id || "",
        variantName: variantName.trim(),
        sku: sku.trim() || `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
        price,
        originalPrice,
        stockQuantity,
      };
      setVariants([...variants, newVar]);
      resetForm();
    }
  };

  const handleSaveAll = () => {
    if (product) {
      onSaveVariants(product.id, variants);
    }
    onClose();
  };

  if (!product) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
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
            className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 sm:p-7 z-10 select-none text-zinc-900 dark:text-zinc-100 max-h-[92vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Quản lý biến thể sản phẩm (Product Variants)
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Sản phẩm: <strong className="text-emerald-600 dark:text-emerald-400">{product.name}</strong> ({variants.length} biến thể)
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

            {/* DANH SÁCH BIẾN THỂ HIỆN TẠI */}
            <div className="pt-4 space-y-4">
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-200 dark:border-zinc-800">
                    <tr>
                      <th className="py-2.5 px-3">Tên biến thể</th>
                      <th className="py-2.5 px-3">Mã SKU</th>
                      <th className="py-2.5 px-3">Giá bán</th>
                      <th className="py-2.5 px-3">Giá niêm yết</th>
                      <th className="py-2.5 px-3">Kho</th>
                      <th className="py-2.5 px-3 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {variants.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-zinc-400">
                          Chưa có biến thể nào. Vui lòng thêm biến thể bên dưới.
                        </td>
                      </tr>
                    ) : (
                      variants.map((v, idx) => (
                        <tr
                          key={v.id || idx}
                          className={`hover:bg-zinc-50/60 dark:hover:bg-zinc-800/40 transition-colors ${
                            editingIndex === idx ? "bg-blue-50/50 dark:bg-blue-950/30" : ""
                          }`}
                        >
                          <td className="py-2.5 px-3 font-semibold text-zinc-900 dark:text-zinc-100">
                            {v.variantName}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-zinc-500">
                            {v.sku || "-"}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-emerald-600 dark:text-emerald-400">
                            {v.price.toLocaleString("vi-VN")}₫
                          </td>
                          <td className="py-2.5 px-3 text-zinc-400 line-through">
                            {v.originalPrice ? `${v.originalPrice.toLocaleString("vi-VN")}₫` : "-"}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                              {v.stockQuantity}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right space-x-1">
                            <button
                              type="button"
                              onClick={() => handleEditClick(idx)}
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition-colors"
                              title="Sửa biến thể"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVariant(idx)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
                              title="Xóa biến thể"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* FORM THÊM / SỬA BIẾN THỂ TRỰC TIẾP */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                    {editingIndex !== null ? (
                      <>
                        <Edit2 className="w-3.5 h-3.5 text-blue-500" />
                        <span>Sửa biến thể #{editingIndex + 1}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Thêm biến thể mới</span>
                      </>
                    )}
                  </h4>

                  {editingIndex !== null && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-[11px] text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 underline cursor-pointer"
                    >
                      Hủy chế độ sửa
                    </button>
                  )}
                </div>

                <form onSubmit={handleAddOrUpdateVariant} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                      Tên biến thể / Quy cách
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="VD: Gói 20 hạt, Chai 100ml..."
                      value={variantName}
                      onChange={(e) => setVariantName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                      Mã SKU
                    </label>
                    <input
                      type="text"
                      placeholder="HG-DT-20H"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 font-mono text-xs focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                      Giá bán (VNĐ)
                    </label>
                    <input
                      type="number"
                      min="1000"
                      step="1000"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold text-emerald-600 focus:outline-hidden"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-zinc-600 dark:text-zinc-300">
                      Tồn kho
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min="0"
                        value={stockQuantity}
                        onChange={(e) => setStockQuantity(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs font-semibold focus:outline-hidden"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer shrink-0"
                      >
                        {editingIndex !== null ? "Lưu" : "Thêm"}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <span className="text-xs text-zinc-400">
                  Tổng {variants.length} biến thể sẽ được lưu cho sản phẩm này.
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl font-semibold text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Đóng
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAll}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-700/30 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu danh sách biến thể</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

