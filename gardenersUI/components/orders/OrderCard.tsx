"use client";

import React from "react";
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  Eye,
  RotateCcw,
  Undo2,
  Ban,
  MapPin,
  CreditCard,
} from "lucide-react";
import { OrderItem } from "@/types";
import { useFormatPrice } from "@/stores/useCurrencyStore";

export interface OrderCardProps {
  order: OrderItem;
  onViewDetail: (order: OrderItem) => void;
  onReorder: (order: OrderItem) => void;
  onReturnRefund: (order: OrderItem) => void;
  onRequestCancel?: (order: OrderItem) => void;
  onUpdateStatus: (orderId: string, newStatus: string) => void;
  isUpdating?: boolean;
}

export function cleanOrderSummary(raw?: string | null): string {
  if (!raw) return "";
  return raw.replace(/^\s*\[Khách hàng:[^\]]*\]\s*/i, "").trim();
}

export function cleanOrderProductName(raw?: string | null): string {
  return cleanOrderSummary(raw).replace(/\s+x\d+\s*$/i, "").trim();
}

export function getOrderStatusBadge(status: string) {
  const normalized = (status || "").toLowerCase();
  if (
    normalized.includes("trả hàng") ||
    normalized.includes("hoàn tiền") ||
    normalized.includes("return") ||
    normalized.includes("refund")
  ) {
    return {
      key: "RETURN_REFUND",
      label: status || "Trả hàng / Hoàn tiền",
      icon: <Undo2 className="w-3.5 h-3.5" />,
      className:
        "bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800/60",
    };
  }
  if (
    normalized.includes("hoàn thành") ||
    normalized.includes("completed") ||
    normalized.includes("đã giao")
  ) {
    return {
      key: "COMPLETED",
      label: "Hoàn thành",
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      className:
        "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60",
    };
  }
  if (
    normalized.includes("đang giao") ||
    normalized.includes("shipping") ||
    normalized.includes("vận chuyển")
  ) {
    return {
      key: "SHIPPING",
      label: "Đang giao",
      icon: <Truck className="w-3.5 h-3.5" />,
      className:
        "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/60",
    };
  }
  if (normalized.includes("đã hủy") || normalized.includes("cancelled")) {
    return {
      key: "CANCELLED",
      label: "Đã hủy",
      icon: <XCircle className="w-3.5 h-3.5" />,
      className:
        "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60",
    };
  }
  return {
    key: "PENDING",
    label: status || "Chờ xác nhận",
    icon: <Clock className="w-3.5 h-3.5" />,
    className:
      "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60",
  };
}

export default function OrderCard({
  order,
  onViewDetail,
  onReorder,
  onReturnRefund,
  onRequestCancel,
  onUpdateStatus,
  isUpdating = false,
}: OrderCardProps) {
  const formatPrice = useFormatPrice();
  const badge = getOrderStatusBadge(order.orderStatus);
  const formattedDate = new Date(order.createOrder).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const itemCount =
    order.items && order.items.length > 0
      ? order.items.reduce((sum, i) => sum + i.quantity, 0)
      : 1;

  return (
    <article
      style={{ containerType: "inline-size" }}
      className="@container bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-4 sm:p-6 shadow-2xs hover:shadow-md hover:border-emerald-500/40 transition-all space-y-4"
    >
      {/* Top Bar: Order Code, Date & Status Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100">
                Mã đơn #{order.orderCode}
              </h2>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">
                • {formattedDate}
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <CreditCard className="w-3 h-3 text-emerald-600" />
                {order.paymentMethod} ({order.paymentStatus})
              </span>
              {order.shipAddress && (
                <span className="inline-flex items-center gap-1 truncate max-w-xs sm:max-w-md">
                  <MapPin className="w-3 h-3 text-teal-600 shrink-0" />
                  <span className="truncate">{order.shipAddress}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.className}`}
        >
          {badge.icon}
          <span>{badge.label}</span>
        </span>
      </div>

      {/* Middle: Order Items List */}
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
        {order.items && order.items.length > 0 ? (
          order.items.slice(0, 3).map((item, idx) => (
            <div
              key={`${item.productName}-${idx}`}
              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3.5"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    item.imageUrl ||
                    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=300&auto=format&fit=crop&q=80"
                  }
                  alt={cleanOrderProductName(item.productName)}
                  className="w-14 h-14 sm:w-16 sm:h-16 aspect-square object-cover rounded-2xl border border-zinc-200/70 dark:border-zinc-800 shrink-0 bg-slate-100 dark:bg-zinc-800"
                />
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {cleanOrderProductName(item.productName)}
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Phân loại: <strong className="font-semibold">{item.variantName}</strong> • SL:{" "}
                    <strong className="font-semibold">x{item.quantity}</strong>
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 sm:hidden">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </p>
                </div>
              </div>

              <div className="hidden sm:block text-right shrink-0">
                <p className="text-xs font-extrabold text-zinc-900 dark:text-zinc-100">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
                <p className="text-[11px] text-zinc-400">
                  {formatPrice(item.unitPrice)} / sp
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="py-2 flex items-center gap-3.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=300&auto=format&fit=crop&q=80"
              alt={cleanOrderSummary(order.itemsSummary)}
              className="w-14 h-14 aspect-square object-cover rounded-2xl border border-zinc-200/70 dark:border-zinc-800 shrink-0"
            />
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {cleanOrderSummary(order.itemsSummary)}
              </h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Đóng gói tiêu chuẩn nông nghiệp Gardeners • Mã GD: {order.transactionRef || "N/A"}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Bar: Total Price & Independent Native Action Buttons */}
      <div className="pt-3.5 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-baseline gap-2">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Tổng thanh toán ({itemCount} sản phẩm):
          </span>
          <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400">
            {formatPrice(order.totalAmount)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onViewDetail(order)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Xem chi tiết</span>
          </button>

          {badge.key === "PENDING" && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => (onRequestCancel ? onRequestCancel(order) : onUpdateStatus(order.id, "Đã hủy"))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/50 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Hủy đơn</span>
            </button>
          )}

          {badge.key === "SHIPPING" && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => onUpdateStatus(order.id, "Hoàn thành")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Đã nhận được hàng</span>
            </button>
          )}

          {badge.key === "COMPLETED" && (
            <>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onReturnRefund(order)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Trả hàng / Hoàn tiền</span>
              </button>

              <button
                type="button"
                onClick={() => onReorder(order)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Mua lại</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
