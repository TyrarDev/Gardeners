"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { LogOut, X, Loader2 } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { toast } from "@/components/ui/Toast";

export default function LogoutConfirmModal() {
  const router = useRouter();
  const {
    user,
    isAuthenticated,
    isLogoutModalOpen,
    setLogoutModalOpen,
    setUserNavOpen,
    logout,
  } = useAuthStore();

  const [loading, setLoading] = useState(false);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isLogoutModalOpen) {
        setLogoutModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLogoutModalOpen, setLogoutModalOpen]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isLogoutModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isLogoutModalOpen]);

  const handleConfirmLogout = async () => {
    setLoading(true);
    try {
      await logout();
      setUserNavOpen(false);
      setLogoutModalOpen(false);
      toast.success("Đăng xuất thành công", "Hẹn sớm gặp lại bạn tại Gardeners!");
      router.push("/");
    } catch {
      toast.error("Lỗi", "Không thể hoàn tất đăng xuất. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 select-none">
          {/* Backdrop with blur & fade */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            onClick={() => !loading && setLogoutModalOpen(false)}
            aria-hidden="true"
          />

          {/* Modal Card */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-modal-title"
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{
              type: "spring",
              damping: 26,
              stiffness: 340,
              mass: 0.8,
            }}
            className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] dark:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] p-6 sm:p-7 overflow-hidden z-10"
          >
            {/* Top Close button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => !loading && setLogoutModalOpen(false)}
              disabled={loading}
              className="absolute top-4 right-4 p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
              aria-label="Đóng cửa sổ"
            >
              <X className="w-5 h-5" />
            </motion.button>

            {/* Glowing Rose Icon Header */}
            <div className="flex flex-col items-center text-center">
              <motion.div
                initial={{ scale: 0.8, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", damping: 15, stiffness: 200 }}
                className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4 shadow-sm relative group"
              >
                <div className="absolute inset-0 rounded-2xl bg-rose-500/10 blur-lg pointer-events-none" />
                <LogOut className="w-8 h-8 stroke-[2.2] relative z-10" />
              </motion.div>

              <h3
                id="logout-modal-title"
                className="text-lg sm:text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight"
              >
                Xác nhận đăng xuất
              </h3>

              <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed max-w-sm">
                Bạn có chắc chắn muốn đăng xuất khỏi tài khoản này? Bạn sẽ cần đăng nhập lại để xem giỏ hàng và lịch sử đơn hàng.
              </p>

              {/* Current User Snapshot Card */}
              {isAuthenticated && user && (
                <div className="w-full mt-4 p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                    {user.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      user.fullName.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-[13px] font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      {user.fullName}
                    </p>
                    <p className="text-[11px] text-zinc-500 truncate">
                      {user.email || user.phoneNumber}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase shrink-0">
                    {user.role}
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="w-full grid grid-cols-2 gap-3 mt-6">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={loading}
                  onClick={() => setLogoutModalOpen(false)}
                  className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Ở lại
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={loading}
                  onClick={handleConfirmLogout}
                  className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang xử lý...</span>
                    </>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất</span>
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
