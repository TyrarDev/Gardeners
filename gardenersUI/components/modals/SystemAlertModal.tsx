"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldAlert,
  ShieldX,
  AlertCircle,
  X,
  LogIn,
  Home,
  Lock,
  Terminal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useAlertModalStore, AlertModalConfig } from "@/stores/useAlertModalStore";

interface SystemAlertModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  config?: Partial<AlertModalConfig>;
}

export default function SystemAlertModal({
  isOpen: propIsOpen,
  onClose: propOnClose,
  config: propConfig,
}: SystemAlertModalProps) {
  const router = useRouter();

  const store = useAlertModalStore();

  const isOpen = propIsOpen !== undefined ? propIsOpen : store.isOpen;
  const onClose = propOnClose !== undefined ? propOnClose : store.closeAlertModal;

  const currentConfig: AlertModalConfig = {
    ...store,
    ...propConfig,
  };

  const [showTechDetails, setShowTechDetails] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const handlePrimaryClick = () => {
    if (currentConfig.onPrimaryAction) {
      currentConfig.onPrimaryAction();
    } else if (currentConfig.primaryActionHref) {
      onClose();
      router.push(currentConfig.primaryActionHref);
    } else {
      onClose();
    }
  };

  const handleSecondaryClick = () => {
    if (currentConfig.onSecondaryAction) {
      currentConfig.onSecondaryAction();
    } else if (currentConfig.secondaryActionHref) {
      onClose();
      router.push(currentConfig.secondaryActionHref);
    } else {
      onClose();
    }
  };

  // Xác định icon và style màu sắc tối giản, tinh tế
  const getModalStyle = () => {
    switch (currentConfig.type) {
      case "forbidden":
        return {
          icon: <ShieldX className="w-6 h-6 text-rose-600 dark:text-rose-400" />,
          iconBg: "bg-rose-100/70 dark:bg-rose-950/60",
          codeBadge: "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200 dark:border-rose-900/40",
          primaryBtn: "bg-rose-600 hover:bg-rose-700 text-white",
        };
      case "network":
        return {
          icon: <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400" />,
          iconBg: "bg-amber-100/70 dark:bg-amber-950/60",
          codeBadge: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-900/40",
          primaryBtn: "bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-900 text-white",
        };
      case "unauthorized":
      default:
        return {
          icon: <Lock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />,
          iconBg: "bg-emerald-100/70 dark:bg-emerald-950/60",
          codeBadge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/40",
          primaryBtn: "bg-emerald-600 hover:bg-emerald-700 text-white",
        };
    }
  };

  const style = getModalStyle();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Nền tối mờ nhẹ */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs cursor-pointer"
            aria-hidden="true"
          />

          {/* Hộp thông báo tối giản, tinh tế */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.15 }}
            className="relative w-full max-w-sm sm:max-w-md bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl p-6 sm:p-7 text-zinc-900 dark:text-zinc-100 z-10 select-none"
          >
            {/* Nút đóng */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center">
              {/* Icon nhỏ gọn */}
              <div
                className={`w-12 h-12 rounded-full ${style.iconBg} flex items-center justify-center mb-3`}
              >
                {style.icon}
              </div>

              {/* Tag mã lỗi ngắn gọn */}
              {currentConfig.errorCode && (
                <span
                  className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md border mb-2 ${style.codeBadge}`}
                >
                  {currentConfig.errorCode}
                </span>
              )}

              {/* Tiêu đề ngắn gọn */}
              <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
                {currentConfig.title || "Yêu cầu quyền truy cập"}
              </h3>

              {/* Lời nhắn ngắn gọn */}
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed max-w-xs sm:max-w-sm">
                {currentConfig.message ||
                  "Vui lòng đăng nhập với tài khoản Quản trị viên (Admin) để tiếp tục."}
              </p>

              {/* KHỐI XEM THÔNG TIN KỸ THUẬT GỌN GÀNG */}
              {currentConfig.details && (
                <div className="w-full text-left pt-3">
                  <button
                    type="button"
                    onClick={() => setShowTechDetails(!showTechDetails)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer select-none"
                  >
                    <Terminal className="w-3.5 h-3.5 text-zinc-400" />
                    <span>
                      {showTechDetails ? "Thu gọn thông tin kỹ thuật" : "Xem thông tin kỹ thuật"}
                    </span>
                    {showTechDetails ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showTechDetails && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.15 }}
                        className="mt-2 p-2.5 rounded-xl bg-zinc-950 text-emerald-400 font-mono text-[11px] leading-relaxed border border-zinc-800 break-words whitespace-pre-wrap select-text overflow-hidden"
                      >
                        <div className="flex items-center justify-between text-zinc-500 text-[10px] pb-1 mb-1 border-b border-zinc-800">
                          <span>Debug Diagnostics</span>
                          <span>Status {currentConfig.errorCode?.split(" ")[0] || "401"}</span>
                        </div>
                        {currentConfig.details}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Các nút hành động đơn giản */}
              <div className="w-full flex flex-col sm:flex-row gap-2 mt-5 pt-1">
                <button
                  type="button"
                  onClick={handlePrimaryClick}
                  className={`w-full py-2.5 px-4 rounded-xl font-medium text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${style.primaryBtn}`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>{currentConfig.primaryActionLabel || "Đăng nhập"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSecondaryClick}
                  className="w-full py-2.5 px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  <span>{currentConfig.secondaryActionLabel || "Trang chủ"}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
