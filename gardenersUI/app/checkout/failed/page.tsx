"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  XCircle,
  AlertTriangle,
  RotateCcw,
  Banknote,
  Home,
  Copy,
  Check,
  CreditCard,
  PhoneCall,
  Clock,
  HelpCircle,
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

function FailedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clearCart } = useCartStore();

  const queryOrderCode = searchParams.get("orderCode") || "";
  const queryAmount = Number(searchParams.get("amount")) || 0;
  const queryReason = searchParams.get("reason") || "canceled";

  const [copied, setCopied] = useState(false);
  const [orderData, setOrderData] = useState<{
    orderCode: string;
    totalAmount: number;
    paymentMethod: "cod" | "payos";
    recipientName?: string;
    phone?: string;
    fullAddress?: string;
  } | null>(null);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("pendingPayOSOrder") || sessionStorage.getItem("lastOrder");
      if (stored) {
        setOrderData(JSON.parse(stored));
      }
    } catch (err) {
      console.warn("Could not read order from sessionStorage:", err);
    }
  }, []);

  const orderCode = orderData?.orderCode || queryOrderCode || "GDN" + Math.floor(100000 + Math.random() * 900000);
  const totalAmount = orderData?.totalAmount || queryAmount || 0;

  const reasonText = {
    canceled: "Giao dịch đã bị hủy bởi người dùng.",
    timeout: "Hết thời gian hiệu lực phiên thanh toán (15 phút).",
    failed: "Ngân hàng từ chối giao dịch hoặc đường truyền gián đoạn.",
  }[queryReason] || "Giao dịch qua cổng thanh toán chưa hoàn tất.";

  const handleCopyCode = () => {
    navigator.clipboard.writeText(orderCode);
    setCopied(true);
    toast.success("Đã sao chép!", `Mã đơn hàng: ${orderCode}`);
    setTimeout(() => setCopied(false), 2000);
  };

  // Convert to COD handler
  const handleSwitchToCOD = () => {
    const codOrder = {
      orderCode,
      totalAmount,
      paymentMethod: "cod" as const,
      recipientName: orderData?.recipientName || "Khách hàng",
      phone: orderData?.phone || "",
      fullAddress: orderData?.fullAddress || "",
      createdAt: new Date().toISOString(),
    };
    sessionStorage.setItem("lastOrder", JSON.stringify(codOrder));
    sessionStorage.removeItem("pendingPayOSOrder");
    clearCart();
    toast.success("Đã chuyển sang thanh toán COD!", "Đơn hàng của bạn sẽ được thanh toán khi nhận hàng.");
    router.push(`/checkout/success?orderCode=${orderCode}&amount=${totalAmount}&method=cod`);
  };

  return (
    <StatusResultCard
      status="failed"
      badgeText="Thanh toán chưa hoàn tất • Chưa trừ tiền"
      badgeIcon={<AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
      icon={<XCircle className="w-12 h-12 text-white" />}
      title="Thanh toán chưa thành công"
      description="Giao dịch thanh toán trực tuyến qua payOS chưa hoàn tất. Đừng lo lắng, số tiền trong tài khoản của bạn chưa bị khấu trừ."
      primaryAction={{
        label: "Thử thanh toán lại",
        href: `/checkout/payment?orderCode=${orderCode}&amount=${totalAmount}`,
        icon: <RotateCcw className="w-4 h-4" />,
      }}
      secondaryAction={{
        label: "Đổi sang COD (Nhận hàng trả tiền)",
        onClick: handleSwitchToCOD,
        icon: <Banknote className="w-4 h-4" />,
      }}
      tertiaryAction={{
        label: "Quay về giỏ hàng",
        href: "/cart",
        icon: <Home className="w-3.5 h-3.5" />,
      }}
    >
      <div className="space-y-4">
        {/* Error Reason & Order Summary Box */}
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-500/20 text-xs text-zinc-700 dark:text-zinc-300 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-rose-200/50 dark:border-rose-900/40">
            <span className="font-medium text-zinc-500">Mã giao dịch tham chiếu:</span>
            <div className="flex items-center gap-1.5 font-mono font-bold text-sm text-zinc-900 dark:text-zinc-100">
              <span>{orderCode}</span>
              <button
                type="button"
                onClick={handleCopyCode}
                title="Sao chép mã đơn"
                className="p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-medium text-zinc-500">Trạng thái:</span>
            <span className="font-semibold text-rose-600 dark:text-rose-400">
              {reasonText}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-medium text-zinc-500">Số tiền chưa thanh toán:</span>
            <span className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
              {formatVND(totalAmount)}
            </span>
          </div>
        </div>

        {/* Helpful Assistance Tip Box */}
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-400 space-y-1.5">
          <div className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
            <span>Bạn muốn xử lý thế nào tiếp theo?</span>
          </div>
          <ul className="list-disc list-inside space-y-1 pl-1 text-[11px] leading-relaxed">
            <li>
              Bấm <b>Thử thanh toán lại</b> để mở lại mã VietQR mới và quét thanh toán.
            </li>
            <li>
              Bấm <b>Đổi sang COD</b> để nhận hàng trước rồi thanh toán tiền mặt cho shipper.
            </li>
            <li>
              Nếu bạn đã chuyển tiền nhưng đơn chưa duyệt, vui lòng liên hệ hotline <b>1900 6868</b> kèm mã đơn để được hỗ trợ ngay.
            </li>
          </ul>
        </div>
      </div>
    </StatusResultCard>
  );
}

export default function CheckoutFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-600" />
        </div>
      }
    >
      <FailedContent />
    </Suspense>
  );
}
