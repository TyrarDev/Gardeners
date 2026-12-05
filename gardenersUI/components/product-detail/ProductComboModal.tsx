"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Layers, ShoppingCart, Check, Tag } from "lucide-react";
import { ProductItem } from "@/types";
import Checkbox from "@/components/ui/Checkbox";
import { toast } from "@/components/ui/Toast";
import { useFormatPrice } from "@/stores/useCurrencyStore";

interface ProductComboModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProduct: ProductItem;
  allProducts: ProductItem[];
  onAddToCart: (product: ProductItem, quantity?: number) => void;
}

interface ComboPackage {
  id: string;
  name: string;
  badge: string;
  discountPct: number;
  description: string;
  items: ProductItem[];
}

export const ProductComboModal: React.FC<ProductComboModalProps> = ({
  isOpen,
  onClose,
  currentProduct,
  allProducts = [],
  onAddToCart,
}) => {
  const formatPrice = useFormatPrice();
  const [selectedComboId, setSelectedComboId] = useState<string>("combo-recommended");

  // Build 3 realistic combos from allProducts
  const combos: ComboPackage[] = React.useMemo(() => {
    const pool = allProducts.filter((p) => p.id !== currentProduct.id);

    const seeds = pool.filter(
      (p) =>
        p.categoryName?.toLowerCase().includes("hạt") ||
        p.name.toLowerCase().includes("hạt") ||
        p.name.toLowerCase().includes("giống")
    );
    const soils = pool.filter(
      (p) =>
        p.categoryName?.toLowerCase().includes("đất") ||
        p.name.toLowerCase().includes("đất") ||
        p.name.toLowerCase().includes("phân") ||
        p.name.toLowerCase().includes("dinh dưỡng")
    );
    const others = pool.filter((p) => !seeds.includes(p) && !soils.includes(p));

    const itemSeed = seeds[0] || pool[0] || currentProduct;
    const itemSoil = soils[0] || pool[1] || currentProduct;
    const itemTool = others[0] || pool[2] || currentProduct;

    return [
      {
        id: "combo-starter",
        name: "Combo Khởi Đầu Nhanh",
        badge: "Tiết kiệm 5%",
        discountPct: 5,
        description: "Bộ đôi phối ghép cơ bản nhất để bắt đầu gieo trồng ngay tại nhà.",
        items: [currentProduct, itemSeed].filter((v, i, a) => a.findIndex((t) => t.id === v.id) === i),
      },
      {
        id: "combo-recommended",
        name: "Combo Nhà Vườn Xanh",
        badge: "Khuyên Dùng • Bán Chạy",
        discountPct: 10,
        description: "Bổ sung đất hữu cơ và hạt giống chuẩn F1 giúp rễ bám sâu, tỷ lệ sống trên 95%.",
        items: [currentProduct, itemSeed, itemSoil].filter((v, i, a) => a.findIndex((t) => t.id === v.id) === i),
      },
      {
        id: "combo-full",
        name: "Combo Canh Tác Toàn Diện",
        badge: "Giảm 15% Toàn Bộ",
        discountPct: 15,
        description: "Trọn gói đất sạch, hạt giống, dinh dưỡng bón rễ và dụng cụ tưới chăm sóc chuyên nghiệp.",
        items: [currentProduct, itemSeed, itemSoil, itemTool].filter((v, i, a) => a.findIndex((t) => t.id === v.id) === i),
      },
    ];
  }, [currentProduct, allProducts]);

  if (!isOpen) return null;

  const activeCombo = combos.find((c) => c.id === selectedComboId) || combos[1];

  const subTotal = activeCombo.items.reduce(
    (acc, item) => acc + (item.price || item.minPrice || 0),
    0
  );
  const discountedTotal = Math.round(subTotal * (1 - activeCombo.discountPct / 100));
  const savedAmount = subTotal - discountedTotal;

  const handleAddComboToCart = () => {
    activeCombo.items.forEach((item) => {
      onAddToCart(item, 1);
    });
    toast.success(
      "Đã thêm combo vào giỏ hàng!",
      `Đã thêm toàn bộ ${activeCombo.items.length} món trong "${activeCombo.name}" với ưu đãi -${activeCombo.discountPct}%.`
    );
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white dark:bg-zinc-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl border border-zinc-200 dark:border-zinc-800 max-h-[90vh] overflow-y-auto no-scrollbar text-left"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/20">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-zinc-100 tracking-tight">
                Các Gói Combo Ưu Đãi Canh Tác
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Các gói giải pháp được phối sẵn chuẩn kỹ thuật giúp cây đạt năng suất tối đa
              </p>
            </div>
          </div>

          {/* Combo Tabs Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
            {combos.map((c) => {
              const isSelected = selectedComboId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedComboId(c.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative ${
                    isSelected
                      ? "border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20"
                      : "border-zinc-200 dark:border-zinc-700 hover:border-emerald-400 bg-slate-50/50 dark:bg-zinc-800/40"
                  }`}
                >
                  <div className="inline-block px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold mb-1.5">
                    {c.badge}
                  </div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                    {c.name}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">
                    Gồm {c.items.length} sản phẩm
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Combo Detail Card */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm text-zinc-900 dark:text-zinc-100">
                  Chi tiết {activeCombo.name}
                </h4>
                <p className="text-xs text-zinc-500 mt-0.5">{activeCombo.description}</p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-xs shrink-0">
                <Tag className="w-3.5 h-3.5" />
                Giảm {activeCombo.discountPct}%
              </span>
            </div>

            {/* Items list */}
            <div className="space-y-2.5">
              {activeCombo.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-700"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-[11px] font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-zinc-200 dark:border-zinc-700">
                      <Image
                        src={
                          item.imageUrl ||
                          "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=200"
                        }
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {item.categoryName || "Sản phẩm nông nghiệp"}
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 shrink-0 ml-3">
                    {formatPrice(item.price || item.minPrice || 0)}
                  </span>
                </div>
              ))}
            </div>

            {/* Price calculation and CTA */}
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm line-through text-zinc-400">
                    {formatPrice(subTotal)}
                  </span>
                  <span className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400">
                    {formatPrice(discountedTotal)}
                  </span>
                </div>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  Tiết kiệm được {formatPrice(savedAmount)} khi mua theo combo này
                </span>
              </div>

              <button
                type="button"
                onClick={handleAddComboToCart}
                className="py-3 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-600/20 active:scale-95 transition-all"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Thêm Combo Vào Giỏ Hàng</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
