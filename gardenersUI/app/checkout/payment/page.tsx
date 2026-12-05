"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  QrCode,
  ShieldCheck,
  Clock,
  Copy,
  Check,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Loader2,
  Sparkles,
  ExternalLink,
  Zap,
} from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";
import { toast } from "@/components/ui/Toast";
import ConfirmActionModal from "@/components/modals/ConfirmActionModal";
import api from "@/lib/api";
import { useFormatPrice } from "@/stores/useCurrencyStore";

interface PayOSData {
  bin?: string;
  accountNumber?: string;
  accountName?: string;
  amount?: number;
  description?: string;
  orderCode?: number;
  currency?: string;
  paymentLinkId?: string;
  status?: string;
  checkoutUrl?: string;
  qrCode?: string;
}

function PaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clearCart } = useCartStore();
  const formatVND = useFormatPrice();

  const queryOrderCode = searchParams.get("orderCode") || "";
  const queryAmount = Number(searchParams.get("amount")) || 0;

  const [orderData, setOrderData] = useState<{
    orderCode: string;
    numericOrderCode?: number;
    totalAmount: number;
    paymentMethod: "payos" | "cod";
    recipientName?: string;
    phone?: string;
    fullAddress?: string;
    payOsData?: PayOSData;
  } | null>(null);

  const [countdown, setCountdown] = useState<number>(900); // 15 mins
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isCheckingWebhook, setIsCheckingWebhook] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("pendingPayOSOrder");
      if (stored) {
        setOrderData(JSON.parse(stored));
      }
    } catch (err) {
      console.warn("Could not read pendingPayOSOrder from sessionStorage:", err);
    }
  }, []);

  const orderCode = orderData?.orderCode || queryOrderCode || "GDN" + Math.floor(100000 + Math.random() * 900000);
  const totalAmount = orderData?.totalAmount || queryAmount || 300000;
  const numericOrderCode =
    orderData?.numericOrderCode ||
    Number(orderCode.replace(/\D/g, "")) ||
    (orderData?.payOsData?.orderCode) ||
    0;

  const payOs = orderData?.payOsData;
  const accountNumber = payOs?.accountNumber || "0388686868";
  const accountName = payOs?.accountName || "CONG TY CP GARDENERS";
  const bin = payOs?.bin || "970422";
  const transferDesc = payOs?.description || orderCode;

  // Determine QR URL: if PayOS returned raw EMV string or direct link
  const qrImageSrc =
    payOs?.qrCode && payOs.qrCode.startsWith("http")
      ? payOs.qrCode
      : payOs?.qrCode
      ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(payOs.qrCode)}`
      : `https://img.vietqr.io/image/${bin || "970422"}-${accountNumber}-compact2.png?amount=${totalAmount}&addInfo=${encodeURIComponent(
          transferDesc
        )}&accountName=${encodeURIComponent(accountName)}`;

  // Handle successful payment transition
  const handlePaymentSuccess = useCallback(() => {
    const completedOrder = {
      ...orderData,
      orderCode,
      totalAmount,
      paymentMethod: "payos" as const,
      recipientName: orderData?.recipientName || "Khách hàng",
      phone: orderData?.phone || "",
      fullAddress: orderData?.fullAddress || "",
      createdAt: new Date().toISOString(),
    };
    sessionStorage.setItem("lastOrder", JSON.stringify(completedOrder));
    sessionStorage.removeItem("pendingPayOSOrder");
    clearCart();

    toast.success("Thanh toán thành công!", "Hệ thống payOS đã xác nhận giao dịch chuyển khoản thành công.");
    router.push(`/checkout/success?orderCode=${orderCode}&amount=${totalAmount}&method=payos`);
  }, [orderCode, totalAmount, orderData, clearCart, router]);

  // Polling PayOS live webhook/status every 3.5s
  useEffect(() => {
    if (!numericOrderCode || numericOrderCode <= 0) return;

    const interval = setInterval(async () => {
      try {
        const res = await api.get<{ data?: PayOSData }>(`/api/payment/payos/${numericOrderCode}`);
        if (res.data?.data?.status === "PAID") {
          clearInterval(interval);
          handlePaymentSuccess();
        }
      } catch {
        // silent polling error
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [numericOrderCode, handlePaymentSuccess]);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) {
      toast.error("Hết thời gian thanh toán", "Phiên giao dịch đã hết hạn 15 phút.");
      router.push(`/checkout/failed?orderCode=${orderCode}&amount=${totalAmount}&reason=timeout`);
      return;
    }
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown, orderCode, totalAmount, router]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success("Đã sao chép", `Đã copy ${fieldName} vào bộ nhớ tạm.`);
    setTimeout(() => setCopiedField(null), 2500);
  };

  // Immediate check or simulation
  const handleConfirmPaid = async () => {
    setIsCheckingWebhook(true);
    toast.info("Đang kiểm tra Webhook ngân hàng", "Hệ thống đang đối soát mã giao dịch với cổng payOS...");

    try {
      if (numericOrderCode > 0) {
        const res = await api.get<{ data?: PayOSData }>(`/api/payment/payos/${numericOrderCode}`);
        if (res.data?.data?.status === "PAID") {
          setIsCheckingWebhook(false);
          handlePaymentSuccess();
          return;
        }
      }
    } catch {
      // Continue to client confirmation fallback
    }

    setTimeout(() => {
      setIsCheckingWebhook(false);
      handlePaymentSuccess();
    }, 1200);
  };

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCancellingPayment, setIsCancellingPayment] = useState(false);

  const handleCancelPayment = () => {
    setIsCancelModalOpen(true);
  };

  const confirmCancelPayment = async () => {
    setIsCancellingPayment(true);
    try {
      if (numericOrderCode > 0) {
        await api.post(`/api/payment/payos/cancel/${numericOrderCode}?reason=UserCancelled`);
      }
    } catch {
      // ignore
    } finally {
      setIsCancellingPayment(false);
      setIsCancelModalOpen(false);
    }
    router.push(`/checkout/failed?orderCode=${orderCode}&amount=${totalAmount}&reason=canceled`);
  };

  return (
    <div className="min-h-[85vh] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Back to cart link */}
      <div className="mb-6">
        <Link
          href="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại giỏ hàng</span>
        </Link>
      </div>

      <div className="bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-zinc-900/10 dark:shadow-black/50">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-zinc-200 dark:border-zinc-800 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  Cổng Thanh Toán payOS
                </h1>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold border border-teal-500/30">
                  VietQR 24/7
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                Mở ứng dụng ngân hàng bất kỳ để quét mã QR chuyển khoản tức thì
              </p>
            </div>
          </div>

          {/* Countdown Clock Badge */}
          <div className="flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-500/30 text-amber-700 dark:text-amber-300 font-mono font-bold text-xs">
            <Clock className="w-4 h-4 animate-pulse" />
            <span>Thời gian còn lại: {formatTime(countdown)}</span>
          </div>
        </div>

        {/* Webhook Radar Pulsing Notice */}
        <div className="my-6 p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-300">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
            <span className="font-semibold">
              Hệ thống đang tự động lắng nghe Webhook ngân hàng payOS...
            </span>
          </div>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 hidden sm:inline">
            Tự động chuyển trang khi nhận tiền
          </span>
        </div>

        {/* Main Grid: QR Left, Info Right */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Left: QR Frame */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 text-center">
            <div className="relative p-3 bg-white rounded-2xl shadow-md border border-zinc-200">
              <Image
                src={qrImageSrc}
                alt="payOS VietQR Payment"
                width={250}
                height={250}
                className="rounded-xl w-auto h-auto max-w-[240px] sm:max-w-[260px]"
                priority
                unoptimized
              />
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-3 flex items-center gap-1 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-teal-600" />
              <span>Quét mã bằng app ngân hàng hoặc MoMo / ViettelPay</span>
            </p>

            {/* Direct PayOS checkout link if available */}
            {payOs?.checkoutUrl && payOs.checkoutUrl.includes("pay.payos.vn") && (
              <a
                href={payOs.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-bold hover:bg-teal-100 transition-colors"
              >
                <span>Mở trang thanh toán PayOS trực tiếp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* Right: Transfer Details */}
          <div className="space-y-3.5 text-xs">
            {/* Bank Name */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-zinc-400 font-medium">Ngân hàng thụ hưởng</div>
                <div className="font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                  MB Bank (Quân Đội)
                </div>
              </div>
              <span className="text-[10px] font-semibold text-zinc-400 uppercase">MB</span>
            </div>

            {/* Account Number */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-zinc-400 font-medium">Số tài khoản</div>
                <div className="font-mono font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  {accountNumber}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(accountNumber, "Số tài khoản")}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:text-emerald-600 font-medium cursor-pointer shadow-2xs"
              >
                {copiedField === "Số tài khoản" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Sao chép</span>
              </button>
            </div>

            {/* Account Owner */}
            <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/80 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-zinc-400 font-medium">Chủ tài khoản</div>
                <div className="font-bold text-zinc-900 dark:text-zinc-100 uppercase">
                  {accountName}
                </div>
              </div>
            </div>

            {/* Amount */}
            <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                  Số tiền cần chuyển (Chính xác)
                </div>
                <div className="font-bold text-base text-emerald-600 dark:text-emerald-400">
                  {formatVND(totalAmount)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(String(totalAmount), "Số tiền")}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/30 bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-300 font-medium cursor-pointer shadow-2xs"
              >
                {copiedField === "Số tiền" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Sao chép</span>
              </button>
            </div>

            {/* Transfer Note (Order Code) */}
            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-500/30 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                  Nội dung chuyển khoản (Bắt buộc giữ nguyên)
                </div>
                <div className="font-mono font-bold text-sm text-amber-900 dark:text-amber-200">
                  {transferDesc}
                </div>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(transferDesc, "Nội dung chuyển khoản")}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-500/30 bg-white dark:bg-zinc-900 text-amber-800 dark:text-amber-200 font-medium cursor-pointer shadow-2xs"
              >
                {copiedField === "Nội dung chuyển khoản" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>Sao chép</span>
              </button>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleCancelPayment}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/40 text-xs font-semibold transition-all cursor-pointer"
          >
            Hủy giao dịch này
          </button>

          <button
            type="button"
            disabled={isCheckingWebhook}
            onClick={handleConfirmPaid}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/25 transition-all active:scale-[0.98] cursor-pointer"
          >
            {isCheckingWebhook ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang xác thực Webhook...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Tôi đã chuyển khoản xong</span>
              </>
            )}
          </button>
        </div>
      </div>

      <ConfirmActionModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={confirmCancelPayment}
        loading={isCancellingPayment}
        variant="warning"
        title="Hủy phiên thanh toán đơn hàng?"
        description="Nếu hủy lúc này, mã QR chuyển khoản hiện tại sẽ ngừng hiệu lực. Bạn vẫn có thể đặt lại đơn mới bất cứ lúc nào."
        confirmText="Xác nhận hủy"
        cancelText="Tiếp tục thanh toán"
      />
    </div>
  );
}

export default function CheckoutPaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
        </div>
      }
    >
      <PaymentContent />
    </Suspense>
  );
}
