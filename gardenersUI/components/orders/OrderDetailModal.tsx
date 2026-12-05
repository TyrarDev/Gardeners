"use client";

import React from "react";
import {
  X,
  Package,
  MapPin,
  CreditCard,
  CheckCircle2,
  Truck,
  Clock,
  RotateCcw,
  Undo2,
  Copy,
  ShieldCheck,
  Printer,
} from "lucide-react";
import { OrderItem } from "@/types";
import { cleanOrderProductName, cleanOrderSummary, getOrderStatusBadge } from "./OrderCard";
import { useFormatPrice } from "@/stores/useCurrencyStore";
import { toast } from "@/components/ui/Toast";
import { printCustomerInvoice } from "@/lib/invoicePrint";

export interface OrderDetailModalProps {
  order: OrderItem | null;
  onClose: () => void;
  onReorder: (order: OrderItem) => void;
  onReturnRefund: (order: OrderItem) => void;
}

const TIMELINE_STEPS = [
  { key: "PENDING", label: "Đặt hàng thành công", desc: "Hệ thống đã ghi nhận đơn" },
  { key: "PACKING", label: "Đóng gói kỹ thuật", desc: "Kiểm định hạt giống & bọc chống sốc" },
  { key: "SHIPPING", label: "Đang vận chuyển", desc: "Bàn giao đơn vị giao vận nhanh" },
  { key: "COMPLETED", label: "Giao thành công", desc: "Khách hàng đã nhận vật tư" },
];

export default function OrderDetailModal({
  order,
  onClose,
  onReorder,
  onReturnRefund,
}: OrderDetailModalProps) {
  const formatPrice = useFormatPrice();
  if (!order) return null;

  const badge = getOrderStatusBadge(order.orderStatus);

  const activeStepIndex =
    badge.key === "COMPLETED" || badge.key === "RETURN_REFUND"
      ? 3
      : badge.key === "SHIPPING"
      ? 2
      : badge.key === "CANCELLED"
      ? -1
      : 1;

  const subtotal =
    order.items && order.items.length > 0
      ? order.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
      : order.totalAmount - (order.shipFee || 0) + (order.discount || 0);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(order.orderCode);
    toast.success("Đã sao chép", `Đã sao chép mã đơn hàng #${order.orderCode}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90dvh] bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3
                  id="order-detail-title"
                  className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100"
                >
                  Chi tiết đơn hàng #{order.orderCode}
                </h3>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="p-1 rounded-lg text-zinc-400 hover:text-emerald-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Sao chép mã đơn"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-zinc-500">
                Đặt lúc:{" "}
                {new Date(order.createOrder).toLocaleString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chi tiết"
            className="p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Status Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-zinc-200/70 dark:border-zinc-700/70">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.className}`}
            >
              {badge.icon}
              <span>{badge.label}</span>
            </span>
            {order.transactionRef && (
              <span className="text-[11px] text-zinc-500 font-mono">
                Mã GD: <strong>{order.transactionRef}</strong>
              </span>
            )}
          </div>

          {/* 4-Step Delivery Timeline */}
          {badge.key !== "CANCELLED" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {TIMELINE_STEPS.map((step, idx) => {
                const isDone = idx <= activeStepIndex;
                return (
                  <div
                    key={step.key}
                    className={`p-3 rounded-2xl border text-xs transition-all ${
                      isDone
                        ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200"
                        : "bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200/60 dark:border-zinc-800 text-zinc-400"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-black uppercase">Bước {idx + 1}</span>
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      ) : idx === 2 ? (
                        <Truck className="w-4 h-4" />
                      ) : (
                        <Clock className="w-4 h-4" />
                      )}
                    </div>
                    <p className="font-bold leading-snug">{step.label}</p>
                    <p className="text-[10px] opacity-75 mt-0.5">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Address & Payment Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Địa chỉ nhận hàng</span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {order.shipAddress || "Giao tận nơi theo địa chỉ mặc định trong sổ địa chỉ"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-zinc-800/40 border border-zinc-200/70 dark:border-zinc-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Phương thức thanh toán</span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                Hình thức: <strong>{order.paymentMethod}</strong> ({order.paymentStatus})
              </p>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Bảo hành tỷ lệ nảy mầm & cây giống 1 đổi 1</span>
              </p>
            </div>
          </div>

          {/* Items Breakdown */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
              Danh sách vật tư
            </h4>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 px-4">
              {order.items && order.items.length > 0 ? (
                order.items.map((item, idx) => (
                  <div
                    key={`${item.productName}-${idx}`}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          item.imageUrl ||
                          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=300&auto=format&fit=crop&q=80"
                        }
                        alt={cleanOrderProductName(item.productName)}
                        className="w-12 h-12 aspect-square object-cover rounded-xl border border-zinc-200 dark:border-zinc-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                          {cleanOrderProductName(item.productName)}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {item.variantName} • x{item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-zinc-100 shrink-0">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-3 text-xs text-zinc-700 dark:text-zinc-300 font-semibold">
                  {cleanOrderSummary(order.itemsSummary)}
                </div>
              )}
            </div>
          </div>

          {/* Cost Summary */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800 space-y-2 text-xs">
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Tạm tính tiền hàng</span>
              <span className="font-semibold">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
              <span>Phí vận chuyển chuyên dụng</span>
              <span className="font-semibold">
                {order.shipFee === 0
                  ? "Miễn phí"
                  : formatPrice(order.shipFee || 0)}
              </span>
            </div>
            {(order.discount || 0) > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Voucher giảm giá Gardeners</span>
                <span className="font-bold">
                  -{formatPrice(order.discount || 0)}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-700 flex justify-between items-center text-sm font-black text-zinc-900 dark:text-zinc-100">
              <span>Tổng thanh toán</span>
              <span className="text-base text-emerald-600 dark:text-emerald-400">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/60 dark:bg-zinc-900 shrink-0">
          <button
            type="button"
            onClick={() =>
              printCustomerInvoice({
                orderCode: order.orderCode,
                createdAt: order.createOrder,
                shippingAddress: order.shipAddress,
                paymentMethod: order.paymentMethod,
                paymentStatus: order.paymentStatus,
                orderStatus: order.orderStatus,
                shipFee: order.shipFee,
                discount: order.discount,
                totalAmount: order.totalAmount,
                items:
                  order.items && order.items.length > 0
                    ? order.items.map((it) => ({
                        productName: cleanOrderProductName(it.productName),
                        variantName: it.variantName,
                        quantity: it.quantity,
                        unitPrice: it.unitPrice,
                        totalPrice: it.unitPrice * it.quantity,
                      }))
                    : [
                        {
                          productName: cleanOrderSummary(order.itemsSummary) || "Vật tư nông nghiệp",
                          quantity: 1,
                          unitPrice: order.totalAmount,
                          totalPrice: order.totalAmount,
                        },
                      ],
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Tải hóa đơn PDF / In biên nhận</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-200/70 hover:bg-zinc-300/70 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
            >
              Đóng
            </button>
            {badge.key === "COMPLETED" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReturnRefund(order);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 transition-colors cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  <span>Trả hàng / Hoàn tiền</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReorder(order);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Mua lại toàn bộ đơn</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
