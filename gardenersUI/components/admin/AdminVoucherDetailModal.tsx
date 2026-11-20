"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Edit2,
  TicketPercent,
  Calendar,
  Percent,
  CheckCircle2,
  Copy,
  Check,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { VoucherItem } from "@/types/voucher";

interface AdminVoucherDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (voucher: VoucherItem) => void;
  voucher: VoucherItem | null;
}

export default function AdminVoucherDetailModal({
  isOpen,
  onClose,
  onEdit,
  voucher,
}: AdminVoucherDetailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [voucher, isOpen]);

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

  if (!isOpen || !voucher) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(voucher.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getDiscountTypeText = () => {
    switch (voucher.discountType) {
      case "Percent":
        return "Giảm theo phần trăm (%)";
      case "FreeShip":
        return "Miễn phí vận chuyển (FreeShip)";
      default:
        return "Giảm số tiền cố định (VNĐ)";
    }
  };

  const getDiscountValueDisplay = () => {
    if (voucher.discountType === "Percent") {
      return `Giảm ${voucher.discountValue}%`;
    }
    if (voucher.discountType === "FreeShip") {
      return "Miễn phí 100% cước giao hàng";
    }
    return `Giảm ${voucher.discountValue.toLocaleString("vi-VN")}₫`;
  };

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
          className="relative w-full max-w-xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-5 sm:p-7 z-10 select-none text-zinc-900 dark:text-zinc-100 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                <TicketPercent className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {voucher.title}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {voucher.badgeText || "Đang phát hành"}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Chi tiết mã ưu đãi khuyến mãi cho khách đặt mua vật tư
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
          <div className="space-y-4 pt-5 text-xs">
            {/* Banner hiển thị Mã Code to & Nút sao chép */}
            <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-300 tracking-wider">
                  Mã Voucher áp dụng
                </span>
                <p className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400 tracking-wide mt-0.5">
                  {voucher.code}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-800 border border-amber-300 dark:border-amber-700 hover:border-amber-500 font-semibold text-zinc-700 dark:text-zinc-200 hover:text-amber-600 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs text-xs"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-bold">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-amber-600" />
                    <span>Sao chép mã</span>
                  </>
                )}
              </button>
            </div>

            {/* Grid các chỉ số ưu đãi */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Hình thức ưu đãi
                </span>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                  {getDiscountTypeText()}
                </p>
                <p className="font-black text-emerald-600 dark:text-emerald-400 text-base">
                  {getDiscountValueDisplay()}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Điều kiện giá trị đơn
                </span>
                <p className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                  Đơn tối thiểu:
                </p>
                <p className="font-black text-zinc-900 dark:text-zinc-100 text-base">
                  {voucher.minOrderValue.toLocaleString("vi-VN")}₫
                </p>
              </div>
            </div>

            {/* Thời gian hiệu lực & Mức giảm tối đa */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800 flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-zinc-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase font-semibold">Thời hạn hiệu lực</p>
                  <p className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">
                    {voucher.startDate || "Từ hôm nay"} - {voucher.endDate || "Không giới hạn"}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800 flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <div>
                  <p className="text-[10px] text-zinc-400 uppercase font-semibold">Giảm tối đa</p>
                  <p className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">
                    {voucher.maxDiscountValue > 0
                      ? `${voucher.maxDiscountValue.toLocaleString("vi-VN")}₫`
                      : "Không giới hạn số tiền giảm"}
                  </p>
                </div>
              </div>
            </div>

            {/* Mô tả & Điều khoản voucher */}
            {voucher.description && (
              <div className="space-y-1.5 pt-1">
                <h4 className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">
                  Điều kiện & Thể lệ áp dụng:
                </h4>
                <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 whitespace-pre-line leading-relaxed text-xs">
                  {voucher.description}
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
                  onEdit(voucher);
                }}
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shadow-md shadow-amber-700/30 transition-all cursor-pointer flex items-center gap-1.5 text-xs"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Chỉnh sửa voucher</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

