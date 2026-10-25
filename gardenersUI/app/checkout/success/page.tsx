"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Home,
  Copy,
  Check,
  Package,
  Truck,
  Clock,
  MapPin,
  Phone,
  User,
  CreditCard,
  Banknote,
  QrCode,
  FileText,
} from "lucide-react";
import StatusResultCard from "@/components/ui/StatusResultCard";
import { toast } from "@/components/ui/Toast";

// Format VND currency
const formatVND = (amount: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const queryOrderCode = searchParams.get("orderCode") || "";
  const queryAmount = Number(searchParams.get("amount")) || 0;
  const queryMethod = searchParams.get("method") || "cod";

  const [copied, setCopied] = useState(false);
  const [orderData, setOrderData] = useState<{
    orderCode: string;
    totalAmount: number;
    paymentMethod: "cod" | "payos";
    recipientName?: string;
    phone?: string;
    fullAddress?: string;
    createdAt?: string;
  } | null>(null);

  useEffect(() => {
    // Try to load rich order data from sessionStorage if available
    try {
      const stored = sessionStorage.getItem("lastOrder");
      if (stored) {
        const parsed = JSON.parse(stored);
        setOrderData(parsed);
      }
    } catch (err) {
      console.warn("Could not read lastOrder from sessionStorage:", err);
    }
  }, []);

  const orderCode = orderData?.orderCode || queryOrderCode || "GDN" + Math.floor(100000 + Math.random() * 900000);
  const totalAmount = orderData?.totalAmount || queryAmount || 0;
  const paymentMethod = orderData?.paymentMethod || (queryMethod === "payos" ? "payos" : "cod");
  const recipientName = orderData?.recipientName || "Quý khách hàng";
  const phone = orderData?.phone;
  const fullAddress = orderData?.fullAddress;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(orderCode);
    setCopied(true);
    toast.success("Đã sao chép!", `Mã đơn hàng: ${orderCode}`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <StatusResultCard
      status="success"
      badgeText={
        paymentMethod === "payos"
          ? "Thanh toán payOS thành công • Đã xác nhận"
          : "Đặt hàng COD thành công • Giao hàng tận nơi"
      }
      badgeIcon={<Sparkles className="w-3.5 h-3.5 text-emerald-600" />}
      icon={<CheckCircle2 className="w-12 h-12 text-white" />}
      title="Đặt hàng thành công!"
      description="Cảm ơn bạn đã tin chọn Gardeners! Đơn hàng của bạn đã được ghi nhận trên hệ thống và các mầm xanh đang được chuẩn bị để trao tận tay bạn."
      primaryAction={{
        label: "Tiếp tục mua sắm",
        href: "/products",
        icon: <ShoppingBag className="w-4 h-4" />,
      }}
      secondaryAction={{
        label: "Xem đơn hàng của tôi",
        href: "/profile",
        icon: <Package className="w-4 h-4" />,
      }}
      tertiaryAction={{
        label: "Về trang chủ",
        href: "/",
        icon: <Home className="w-3.5 h-3.5" />,
      }}
    >
      <div className="space-y-4">
        {/* Order Summary Receipt Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50/80 dark:bg-zinc-800/70 border border-zinc-200/80 dark:border-zinc-700/80 text-xs text-zinc-700 dark:text-zinc-300 space-y-3">
          {/* Order Code Row */}
          <div className="flex items-center justify-between pb-3 border-b border-zinc-200/60 dark:border-zinc-700/60">
            <span className="font-medium text-zinc-500">Mã đơn hàng:</span>
            <div className="flex items-center gap-1.5 font-mono font-bold text-sm text-zinc-900 dark:text-zinc-100">
              <span>{orderCode}</span>
              <button
                type="button"
                onClick={handleCopyCode}
                title="Sao chép mã đơn"
                className="p-1 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Payment Method Row */}
          <div className="flex items-center justify-between">
            <span className="font-medium text-zinc-500">Phương thức thanh toán:</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              {paymentMethod === "payos" ? (
                <>
                  <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Chuyển khoản payOS (Đã nhận tiền)</span>
                </>
              ) : (
                <>
                  <Banknote className="w-3.5 h-3.5 text-amber-600" />
                  <span>Tiền mặt khi nhận hàng (COD)</span>
                </>
              )}
            </span>
          </div>

          {/* Total Amount Row */}
          <div className="flex items-center justify-between">
            <span className="font-medium text-zinc-500">Tổng thanh toán:</span>
            <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">
              {formatVND(totalAmount)}
            </span>
          </div>

          {/* Recipient & Address if known */}
          {(recipientName || phone || fullAddress) && (
            <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-700/60 space-y-1.5 text-[11px] text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span>
                  {recipientName} {phone ? `• ${phone}` : ""}
                </span>
              </div>
              {fullAddress && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{fullAddress}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 3-Step Delivery Timeline */}
        <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/20 text-xs">
          <div className="flex items-center justify-between font-semibold text-emerald-800 dark:text-emerald-300 mb-3 text-[11px]">
            <span>Lộ trình xử lý đơn hàng</span>
            <span className="text-emerald-600 dark:text-emerald-400">Bước 1/3</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="p-2 rounded-xl bg-white/90 dark:bg-zinc-900/90 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold flex flex-col items-center gap-1 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Đã xác nhận</span>
            </div>
            <div className="p-2 rounded-xl bg-white/60 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-zinc-500 flex flex-col items-center gap-1">
              <Package className="w-3.5 h-3.5 text-zinc-400" />
              <span>Đang đóng gói</span>
            </div>
            <div className="p-2 rounded-xl bg-white/60 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-zinc-500 flex flex-col items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-zinc-400" />
              <span>Đang giao hàng</span>
            </div>
          </div>
        </div>
      </div>
    </StatusResultCard>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}
