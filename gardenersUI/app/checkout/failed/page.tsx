"use client";

import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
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
  ShoppingBag,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Package,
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

function FailedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clearCart } = useCartStore();

  const queryOrderCode = searchParams.get("orderCode") || "";
  const queryAmount = Number(searchParams.get("amount")) || 0;
  const queryReason = searchParams.get("reason") || "canceled";

  const [copied, setCopied] = useState(false);
  const [orderData, setOrderData] = useState<StoredOrder | null>(null);

  useEffect(() => {
    try {
      const stored =
        sessionStorage.getItem("pendingPayOSOrder") ||
        sessionStorage.getItem("lastOrder");
      if (stored) {
        setOrderData(JSON.parse(stored));
      }
    } catch (err) {
      console.warn("Could not read order from sessionStorage:", err);
    }
  }, []);

  const orderCode =
    orderData?.orderCode || queryOrderCode || "GDN" + Math.floor(100000 + Math.random() * 900000);
  const totalAmount = orderData?.totalAmount || queryAmount || 0;
  const items = orderData?.items || [];
  const shippingFee = orderData?.shippingFee ?? 0;
  const discount = orderData?.discount ?? 0;
  const recipientName = orderData?.recipientName || "Khách hàng";
  const phone = orderData?.phone;
  const fullAddress = orderData?.fullAddress;

  const reasonText =
    {
      canceled: "Giao dịch đã bị hủy bởi người dùng.",
      timeout: "Hết thời gian hiệu lực của phiên quét mã (15 phút).",
      failed: "Ngân hàng từ chối giao dịch hoặc đường truyền gián đoạn.",
    }[queryReason] || "Giao dịch chuyển khoản qua payOS chưa hoàn tất.";

  const handleCopyCode = () => {
    navigator.clipboard.writeText(orderCode);
    setCopied(true);
    toast.success("Đã sao chép!", `Mã đơn hàng: ${orderCode}`);
    setTimeout(() => setCopied(false), 2000);
  };

  // Convert to COD handler: save order as COD and redirect to success
  const handleSwitchToCOD = () => {
    const codOrder: StoredOrder = {
      ...(orderData || { orderCode, totalAmount, paymentMethod: "cod" }),
      orderCode,
      totalAmount,
      paymentMethod: "cod",
      recipientName,
      phone,
      fullAddress,
      createdAt: new Date().toISOString(),
    };
    sessionStorage.setItem("lastOrder", JSON.stringify(codOrder));
    sessionStorage.removeItem("pendingPayOSOrder");
    clearCart();
    toast.success("Đã chuyển sang COD!", "Đơn hàng của bạn sẽ được thanh toán bằng tiền mặt khi nhận hàng.");
    router.push(`/checkout/success?orderCode=${orderCode}&amount=${totalAmount}&method=cod`);
  };

  // Left Column Extra Content: Explanation & Security Guarantee
  const leftExtraContent = (
    <div className="space-y-4">
      {/* Reassurance Banner */}
      <div className="p-4.5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/25 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-sm text-amber-900 dark:text-amber-100">
            Tài khoản ngân hàng của bạn chưa bị trừ tiền
          </p>
          <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed text-[11px]">
            Phiên thanh toán bị gián đoạn hoặc bạn đã đóng cửa sổ quét mã. Bạn hoàn toàn có thể quét lại mã VietQR mới hoặc chuyển sang thanh toán COD ngay dưới đây.
          </p>
        </div>
      </div>

      {/* Suggested Steps */}
      <div className="p-4.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-300 space-y-2">
        <div className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-emerald-600" />
          <span>Lựa chọn giải pháp tiếp theo</span>
        </div>
        <ul className="space-y-1.5 pl-1 text-[11px] leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="text-emerald-600 font-bold">•</span>
            <span>
              <strong>Thử thanh toán lại:</strong> Tạo mã QR VietQR mới để thanh toán nhanh qua ứng dụng ngân hàng.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-600 font-bold">•</span>
            <span>
              <strong>Đổi sang COD:</strong> Nhận cây giống và kiểm tra hàng tận tay trước khi trả tiền cho shipper.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-zinc-400 font-bold">•</span>
            <span>
              Nếu bạn đã chuyển tiền nhưng đơn chưa ghi nhận, gọi ngay Hotline <strong>1900 8888</strong> để nhân viên kích hoạt đơn lập tức.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );

  return (
    <StatusResultCard
      status="failed"
      wide={true}
      badgeText="Thanh toán chưa hoàn tất • Chưa trừ tiền"
      badgeIcon={<AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
      icon={<XCircle className="w-8 h-8 sm:w-10 sm:h-10 text-white" />}
      title="Thanh toán chưa thành công"
      description="Giao dịch thanh toán trực tuyến qua payOS chưa hoàn tất. Đừng lo lắng, số tiền trong tài khoản của bạn chưa bị khấu trừ."
      leftExtra={leftExtraContent}
      primaryAction={{
        label: "Thử thanh toán lại",
        href: `/checkout/payment?orderCode=${orderCode}&amount=${totalAmount}`,
        icon: <RotateCcw className="w-5 h-5" />,
      }}
      secondaryAction={{
        label: "Đổi sang COD (Nhận hàng trả tiền)",
        onClick: handleSwitchToCOD,
        icon: <Banknote className="w-5 h-5" />,
      }}
      tertiaryAction={{
        label: "Quay về giỏ hàng",
        href: "/cart",
        icon: <ShoppingBag className="w-4 h-4" />,
      }}
    >
      {/* Right Column: Order Details & Unpaid Amount */}
      <div className="rounded-2xl bg-zinc-50/90 dark:bg-zinc-800/70 border border-zinc-200/90 dark:border-zinc-700/80 p-5 sm:p-6 text-xs text-zinc-700 dark:text-zinc-300 space-y-4 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-zinc-200/70 dark:border-zinc-700/70">
          <div className="flex items-center gap-2 font-bold text-zinc-900 dark:text-zinc-100 text-sm">
            <FileText className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>Đơn hàng đang chờ xử lý</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-500/20">
            Chưa thanh toán
          </span>
        </div>

        {/* Order Reference */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200/60 dark:border-zinc-700/60">
          <span className="font-medium text-zinc-500">Mã giao dịch:</span>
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

        {/* Reason */}
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200/60 dark:border-zinc-700/60">
          <span className="font-medium text-zinc-500">Lý do:</span>
          <span className="font-semibold text-rose-600 dark:text-rose-400 text-right">
            {reasonText}
          </span>
        </div>

        {/* Products List (if present) */}
        {items.length > 0 && (
          <div className="space-y-2.5 pb-3 border-b border-zinc-200/60 dark:border-zinc-700/60">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 text-[11px] uppercase tracking-wider text-zinc-400">
              Sản phẩm trong đơn ({items.length})
            </div>
            <div className="max-h-40 overflow-y-auto space-y-2 pr-1 divide-y divide-zinc-100 dark:divide-zinc-800">
              {items.map((item, idx) => {
                const itemPrice = item.price ?? item.unitPrice ?? 0;
                const itemImg = item.image ?? item.imageUrl;
                return (
                  <div key={idx} className="flex items-center justify-between gap-3 pt-2 first:pt-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {itemImg ? (
                        <div className="w-8 h-8 rounded-lg overflow-hidden relative shrink-0 border border-zinc-200 dark:border-zinc-700 bg-white">
                          <Image
                            src={itemImg}
                            alt={item.productName}
                            fill
                            className="object-cover"
                            sizes="32px"
                          />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0 text-zinc-500">
                          <Package className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <p className="font-medium text-zinc-800 dark:text-zinc-200 truncate leading-tight">
                        {item.productName}
                      </p>
                    </div>
                    <span className="font-mono text-zinc-600 dark:text-zinc-400 shrink-0">
                      {formatVND(itemPrice * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Total Amount Due */}
        <div className="pt-2 flex items-center justify-between">
          <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Số tiền cần thanh toán:</span>
          <span className="font-black text-xl text-rose-600 dark:text-rose-400 font-mono">
            {formatVND(totalAmount)}
          </span>
        </div>

        {/* Support Hotline Tip */}
        <div className="mt-3 p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
            <span>Tổng đài CSKH Gardeners:</span>
          </span>
          <strong className="text-zinc-900 dark:text-zinc-100 font-mono text-xs">1900 8888</strong>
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
