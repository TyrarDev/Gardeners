"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderTree,
  X,
  ChevronRight,
  ArrowDown,
  Layers,
  CheckCircle2,
  FolderOpen,
  CornerDownRight,
} from "lucide-react";
import { CategoryItem } from "@/types/category";

interface AdminCategoryHierarchyModalProps {
  isOpen: boolean;
  onClose: () => void;
  category: CategoryItem | null;
  allCategories: CategoryItem[];
  onSelectCategory?: (cat: CategoryItem) => void;
}

export default function AdminCategoryHierarchyModal({
  isOpen,
  onClose,
  category,
  allCategories,
  onSelectCategory,
}: AdminCategoryHierarchyModalProps) {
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

  if (!isOpen || !category) return null;

  // 1. Tìm danh mục cha (Parent) nếu có
  const parentCategory = category.parentId
    ? allCategories.find((c) => c.id === category.parentId)
    : null;

  // 2. Tìm các danh mục con trực thuộc (Children / Sub-categories)
  const childCategories = allCategories.filter((c) => c.parentId === category.id);

  // 3. Xác định cấp bậc
  const isRoot = !category.parentId || category.parentId === "none";

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 shadow-2xs">
                <FolderTree className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                  Cấu trúc phân cấp danh mục (Tree Structure)
                </h3>
                <p className="text-xs text-zinc-500">
                  Phân cấp danh mục cha (Parent) và các danh mục con (Children) trực thuộc
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 overflow-y-auto space-y-6">
            {/* 1. KHỐI DANH MỤC CHA (PARENT) */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                1. Cấp trên (Danh mục cha / Parent)
              </span>

              {parentCategory ? (
                <div
                  onClick={() => onSelectCategory && onSelectCategory(parentCategory)}
                  className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/40 flex items-center justify-between hover:border-purple-400 transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold text-xs">
                      Cha
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                        {parentCategory.name}
                      </h4>
                      <p className="font-mono text-[11px] text-zinc-400">ID: {parentCategory.id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                      Cấp 1 (Gốc)
                    </span>
                    <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-900/40 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      Danh mục gốc cao nhất (Root Category)
                    </h4>
                    <p className="text-xs text-zinc-500">
                      Danh mục này không có danh mục cha nào đứng trước.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* MŨI TÊN KẾT NỐI PHÂN CẤP */}
            <div className="flex items-center justify-center -my-2 text-zinc-400 dark:text-zinc-600">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold">
                <ArrowDown className="w-3.5 h-3.5" />
                <span>Trực thuộc phân cấp</span>
              </div>
            </div>

            {/* 2. KHỐI DANH MỤC ĐANG XEM (CURRENT) */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block">
                2. Danh mục đang chọn (Current Focus)
              </span>

              <div className="p-4.5 rounded-2xl border-2 border-purple-500 dark:border-purple-400 bg-purple-50/30 dark:bg-purple-950/20 shadow-md shadow-purple-500/5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
                      <FolderOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                        {category.name}
                      </h4>
                      <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                        Mã định danh: {category.id}
                      </p>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-600 text-white shadow-xs">
                    {isRoot ? "Cấp 1 (Chính)" : "Cấp 2 (Phụ)"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-purple-200/50 dark:border-purple-800/40 text-xs text-zinc-600 dark:text-zinc-300">
                  <div>
                    <span className="text-zinc-400 block text-[11px]">Trạng thái hoạt động:</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      ● Đang kích hoạt
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[11px]">Số danh mục con:</span>
                    <span className="font-bold text-purple-600 dark:text-purple-400">
                      {childCategories.length} danh mục
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* MŨI TÊN KẾT NỐI XUỐNG CẤP CON */}
            <div className="flex items-center justify-center -my-2 text-zinc-400 dark:text-zinc-600">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[11px] font-semibold">
                <ArrowDown className="w-3.5 h-3.5" />
                <span>Nhánh danh mục con</span>
              </div>
            </div>

            {/* 3. KHỐI CÁC DANH MỤC CON (CHILDREN) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">
                  3. Danh mục con trực thuộc ({childCategories.length})
                </span>
              </div>

              {childCategories.length > 0 ? (
                <div className="space-y-2">
                  {childCategories.map((child) => (
                    <div
                      key={child.id}
                      onClick={() => onSelectCategory && onSelectCategory(child)}
                      className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-800/60 hover:border-purple-400 dark:hover:border-purple-500 transition-all flex items-center justify-between cursor-pointer group shadow-2xs"
                    >
                      <div className="flex items-center gap-3">
                        <CornerDownRight className="w-4 h-4 text-purple-500 shrink-0" />
                        <div>
                          <h5 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                            {child.name}
                          </h5>
                          <span className="font-mono text-[10px] text-zinc-400">{child.id}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300">
                          Cấp 2
                        </span>
                        <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/30 text-center">
                  <Layers className="w-6 h-6 text-zinc-400 mx-auto mb-1.5 opacity-60" />
                  <p className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                    Chưa có danh mục con trực thuộc
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Tất cả sản phẩm thuộc danh mục này sẽ hiển thị ở nhóm chính.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex justify-end shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors cursor-pointer shadow-sm"
            >
              Đóng cây phân cấp
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

