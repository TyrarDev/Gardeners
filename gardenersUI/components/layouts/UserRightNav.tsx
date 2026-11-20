"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  ShoppingBag,
  Package,
  Heart,
  Store,
  TicketPercent,
  BookOpen,
  Settings,
  ShieldCheck,
  PhoneCall,
  LogOut,
  X,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Lock,
} from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useAlertModalStore } from "@/stores/useAlertModalStore";
import { useCartStore } from "@/stores/useCartStore";
import { useWishlistStore } from "@/stores/useWishlistStore";
import { useSettingsModalStore } from "@/stores/useSettingsModalStore";

export default function UserRightNav() {
  const pathname = usePathname();
  const router = useRouter();

  const {
    user,
    isAuthenticated,
    isUserNavOpen,
    setUserNavOpen,
    setLogoutModalOpen,
    logout,
  } = useAuthStore();

  const drawerRef = useRef<HTMLDivElement>(null);
  const cartCount = useCartStore((s) => s.getTotalCount());
  const favorites = useWishlistStore((s) => s.favorites);
  const [mounted, setMounted] = React.useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto slide-in when user just logged in or closes on regular route change
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const justLoggedIn =
        params.get("welcome") === "1" ||
        sessionStorage.getItem("just_logged_in") === "1";

      if (justLoggedIn) {
        sessionStorage.removeItem("just_logged_in");
        if (params.get("welcome") === "1") {
          window.history.replaceState({}, "", window.location.pathname);
        }
        const timer = setTimeout(() => {
          setUserNavOpen(true);
        }, 350);
        return () => clearTimeout(timer);
      }
    }
    setUserNavOpen(false);
  }, [pathname, setUserNavOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isUserNavOpen) {
        setUserNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isUserNavOpen, setUserNavOpen]);

  // Prevent background scrolling when open
  useEffect(() => {
    if (isUserNavOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isUserNavOpen]);

  const handleLogout = async () => {
    await logout();
    setUserNavOpen(false);
    router.push("/");
  };

  const isAdmin =
    user?.role?.toLowerCase() === "admin" ||
    user?.role?.toLowerCase() === "quản trị viên";

  return (
    <AnimatePresence mode="wait">
      {isUserNavOpen && (
        <>
          {/* 1. Backdrop Overlay với Framer Motion fade */}
          <motion.div
            key="user-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs z-50 cursor-pointer"
            onClick={() => setUserNavOpen(false)}
            aria-hidden="true"
          />

          {/* 2. Right-Side Navigation Drawer - Mở rộng chiều ngang (360px - 440px) */}
          <motion.aside
            key="user-nav-drawer"
            ref={drawerRef}
            aria-label="Menu tài khoản cá nhân"
            initial={{ x: "100%", boxShadow: "none" }}
            animate={{
              x: 0,
              boxShadow: "-14px 0 50px rgba(0,0,0,0.22)",
            }}
            exit={{
              x: "100%",
              transition: {
                type: "spring",
                damping: 32,
                stiffness: 350,
                mass: 0.7,
              },
            }}
            transition={{
              type: "spring",
              damping: 28,
              stiffness: 290,
              mass: 0.75,
            }}
            className="fixed top-0 right-0 h-full w-[350px] sm:w-[390px] md:w-[430px] max-w-[95vw] z-50 bg-white dark:bg-zinc-900 border-l border-zinc-200/90 dark:border-zinc-800/90 flex flex-col select-none overflow-hidden"
          >
            {/* Top Header with Close Button */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 shrink-0 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md">
              <div className="flex items-center gap-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="tracking-wide uppercase font-extrabold text-[12px]">
                  Tài khoản Gardeners
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setUserNavOpen(false);
                    useSettingsModalStore.getState().openSettings();
                  }}
                  title="Cài đặt ứng dụng & Giao diện"
                  className="p-2 rounded-full text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <Settings className="w-5 h-5" />
                </button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setUserNavOpen(false)}
                  aria-label="Đóng thanh điều hướng"
                  className="p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Scrollable Content Body - Tăng khoảng cách các đề mục */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6 sm:space-y-7">
              {/* User Profile Card với kích thước rộng rãi & thoáng mắt */}
              {isAuthenticated && user ? (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.08, duration: 0.3 }}
                  className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-600 via-teal-600 to-green-700 text-white shadow-md relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 translate-x-4 -translate-y-4 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-center gap-3.5 relative z-10">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md text-white font-extrabold text-lg flex items-center justify-center ring-2 ring-white/50 shadow-inner shrink-0 overflow-hidden"
                    >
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
                    </motion.div>

                    <div className="min-w-0 flex-1">
                      <h4 className="font-extrabold text-base leading-tight text-white truncate">
                        {user.fullName}
                      </h4>
                      <p className="text-xs text-emerald-100 truncate mt-1">
                        {user.email || user.phoneNumber}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-white/20 backdrop-blur-md text-[10px] font-black tracking-wider uppercase text-white shadow-xs">
                          {user.role}
                        </span>
                        {user.isEmailVerified && (
                          <span className="flex items-center gap-1 text-[11px] text-emerald-100 font-medium">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
                            <span>Đã xác thực</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center mb-2.5">
                    <User className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Chưa đăng nhập
                  </h4>
                  <p className="text-xs text-zinc-500 mt-1 mb-4 leading-relaxed">
                    Đăng nhập để xem tiến độ giao hàng, voucher và điểm thưởng
                  </p>
                  <Link
                    href="/auth"
                    onClick={() => setUserNavOpen(false)}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors shadow-xs flex items-center justify-center gap-2"
                  >
                    <span>Đăng nhập ngay</span>
                  </Link>
                </div>
              )}

              {/* Đề mục 1: Quản lý cá nhân & Mua sắm (Tăng khoảng cách & card phân cách) */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.3 }}
              >
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                    Tài khoản & Đơn hàng
                  </p>
                </div>

                <div className="space-y-2">
                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/profile"
                      className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/70 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors leading-tight">
                            Hồ sơ cá nhân
                          </p>
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                            Xem & cập nhật thông tin cá nhân
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/orders"
                      className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/70 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                          <Package className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-teal-700 dark:group-hover:text-teal-300 transition-colors leading-tight">
                            Đơn mua của tôi
                          </p>
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                            Theo dõi trạng thái giao & lịch sử
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/cart"
                      className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/70 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <ShoppingBag className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors leading-tight flex items-center gap-2">
                            <span>Giỏ hàng</span>
                            {mounted && cartCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                {cartCount > 99 ? "99+" : cartCount}
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                            Sản phẩm đang chọn & thanh toán
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/wishlist"
                      className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/70 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-rose-100 dark:bg-rose-900/40 text-rose-500 flex items-center justify-center shrink-0">
                          <Heart className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors leading-tight flex items-center gap-2">
                            <span>Sản phẩm yêu thích</span>
                            {mounted && favorites.length > 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                                {favorites.length > 99 ? "99+" : favorites.length}
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                            Bộ sưu tập lưu để mua sau
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </motion.div>

                  {/* Cài đặt ứng dụng & Giao diện (Mở Popup ở giữa) */}
                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setUserNavOpen(false);
                        useSettingsModalStore.getState().openSettings();
                      }}
                      className="w-full flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/70 transition-all group cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <Settings className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors leading-tight">
                            Cài đặt & Dữ liệu web
                          </p>
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                            Giao diện Darkmode, xóa giỏ hàng & lịch sử
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  </motion.div>
                </div>
              </motion.div>

              {/* Đề mục 2: Tiện ích & Ưu đãi Nông nghiệp (Thay thế các mục hội nhóm không cần thiết) */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.3 }}
              >
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                    Tiện ích & Ưu đãi Gardeners
                  </p>
                </div>

                <div className="space-y-2">
                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/products"
                      className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/70 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                          <Store className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors leading-tight">
                            Gian hàng vật tư
                          </p>
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                            Hạt giống F1, đất sạch, phân bón hữu cơ
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/vouchers"
                      className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/70 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <TicketPercent className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors leading-tight">
                            Kho Voucher & Ưu đãi
                          </p>
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                            Săn mã giảm giá & Freeship đơn hàng
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </motion.div>

                  <motion.div whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                    <Link
                      href="/guides"
                      className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-800/40 hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 border border-zinc-200/60 dark:border-zinc-800/70 transition-all group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[13px] sm:text-sm font-semibold text-zinc-800 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors leading-tight">
                            Cẩm nang gieo trồng
                          </p>
                          <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                            Kỹ thuật ươm hạt, phối đất & trị sâu bệnh
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                    </Link>
                  </motion.div>
                </div>
              </motion.div>

              {/* Đề mục 3: Quản trị hệ thống (Hiển thị cho tất cả, nếu không phải Admin sẽ bật Popup thông báo lỗi phân quyền) */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                className="p-3.5 sm:p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Khu vực Quản trị viên (Admin)</span>
                  </p>
                  {!isAdmin && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-200/60 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Yêu cầu Admin
                    </span>
                  )}
                </div>
                <Link
                  href="/admin"
                  onClick={(e) => {
                    if (!isAdmin) {
                      e.preventDefault();
                      setUserNavOpen(false);
                      useAlertModalStore.getState().openAdminAuthError(
                        isAuthenticated
                          ? `Bạn đang đăng nhập với tài khoản "${user?.fullName || user?.email}" (Vai trò: ${user?.role || "Customer"}). Tài khoản này không có quyền truy cập vào Khu vực Quản trị viên.`
                          : undefined,
                        isAuthenticated
                      );
                    } else {
                      setUserNavOpen(false);
                    }
                  }}
                  className="flex items-center justify-between p-2.5 rounded-xl text-xs sm:text-[13px] font-semibold text-amber-950 dark:text-amber-200 hover:bg-amber-100/80 dark:hover:bg-amber-900/60 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Settings className="w-4 h-4" />
                    <span>Bảng điều khiển & Cấu hình</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
                </Link>
              </motion.div>

              {/* Đề mục 4: Hỗ trợ hotline 24/7 */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24, duration: 0.3 }}
                className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-50/90 to-teal-50/60 dark:from-emerald-950/40 dark:to-zinc-800/50 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 leading-none">
                      Hotline 1900 8888
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Tư vấn kỹ thuật gieo trồng 24/7
                    </p>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold">
                  Miễn phí
                </span>
              </motion.div>
            </div>

            {/* Drawer Footer with Logout button */}
            {isAuthenticated && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.28, duration: 0.3 }}
                className="p-4 sm:p-5 border-t border-zinc-100 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 shrink-0"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setLogoutModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/50 transition-all cursor-pointer shadow-2xs"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất tài khoản</span>
                </motion.button>
              </motion.div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
