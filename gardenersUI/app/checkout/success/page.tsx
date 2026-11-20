"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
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
  Mail,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import StatusResultCard from "@/components/ui/StatusResultCard";
import { toast } from "@/components/ui/Toast";
import { useCartStore } from "@/stores/useCartStore";

// Format VND currency
const formatVND = (amount: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

interface OrderItem {
  productId?: number | string;
  productName: string;
  variantName?: string;
  quantity: number;
  price?: number;
  unitPrice?: number;
  image?: string;
  imageUrl?: string;
}

interface StoredOrder {
  orderCode: string;
  numericOrderCode?: number;
  totalAmount: number;
  paymentMethod: "cod" | "payos";
  recipientName?: string;
  phone?: string;
  email?: string;
  fullAddress?: string;
  createdAt?: string;
  items?: OrderItem[];
  shippingFee?: number;
  discount?: number;
}

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const queryOrderCode = searchParams.get("orderCode") || "";
  const queryAmount = Number(searchParams.get("amount")) || 0;
  const queryMethod = searchParams.get("method") || "cod";

  const [copied, setCopied] = useState(false);
  const [orderData, setOrderData] = useState<StoredOrder | null>(null);

  useEffect(() => {
    // Đơn hàng đã thành công -> Tiến hành xóa sạch giỏ hàng và dữ liệu chờ
    try {
      useCartStore.getState().clearCart();
      sessionStorage.removeItem("pendingPayOSOrder");
    } catch {
      // ignore
    }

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
  const email = orderData?.email;
  const fullAddress = orderData?.fullAddress;
  const items = orderData?.items || [];
  const shippingFee = orderData?.shippingFee ?? 0;
  const discount = orderData?.discount ?? 0;
  const subtotal = items.length > 0
    ? items.reduce((acc, it) => acc + (it.price ?? it.unitPrice ?? 0) * (it.quantity || 1), 0)
    : totalAmount - shippingFee + discount;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(orderCode);
    setCopied(true);
    toast.success("Đã sao chép!", `Mã đơn hàng: ${orderCode}`);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format order date
  const orderDateStr = orderData?.createdAt
    ? new Date(orderData.createdAt).toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
    : new Date().toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  // Left Column Extra Content: Delivery Information + Step Timeline
  const leftExtraContent = (
    <div className="space-y-5">
      {/* Recipient & Shipping Address Box */}
      <div className="p-5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 space-y-3 text-xs">
        <div className="flex items-center justify-between font-bold text-zinc-900 dark:text-zinc-100 text-sm pb-2.5 border-b border-zinc-200/60 dark:border-zinc-700/60">
          <span className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Địa chỉ nhận hàng</span>
          </span>
          <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Dự kiến giao: 2 - 4 ngày
          </span>
        </div>

        <div className="space-y-2 text-zinc-700 dark:text-zinc-300">
          <div className="flex items-center gap-2.5 font-semibold text-zinc-900 dark:text-zinc-100">
            <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>{recipientName}</span>
            {phone && (
              <>
                <span className="text-zinc-400">•</span>
                <span className="font-mono text-zinc-600 dark:text-zinc-400">{phone}</span>
              </>
            )}
          </div>
          {fullAddress && (
            <div className="flex items-start gap-2.5 text-zinc-600 dark:text-zinc-400 leading-relaxed">
              <Truck className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
              <span>{fullAddress}</span>
            </div>
          )}
        </div>
      </div>

      {/* 3-Step Delivery Timeline */}
      <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-500/25">
        <div className="flex items-center justify-between font-bold text-emerald-900 dark:text-emerald-200 mb-3.5 text-xs">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Lộ trình xử lý đơn hàng</span>
          </span>
          <span className="text-emerald-700 dark:text-emerald-300 font-semibold text-[11px]">
            Bước 1/3 (Đã tiếp nhận)
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
          <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border-2 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold flex flex-col items-center gap-1.5 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="text-[11px] leading-tight">Đã xác nhận</span>
          </div>
          <div className="p-3 rounded-xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 flex flex-col items-center gap-1.5">
            <Package className="w-4 h-4 text-zinc-400" />
            <span className="text-[11px] leading-tight">Đang đóng gói</span>
          </div>
          <div className="p-3 rounded-xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 flex flex-col items-center gap-1.5">
            <Truck className="w-4 h-4 text-zinc-400" />
            <span className="text-[11px] leading-tight">Đang giao hàng</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <StatusResultCard
      status="success"
      wide={true}
      badgeText={
        paymentMethod === "payos"
          ? "Thanh toán payOS thành công • Đã nhận tiền"
          : "Đặt hàng COD thành công • Thanh toán khi nhận hàng"
      }
      badgeIcon={<Sparkles className="w-3.5 h-3.5 text-emerald-600" />}
      icon={<CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-white" />}
      title="Đặt hàng thành công!"
      description={`Cảm ơn bạn đã tin chọn Gardeners! Đơn hàng của bạn đã được ghi nhận trên hệ thống và các mầm xanh đang được chuẩn bị để trao tận tay bạn.`}
      leftExtra={leftExtraContent}
      primaryAction={{
        label: "Tiếp tục mua sắm",
        href: "/products",
        icon: <ShoppingBag className="w-5 h-5" />,
      }}
      secondaryAction={{
        label: "Xem đơn hàng của tôi",
        href: "/orders",
        icon: <Package className="w-5 h-5" />,
      }}
      tertiaryAction={{
        label: "Về trang chủ",
        href: "/",
        icon: <Home className="w-4 h-4" />,
      }}
    >
      {/* Right Column: Digital Order Receipt */}
      <div className="rounded-2xl bg-zinc-50/90 dark:bg-zinc-800/70 border border-zinc-200/90 dark:border-zinc-700/80 p-5 sm:p-6 text-xs text-zinc-700 dark:text-zinc-300 space-y-4 shadow-sm">
        {/* Receipt Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200/70 dark:border-zinc-700/70">
          <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-100 text-sm">
            <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Biên nhận đơn hàng</span>
          </div>
          <span className="text-[11px] text-zinc-500 font-mono">{orderDateStr}</span>
        </div>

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
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200/60 dark:border-zinc-700/60">
          <span className="font-medium text-zinc-500">Phương thức thanh toán:</span>
          <span className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            {paymentMethod === "payos" ? (
              <>
                <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 dark:text-emerald-300 font-bold">Chuyển khoản payOS (Đã nhận tiền)</span>
              </>
            ) : (
              <>
                <Banknote className="w-3.5 h-3.5 text-amber-600" />
                <span className="text-amber-700 dark:text-amber-300 font-bold">Tiền mặt khi nhận hàng (COD)</span>
              </>
            )}
          </span>
        </div>

        {/* Purchased Products List */}
        {items.length > 0 && (
          <div className="space-y-2.5 pb-3 border-b border-zinc-200/60 dark:border-zinc-700/60">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 text-[11px] uppercase tracking-wider text-zinc-400">
              Sản phẩm đã đặt ({items.length})
            </div>
            <div className="max-h-48 overflow-y-auto space-y-2 pr-1 divide-y divide-zinc-100 dark:divide-zinc-800">
              {items.map((item, idx) => {
                const itemPrice = item.price ?? item.unitPrice ?? 0;
                const itemImg = item.image ?? item.imageUrl;
                return (
                  <div key={idx} className="flex items-center justify-between gap-3 pt-2 first:pt-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {itemImg ? (
                        <div className="w-9 h-9 rounded-lg overflow-hidden relative shrink-0 border border-zinc-200 dark:border-zinc-700 bg-white">
                          <Image
                            src={itemImg}
                            alt={item.productName}
                            fill
                            className="object-cover"
                            sizes="36px"
                          />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-600">
                          <Package className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-800 dark:text-zinc-200 truncate leading-tight">
                          {item.productName}
                        </p>
                        <p className="text-[10px] text-zinc-400">
                          {item.variantName ? `${item.variantName} • ` : ""}SL: {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-medium text-zinc-700 dark:text-zinc-300 shrink-0 font-mono">
                      {formatVND(itemPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Cost Breakdown */}
        <div className="space-y-1.5 pt-1 text-xs">
          {items.length > 0 && (
            <div className="flex items-center justify-between text-zinc-500">
              <span>Tạm tính hàng hóa:</span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">{formatVND(subtotal)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-zinc-500">
            <span>Phí vận chuyển:</span>
            <span className="font-mono text-zinc-700 dark:text-zinc-300">
              {shippingFee > 0 ? formatVND(shippingFee) : "Miễn phí"}
            </span>
          </div>
          {discount > 0 && (
            <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
              <span>Giảm giá khuyến mãi:</span>
              <span className="font-mono">-{formatVND(discount)}</span>
            </div>
          )}

          <div className="pt-2.5 mt-2 border-t border-dashed border-zinc-300 dark:border-zinc-700 flex items-center justify-between">
            <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Tổng thanh toán:</span>
            <span className="font-black text-xl text-emerald-600 dark:text-emerald-400 font-mono">
              {formatVND(totalAmount)}
            </span>
          </div>
        </div>

        {/* Email Notification Tip */}
        <div className="mt-2 p-3 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 flex items-start gap-2.5 text-[11px] text-emerald-900 dark:text-emerald-200">
          <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed">
            Hóa đơn điện tử và hướng dẫn chăm sóc cây đã được gửi tới email của bạn
            {email ? <>: <strong>{email}</strong></> : "."}
          </span>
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
