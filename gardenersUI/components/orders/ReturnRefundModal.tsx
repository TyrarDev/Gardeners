"use client";

import React, { useState, useEffect } from "react";
import { X, Undo2, AlertCircle, ShieldCheck } from "lucide-react";
import { OrderItem } from "@/types";
import Select from "@/components/ui/Select";
import { cleanOrderProductName } from "./OrderCard";
import { useFormatPrice } from "@/stores/useCurrencyStore";

export interface ReturnRefundModalProps {
  order: OrderItem | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (orderId: string, reason: string) => void;
}

const RETURN_REASONS = [
  {
    value: "Sản phẩm bị hư hỏng, dập nát trong quá trình vận chuyển",
    label: "Sản phẩm bị hư hỏng, dập nát trong quá trình vận chuyển",
  },
  {
    value: "Giao sai sản phẩm, sai phân loại hoặc thiếu số lượng",
    label: "Giao sai sản phẩm, sai phân loại hoặc thiếu số lượng",
  },
  {
    value: "Hạt giống / cây giống không đạt chất lượng cam kết (1 đổi 1)",
    label: "Hạt giống / cây giống không đạt chất lượng cam kết (1 đổi 1)",
  },
  {
    value: "Bao bì bị rách hoặc sản phẩm quá hạn sử dụng",
    label: "Bao bì bị rách hoặc sản phẩm quá hạn sử dụng",
  },
  {
    value: "Lý do khác",
    label: "Lý do khác",
  },
];

export default function ReturnRefundModal({
  order,
  isSubmitting = false,
  onClose,
  onSubmit,
}: ReturnRefundModalProps) {
  const formatPrice = useFormatPrice();
  const [reasonType, setReasonType] = useState(RETURN_REASONS[0].value);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (order) {
      setReasonType(RETURN_REASONS[0].value);
      setNote("");
    }
  }, [order]);

  useEffect(() => {
    if (!order) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [order, onClose]);

  if (!order) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const fullReason = note.trim() ? `${reasonType} — ${note.trim()}` : reasonType;
    onSubmit(order.id, fullReason);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="return-refund-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Undo2 className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="return-refund-title"
                className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100"
              >
                Yêu cầu Trả hàng / Hoàn tiền
              </h3>
              <p className="text-[11px] text-zinc-500">
                Đơn hàng #{order.orderCode} • Hoàn tối đa{" "}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {formatPrice(order.totalAmount)}
                </strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleConfirm} className="p-5 space-y-4">
          {/* Tóm tắt sản phẩm trong đơn */}
          {order.items && order.items.length > 0 && (
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800 space-y-2 max-h-36 overflow-y-auto thin-scrollbar">
              {order.items.map((it, idx) => (
                <div
                  key={`${it.productName}-${idx}`}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                    {cleanOrderProductName(it.productName)}{" "}
                    <span className="text-zinc-400 font-normal">x{it.quantity}</span>
                  </span>
                  <span className="font-bold text-zinc-700 dark:text-zinc-300 shrink-0">
                    {formatPrice(it.unitPrice * it.quantity)}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Lý do yêu cầu trả hàng / hoàn tiền <span className="text-rose-500">*</span>
            </label>
            <Select
              value={reasonType}
              onChange={(val) => setReasonType(String(val))}
              options={RETURN_REASONS}
              searchable={false}
              size="md"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Mô tả chi tiết tình trạng vật tư (tùy chọn)
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Mô tả thêm về tình trạng gói hàng, số lượng bị lỗi hoặc thông tin tài khoản nhận hoàn tiền..."
              className="w-full px-3.5 py-2.5 rounded-2xl text-xs bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none"
            />
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 flex items-start gap-2.5 text-[11px] text-emerald-800 dark:text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Gardeners cam kết bảo hành <strong>1 đổi 1 hoặc hoàn tiền 100%</strong> trong vòng 7 ngày kể từ khi nhận hàng. Quản trị viên sẽ kiểm tra và phản hồi yêu cầu sớm nhất.
            </span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Đang gửi..." : "Gửi yêu cầu Trả hàng / Hoàn tiền"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
