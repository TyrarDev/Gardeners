"use client";

import React, { useState, useEffect } from "react";
import { X, Ban, AlertTriangle } from "lucide-react";
import { OrderItem } from "@/types";
import Select from "@/components/ui/Select";
import { toast } from "@/components/ui/Toast";
import { cleanOrderProductName } from "./OrderCard";
import { useFormatPrice } from "@/stores/useCurrencyStore";

export interface CancelOrderModalProps {
  order: OrderItem | null;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (orderId: string, reason: string) => void;
}

const CANCEL_REASONS = [
  {
    value: "Muốn thay đổi địa chỉ hoặc số điện thoại nhận hàng",
    label: "Muốn thay đổi địa chỉ hoặc số điện thoại nhận hàng",
  },
  {
    value: "Muốn thay đổi sản phẩm, số lượng hoặc mã ưu đãi",
    label: "Muốn thay đổi sản phẩm, số lượng hoặc mã ưu đãi",
  },
  {
    value: "Đặt nhầm đơn hàng hoặc không còn nhu cầu",
    label: "Đặt nhầm đơn hàng hoặc không còn nhu cầu",
  },
  {
    value: "Thời gian giao hàng dự kiến quá lâu",
    label: "Thời gian giao hàng dự kiến quá lâu",
  },
  {
    value: "Lý do khác",
    label: "Lý do khác",
  },
];

export default function CancelOrderModal({
  order,
  isSubmitting = false,
  onClose,
  onSubmit,
}: CancelOrderModalProps) {
  const formatPrice = useFormatPrice();
  const [reasonType, setReasonType] = useState(CANCEL_REASONS[0].value);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (order) {
      setReasonType(CANCEL_REASONS[0].value);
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
    if (reasonType === "Lý do khác" && !note.trim()) {
      toast.warning("Thiếu lý do hủy đơn", "Vui lòng nhập cụ thể lý do bạn muốn hủy đơn hàng.");
      return;
    }
    const fullReason = note.trim() ? `${reasonType} — ${note.trim()}` : reasonType;
    onSubmit(order.id, fullReason);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-title"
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
            <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Ban className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="cancel-order-title"
                className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100"
              >
                Bạn có chắc chắn muốn hủy đơn hàng?
              </h3>
              <p className="text-[11px] text-zinc-500">
                Đơn hàng #{order.orderCode} • Tổng tiền{" "}
                <strong className="text-rose-600 dark:text-rose-400">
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
              Lý do hủy đơn hàng <span className="text-rose-500">*</span>
            </label>
            <Select
              value={reasonType}
              onChange={(val) => setReasonType(String(val))}
              options={CANCEL_REASONS}
              searchable={false}
              size="md"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
              Ghi chú chi tiết {reasonType === "Lý do khác" ? <span className="text-rose-500">*</span> : "(tùy chọn)"}
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nhập thêm lý do hoặc ghi chú nếu có..."
              className="w-full px-3.5 py-2.5 rounded-2xl text-xs bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 resize-none"
            />
          </div>

          <div className="p-3 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-800/50 flex items-start gap-2.5 text-[11px] text-rose-800 dark:text-rose-300">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <span>
              Sau khi xác nhận hủy, đơn hàng sẽ chuyển sang trạng thái <strong>Đã hủy</strong> và không thể khôi phục lại.
            </span>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-zinc-100 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              Giữ lại đơn hàng
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>{isSubmitting ? "Đang hủy..." : "Xác nhận hủy đơn"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
