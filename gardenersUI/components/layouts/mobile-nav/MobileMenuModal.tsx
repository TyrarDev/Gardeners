"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  X,
  Search,
  Sparkles,
  Store,
  TicketPercent,
  BookOpen,
  ShoppingBag,
  Package,
  Heart,
  User,
  LogOut,
  LogIn,
  ChevronRight,
  ChevronDown,
  PhoneCall,
  Loader2,
  ShieldCheck,
  Settings,
} from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCategoryStore } from "@/stores/useCategoryStore";
import { useSettingsModalStore } from "@/stores/useSettingsModalStore";

interface MobileMenuModalProps {
  onClose: () => void;
  onOpenSearch: () => void;
}

export default function MobileMenuModal({
  onClose,
  onOpenSearch,
}: MobileMenuModalProps) {
  const { user, isAuthenticated, setLogoutModalOpen } = useAuthStore();
  const { categories, loading } = useCategoryStore();
  const [expandedCatId, setExpandedCatId] = useState<string | null>(null);

  const toggleCategory = (id: string) => {
    setExpandedCatId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-5">
      {/* Top Header of the Sheet */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Menu & Danh mục
            </h3>
            <p className="text-[11px] text-zinc-400">Hệ sinh thái Gardeners</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Settings button */}
          <button
            type="button"
            onClick={() => {
              onClose();
              useSettingsModalStore.getState().openSettings();
            }}
            className="p-2 rounded-xl text-zinc-500 hover:text-emerald-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Cài đặt & Giao diện"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Quick switch to search button */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="p-2 rounded-xl text-zinc-500 hover:text-emerald-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Chuyển sang tìm kiếm"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* User Info Snapshot Banner */}
      <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/60 flex items-center justify-between">
        {isAuthenticated && user ? (
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0 ring-2 ring-emerald-400/30 overflow-hidden">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                user.fullName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                {user.fullName}
              </h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                {user.email || user.phoneNumber}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-500 flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Tài khoản khách
              </h4>
              <p className="text-[11px] text-zinc-400">
                Đăng nhập để nhận ưu đãi và đồng bộ giỏ hàng
              </p>
            </div>
          </div>
        )}

        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => {
              onClose();
              setLogoutModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        ) : (
          <Link
            href="/auth"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors shadow-xs flex items-center gap-1.5 shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Đăng nhập</span>
          </Link>
        )}
      </div>

      {/* Main Feature Shortcuts Grid */}
      <div>
        <h4 className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2.5">
          Khám phá hệ thống
        </h4>
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            href="/products"
            onClick={onClose}
            className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800 transition-all flex flex-col gap-1.5 group"
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-emerald-600 transition-colors">
              Cửa hàng vật tư
            </span>
            <span className="text-[10px] text-zinc-400">
              Hạt giống, phân bón, cây cảnh
            </span>
          </Link>

          <Link
            href="/orders"
            onClick={onClose}
            className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 hover:bg-teal-50 dark:hover:bg-teal-950/40 border border-zinc-200/60 dark:border-zinc-800 transition-all flex flex-col gap-1.5 group"
          >
            <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-300 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-teal-600 transition-colors">
              Đơn mua của tôi
            </span>
            <span className="text-[10px] text-zinc-400">
              Theo dõi giao hàng & lịch sử
            </span>
          </Link>

          <Link
            href="/vouchers"
            onClick={onClose}
            className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800 transition-all flex flex-col gap-1.5 group"
          >
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
              <TicketPercent className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-emerald-600 transition-colors">
              Kho Voucher & Ưu đãi
            </span>
            <span className="text-[10px] text-zinc-400">
              Mã giảm giá & Freeship đơn
            </span>
          </Link>

          <Link
            href="/guides"
            onClick={onClose}
            className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-zinc-200/60 dark:border-zinc-800 transition-all flex flex-col gap-1.5 group"
          >
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-600 transition-colors">
              Cẩm nang gieo trồng
            </span>
            <span className="text-[10px] text-zinc-400">
              Kỹ thuật ươm hạt & trị sâu bệnh
            </span>
          </Link>
        </div>
      </div>

      {/* Header Categories Accordion */}
      <div>
        <h4 className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2.5">
          Danh mục sản phẩm ({categories.length})
        </h4>

        {loading && categories.length === 0 ? (
          <div className="p-4 flex items-center justify-center gap-2 text-xs text-zinc-400">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Đang tải danh mục...</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {categories.map((cat) => {
              const isExpanded = expandedCatId === cat.id;
              const hasSub = cat.subCategories && cat.subCategories.length > 0;

              return (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-zinc-200/60 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900"
                >
                  <div className="flex items-center justify-between p-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <Link
                      href={`/category/${cat.id}`}
                      onClick={onClose}
                      className="flex-1 text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      {cat.name}
                    </Link>

                    {hasSub && (
                      <button
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 cursor-pointer"
                        aria-label="Mở rộng danh mục con"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isExpanded ? "rotate-180 text-emerald-600" : ""
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {/* Subcategories dropdown list */}
                  {hasSub && isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-3 pb-3 pt-1 border-t border-zinc-100 dark:border-zinc-800/60 bg-zinc-50/60 dark:bg-zinc-800/30 space-y-1"
                    >
                      {cat.subCategories?.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/category/${sub.id}`}
                          onClick={onClose}
                          className="flex items-center justify-between py-1.5 px-2.5 rounded-xl text-xs text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                        >
                          <span>{sub.name}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Hotline Support & Trust Banner */}
      <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2.5 text-emerald-900 dark:text-emerald-200 font-medium">
          <PhoneCall className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Hotline tư vấn kỹ thuật: 1900 8888</span>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
          24/7
        </span>
      </div>
    </div>
  );
}
