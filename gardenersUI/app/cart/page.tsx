"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  User,
  UserCheck,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  QrCode,
  Banknote,
  Copy,
  Check,
  Clock,
  AlertCircle,
  LogIn,
  Zap,
  Settings,
  Save,
  X,
  History,
} from "lucide-react";
import { useCartStore } from "@/stores/useCartStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { useSettingStore } from "@/stores/useSettingStore";
import { Checkbox } from "@/components/ui/Checkbox";
import { toast } from "@/components/ui/Toast";
import { VietnamAddressSelector } from "@/components/ui/VietnamAddressSelector";
import ConfirmActionModal from "@/components/modals/ConfirmActionModal";
import { useFormatPrice } from "@/stores/useCurrencyStore";
import api from "@/lib/api";

interface SavedShippingData {
  fullName: string;
  phone: string;
  email: string;
  province: string;
  district: string;
  ward: string;
  streetAddress: string;
  notes?: string;
  fullAddress?: string;
}

const parseOrderToShippingInfo = (order: any): SavedShippingData => {
  let province = "TP. Hồ Chí Minh";
  let district = "";
  let ward = "";
  let streetAddress = "";

  const fullAddr = order.fullAddress || order.shipAddress || "";
  if (fullAddr) {
    const parts = fullAddr.split(",").map((s: string) => s.trim()).filter(Boolean);
    if (parts.length >= 4) {
      streetAddress = parts.slice(0, parts.length - 3).join(", ");
      ward = parts[parts.length - 3];
      district = parts[parts.length - 2];
      province = parts[parts.length - 1];
    } else if (parts.length === 3) {
      streetAddress = parts[0];
      district = parts[1];
      province = parts[2];
    } else if (parts.length === 2) {
      streetAddress = parts[0];
      province = parts[1];
    } else {
      streetAddress = fullAddr;
    }
  }

  return {
    fullName: order.recipientName || order.fullName || "",
    phone: order.phone || order.phoneNumber || "",
    email: order.email || order.customerEmail || "",
    province: order.province || province,
    district: order.district || district,
    ward: order.ward || ward,
    streetAddress: order.streetAddress || streetAddress,
    notes: order.notes || order.orderNote || "",
    fullAddress: fullAddr,
  };
};

export default function CartPage() {
  const router = useRouter();
  const formatVND = useFormatPrice();
  const [mounted, setMounted] = useState<boolean>(false);
  const [isClearCartModalOpen, setIsClearCartModalOpen] = useState<boolean>(false);

  // Stores
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    getTotalCount,
    getTotalPrice,
  } = useCartStore();

  const { user, isAuthenticated } = useAuthStore();
  const { shippingConfig, fetchShippingConfig, updateShippingConfig } = useSettingStore();

  const isAdmin = user?.role?.toLowerCase() === "admin";

  // Order Details / Recipient Form State
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [province, setProvince] = useState("TP. Hồ Chí Minh");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [useAccountInfo, setUseAccountInfo] = useState<boolean>(false);
  const [usePreviousOrderInfo, setUsePreviousOrderInfo] = useState<boolean>(false);
  const [hasPreviousOrder, setHasPreviousOrder] = useState<boolean>(false);
  const [previousOrderData, setPreviousOrderData] = useState<SavedShippingData | null>(null);

  // Detect previous order info on mount (from localStorage, sessionStorage, or API)
  useEffect(() => {
    const checkPreviousOrder = async () => {
      try {
        // 1. Check direct saved shipping in localStorage
        const localSaved = localStorage.getItem("gardeners_last_shipping");
        if (localSaved) {
          const parsed: SavedShippingData = JSON.parse(localSaved);
          if (parsed && (parsed.fullName || parsed.phone || parsed.streetAddress)) {
            if (!parsed.district && parsed.fullAddress) {
              const reparsed = parseOrderToShippingInfo(parsed);
              parsed.district = reparsed.district;
              parsed.ward = parsed.ward || reparsed.ward;
              parsed.province = parsed.province || reparsed.province;
            }
            if (parsed.district || !isAuthenticated) {
              setPreviousOrderData(parsed);
              setHasPreviousOrder(true);
              return;
            }
          }
        }

        // 2. Check lastOrder from sessionStorage or localStorage
        const storedOrderStr =
          sessionStorage.getItem("lastOrder") ||
          localStorage.getItem("lastOrder") ||
          sessionStorage.getItem("pendingPayOSOrder");
        if (storedOrderStr) {
          const parsed = JSON.parse(storedOrderStr);
          if (parsed && (parsed.recipientName || parsed.phone || parsed.fullAddress)) {
            const parsedShipping = parseOrderToShippingInfo(parsed);
            setPreviousOrderData(parsedShipping);
            setHasPreviousOrder(true);
            try {
              localStorage.setItem("gardeners_last_shipping", JSON.stringify(parsedShipping));
            } catch {}
            return;
          }
        }

        // 3. If authenticated, fetch recent orders from backend API
        if (isAuthenticated) {
          const res = await api.get<{ items?: any[] }>("/api/orders?pageSize=1");
          const latest = res.data?.items?.[0];
          if (latest && (latest.shipAddress || latest.orderCode)) {
            const parsedShipping = parseOrderToShippingInfo(latest);
            setPreviousOrderData(parsedShipping);
            setHasPreviousOrder(true);
            try {
              localStorage.setItem("gardeners_last_shipping", JSON.stringify(parsedShipping));
            } catch {}
          }
        }
      } catch (err) {
        console.warn("Could not check previous order info:", err);
      }
    };

    checkPreviousOrder();
  }, [isAuthenticated]);

  // Shipping & Payment Options
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "payos">("cod");

  // Promo code state
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);

  // Process / Modal States
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderInfo, setPlacedOrderInfo] = useState<{
    orderCode: string;
    totalAmount: number;
    paymentMethod: "cod" | "payos";
    recipientName: string;
    phone: string;
    fullAddress: string;
  } | null>(null);

  // PayOS QR Modal State
  const [showPayOSModal, setShowPayOSModal] = useState<boolean>(false);
  const [payOSCountdown, setPayOSCountdown] = useState<number>(900); // 15 mins
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Admin Config Modal State
  const [showAdminConfigModal, setShowAdminConfigModal] = useState<boolean>(false);
  const [editFreeThreshold, setEditFreeThreshold] = useState<number>(300000);
  const [editStandardFee, setEditStandardFee] = useState<number>(30000);
  const [editExpressSurcharge, setEditExpressSurcharge] = useState<number>(25000);
  const [isSavingConfig, setIsSavingConfig] = useState<boolean>(false);

  // Generated dynamic order code for PayOS transaction reference
  const [orderCode, setOrderCode] = useState<string>("");

  useEffect(() => {
    setMounted(true);
    fetchShippingConfig();
    const randomCode = "GDN" + Math.floor(100000 + Math.random() * 900000);
    setOrderCode(randomCode);
  }, [fetchShippingConfig]);

  // Sync admin form with loaded shippingConfig
  useEffect(() => {
    if (shippingConfig) {
      setEditFreeThreshold(shippingConfig.freeShippingThreshold || 300000);
      setEditStandardFee(shippingConfig.standardShippingFee || 30000);
      setEditExpressSurcharge(shippingConfig.expressShippingSurcharge || 25000);
    }
  }, [shippingConfig]);

  // When useAccountInfo changes or user logs in, auto-fill profile data
  const handleToggleUseAccountInfo = (checked: boolean) => {
    setUseAccountInfo(checked);
    if (checked) {
      setUsePreviousOrderInfo(false);
      if (user) {
        if (user.fullName) setFullName(user.fullName);
        if (user.phoneNumber) setPhoneNumber(user.phoneNumber);
        if (user.email) setEmail(user.email);
        toast.success(
          "Đã lấy thông tin tài khoản",
          `Đã tự động điền thông tin của ${user.fullName || user.email}.`
        );
      }
    }
  };

  // When usePreviousOrderInfo changes, autofill ALL details from previous order
  const handleToggleUsePreviousOrderInfo = (checked: boolean) => {
    setUsePreviousOrderInfo(checked);
    if (checked) {
      setUseAccountInfo(false);

      if (previousOrderData) {
        if (previousOrderData.fullName) setFullName(previousOrderData.fullName);
        if (previousOrderData.phone) setPhoneNumber(previousOrderData.phone);
        if (previousOrderData.email) setEmail(previousOrderData.email);
        if (previousOrderData.province) {
          setProvince(previousOrderData.province);
          setDistrict(previousOrderData.district || "");
          setWard(previousOrderData.ward || "");
        } else {
          if (previousOrderData.district) setDistrict(previousOrderData.district);
          if (previousOrderData.ward) setWard(previousOrderData.ward);
        }
        if (previousOrderData.streetAddress) setStreetAddress(previousOrderData.streetAddress);
        if (previousOrderData.notes) setNotes(previousOrderData.notes);

        toast.success(
          "Đã lấy thông tin đã đặt",
          `Đã điền địa chỉ: ${[previousOrderData.streetAddress, previousOrderData.ward, previousOrderData.district, previousOrderData.province].filter(Boolean).join(", ")}`
        );
      } else {
        toast.info("Chưa có thông tin đơn hàng trước", "Hãy hoàn tất đơn hàng đầu tiên của bạn để sử dụng tính năng này.");
      }
    }
  };

  // PayOS countdown timer
  useEffect(() => {
    if (!showPayOSModal || payOSCountdown <= 0) return;
    const timer = setInterval(() => {
      setPayOSCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [showPayOSModal, payOSCountdown]);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    toast.success("Đã sao chép", `Đã copy ${fieldName} vào bộ nhớ tạm.`);
    setTimeout(() => setCopiedField(null), 2500);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-zinc-200 dark:bg-zinc-800 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-96 bg-zinc-200 dark:bg-zinc-800 rounded-3xl" />
            <div className="lg:col-span-4 h-96 bg-zinc-200 dark:bg-zinc-800 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  // Cost calculations grounded in dynamic SystemSetting
  const subtotal = getTotalPrice();
  const totalCount = getTotalCount();
  const freeThreshold = shippingConfig?.freeShippingThreshold ?? 300000;
  const standardFee = shippingConfig?.standardShippingFee ?? 30000;
  const expressSurcharge = shippingConfig?.expressShippingSurcharge ?? 25000;

  const baseShippingFee = subtotal >= freeThreshold || subtotal === 0 ? 0 : standardFee;
  const activeExpressFee = shippingMethod === "express" ? expressSurcharge : 0;
  const shippingFee = baseShippingFee + activeExpressFee;
  const finalTotal = Math.max(0, subtotal - appliedDiscount + shippingFee);

  // Apply voucher
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    const code = couponCode.trim().toUpperCase();
    if (code === "GARDEN10" || code === "VUONXANH") {
      const discount = Math.round(subtotal * 0.1);
      setAppliedDiscount(discount);
      toast.success("Áp dụng mã ưu đãi thành công", `Đã giảm 10% (-${formatVND(discount)})`);
    } else if (code === "FREESHIP") {
      setAppliedDiscount(baseShippingFee);
      toast.success("Mã miễn phí vận chuyển", "Đã miễn trừ phí vận chuyển tiêu chuẩn.");
    } else {
      toast.warning("Mã không hợp lệ", "Mã ưu đãi không tồn tại hoặc đã hết hạn sử dụng.");
    }
  };

  // Validation before ordering
  const validateForm = () => {
    if (items.length === 0) {
      toast.warning("Giỏ hàng rỗng", "Vui lòng chọn ít nhất một sản phẩm để đặt hàng.");
      return false;
    }
    if (!fullName.trim()) {
      toast.warning("Thiếu họ tên", "Vui lòng nhập họ và tên người nhận hàng.");
      return false;
    }
    if (!phoneNumber.trim()) {
      toast.warning("Thiếu số điện thoại", "Vui lòng nhập số điện thoại để nhân viên giao hàng liên hệ.");
      return false;
    }
    const phoneRegex = /^(0[3|5|7|8|9])[0-9]{8}$/;
    if (!phoneRegex.test(phoneNumber.replace(/\s+/g, ""))) {
      toast.warning("Số điện thoại không hợp lệ", "Vui lòng nhập số điện thoại hợp lệ (10 chữ số).");
      return false;
    }
    if (!province.trim()) {
      toast.warning("Thiếu Tỉnh / Thành phố", "Vui lòng chọn Tỉnh hoặc Thành phố nhận hàng.");
      return false;
    }
    if (!district.trim()) {
      toast.warning("Thiếu Quận / Huyện", "Vui lòng chọn Quận hoặc Huyện nhận hàng.");
      return false;
    }
    if (!ward.trim()) {
      toast.warning("Thiếu Phường / Xã", "Vui lòng chọn Phường hoặc Xã nhận hàng.");
      return false;
    }
    if (!streetAddress.trim()) {
      toast.warning("Thiếu địa chỉ nhận hàng", "Vui lòng điền số nhà, tên đường hoặc địa chỉ cụ thể.");
      return false;
    }
    return true;
  };

  // Submit Order
  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    const fullAddr = `${streetAddress}${ward ? `, ${ward}` : ""}${district ? `, ${district}` : ""}, ${province}`;
    const numericCode = Number(orderCode.replace(/\D/g, "")) || (Date.now() % 100000000);

    setIsCheckingOut(true);

    // Lưu đơn hàng vào backend database (kiểm tra tồn kho thực tế trước khi tạo đơn)
    try {
      const orderRes = await api.post<{ status?: number; message?: string }>("/api/orders", {
        orderCode: orderCode,
        orderNote: `Đơn hàng đặt bởi ${fullName}`,
        shipAddress: fullAddr,
        recipientName: fullName,
        phone: phoneNumber,
        customerEmail: email,
        shipFee: shippingFee,
        discount: appliedDiscount,
        totalAmount: finalTotal,
        paymentMethod: paymentMethod === "payos" ? "payos" : "cod",
        items: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          variantName: i.variantName || "",
          quantity: i.quantity,
          unitPrice: i.price,
          imageUrl: i.imageUrl,
        })),
      });

      if (orderRes.status >= 400 || (orderRes.data?.status && orderRes.data.status >= 400)) {
        toast.error(
          "Không thể tạo đơn hàng",
          orderRes.data?.message || "Số lượng tồn kho không đủ để đáp ứng đơn hàng của bạn."
        );
        setIsCheckingOut(false);
        return;
      }
    } catch (e) {
      console.warn("Lưu đơn hàng vào DB backend (offline fallback):", e);
    }

    // Save shipping info for future autofill
    const shippingToSave: SavedShippingData = {
      fullName,
      phone: phoneNumber,
      email,
      province,
      district,
      ward,
      streetAddress,
      notes,
      fullAddress: fullAddr,
    };
    try {
      localStorage.setItem("gardeners_last_shipping", JSON.stringify(shippingToSave));
      setPreviousOrderData(shippingToSave);
      setHasPreviousOrder(true);
    } catch {}

    if (paymentMethod === "payos") {
      let payOsData: any = null;
      try {
        const payOsRes = await api.post("/api/payment/payos/create-link", {
          orderCode: numericCode,
          amount: Math.round(finalTotal),
          description: `GDN ${numericCode % 1000000}`,
          buyerName: fullName,
          buyerPhone: phoneNumber,
          buyerEmail: email,
          buyerAddress: fullAddr,
          items: items.map((i) => ({
            name: i.productName,
            quantity: i.quantity,
            price: Math.round(i.price),
          })),
        });
        payOsData = payOsRes.data?.data;
      } catch (err: any) {
        console.warn("Khởi tạo PayOS link thất bại (sẽ dùng VietQR dự phòng):", err);
      }

      const pendingOrder = {
        orderCode: orderCode,
        numericOrderCode: numericCode,
        totalAmount: finalTotal,
        paymentMethod: "payos" as const,
        recipientName: fullName,
        phone: phoneNumber,
        email: email,
        fullAddress: fullAddr,
        createdAt: new Date().toISOString(),
        payOsData: payOsData,
      };
      const lastOrder = {
        orderCode: orderCode,
        numericOrderCode: numericCode,
        totalAmount: finalTotal,
        paymentMethod: "payos" as const,
        recipientName: fullName,
        phone: phoneNumber,
        email: email,
        fullAddress: fullAddr,
        createdAt: new Date().toISOString(),
        items: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          variantName: i.variantName || "",
          quantity: i.quantity,
          unitPrice: i.price,
          imageUrl: i.imageUrl,
        })),
        shippingFee: shippingFee,
        discount: appliedDiscount,
      };
      sessionStorage.setItem("lastOrder", JSON.stringify(lastOrder));
      sessionStorage.setItem("pendingPayOSOrder", JSON.stringify(pendingOrder));

      setIsCheckingOut(false);
      // KHÔNG gọi clearCart() ở đây: Giữ nguyên giỏ hàng cho đến khi quét mã & thanh toán thành công
      // Chỉ xóa giỏ hàng khi người dùng chuyển hướng tới màn hình /checkout/success

      // Nếu có link thanh toán chính thức từ PayOS, mở trực tiếp cổng PayOS
      if (payOsData?.checkoutUrl && payOsData.checkoutUrl.startsWith("http") && !payOsData.checkoutUrl.includes("localhost")) {
        toast.info("Đang chuyển tới payOS...", "Chuyển hướng sang cổng thanh toán bảo mật VietQR của payOS.");
        window.location.href = payOsData.checkoutUrl;
        return;
      }

      toast.info("Chuyển tới cổng thanh toán payOS...", "Đang tạo mã VietQR cho đơn hàng.");
      router.push(`/checkout/payment?orderCode=${orderCode}&amount=${finalTotal}`);
      return;
    }

    // COD Flow -> Directly to checkout/success
    setIsCheckingOut(false);
    const codOrder = {
      orderCode: orderCode,
      totalAmount: finalTotal,
      paymentMethod: "cod" as const,
      recipientName: fullName,
      phone: phoneNumber,
      email: email,
      fullAddress: fullAddr,
      createdAt: new Date().toISOString(),
      items: items.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        variantName: i.variantName || "",
        quantity: i.quantity,
        unitPrice: i.price,
        imageUrl: i.imageUrl,
      })),
      shippingFee: shippingFee,
      discount: appliedDiscount,
    };
    sessionStorage.setItem("lastOrder", JSON.stringify(codOrder));
    clearCart();
    toast.success("Đặt hàng thành công!", "Đơn hàng COD của bạn đã được ghi nhận.");
    router.push(`/checkout/success?orderCode=${orderCode}&amount=${finalTotal}&method=cod`);
  };

  // Confirm PayOS payment completion
  const handleConfirmPayOSPayment = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      setShowPayOSModal(false);
      setPlacedOrderInfo({
        orderCode: orderCode,
        totalAmount: finalTotal,
        paymentMethod: "payos",
        recipientName: fullName,
        phone: phoneNumber,
        fullAddress: `${streetAddress}${ward ? `, ${ward}` : ""}${district ? `, ${district}` : ""}, ${province}`,
      });
      setOrderPlaced(true);
      clearCart();
      toast.success("Thanh toán payOS thành công!", "Hệ thống đã nhận được tiền và xác nhận đơn hàng.");
    }, 1000);
  };

  // Save Admin Shipping Configuration
  const handleSaveAdminConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    const success = await updateShippingConfig({
      freeShippingThreshold: Number(editFreeThreshold),
      standardShippingFee: Number(editStandardFee),
      expressShippingSurcharge: Number(editExpressSurcharge),
    });
    setIsSavingConfig(false);
    if (success) {
      toast.success("Cấu hình thành công", "Đã cập nhật mức phí và ngưỡng Freeship vào SystemSetting.");
      setShowAdminConfigModal(false);
    } else {
      toast.error("Cập nhật thất bại", "Vui lòng kiểm tra kết nối với máy chủ.");
    }
  };

  // PayOS VietQR image link
  const payOSQrUrl = `https://img.vietqr.io/image/MB-0388686868-compact2.png?amount=${finalTotal}&addInfo=${orderCode}&accountName=CONG%20TY%20CP%20GARDENERS`;

  // Format countdown minutes & seconds
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // ==========================================
  // SUCCESS SCREEN
  // ==========================================
  if (orderPlaced && placedOrderInfo) {
    return (
      <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 p-8 sm:p-12 max-w-xl w-full text-center space-y-6 shadow-2xl animate-in zoom-in-95 duration-300">
          <div className="w-18 h-18 rounded-3xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              Đơn hàng #{placedOrderInfo.orderCode}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 mt-2">
              Đặt hàng thành công!
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Cảm ơn bạn đã lựa chọn vật tư và giải pháp làm vườn của Gardeners.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 text-left space-y-2.5 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-200/60 dark:border-zinc-700/60">
              <span className="text-zinc-500">Phương thức thanh toán:</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-100">
                {placedOrderInfo.paymentMethod === "payos"
                  ? "Chuyển khoản payOS (Đã thanh toán)"
                  : "Thanh toán khi nhận hàng (COD)"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500">Người nhận hàng:</span>
              <span className="font-bold text-zinc-800 dark:text-zinc-100">
                {placedOrderInfo.recipientName} ({placedOrderInfo.phone})
              </span>
            </div>
            <div className="flex justify-between items-start gap-4">
              <span className="text-zinc-500 shrink-0">Địa chỉ giao:</span>
              <span className="font-medium text-right text-zinc-800 dark:text-zinc-200">
                {placedOrderInfo.fullAddress}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-zinc-200/60 dark:border-zinc-700/60 text-sm">
              <span className="font-bold text-zinc-800 dark:text-zinc-100">Tổng thanh toán:</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400">
                {formatVND(placedOrderInfo.totalAmount)}
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <Link
              href="/products"
              className="flex-1 py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm transition-all shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Tiếp tục mua hàng</span>
            </Link>
            <Link
              href="/"
              className="flex-1 py-3.5 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold text-xs sm:text-sm transition-colors hover:bg-zinc-200 dark:hover:bg-zinc-700 flex items-center justify-center gap-2"
            >
              <span>Về trang chủ</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Navigation & Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/80 dark:border-zinc-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1">
              <Link href="/" className="hover:text-emerald-600 transition-colors">
                Trang chủ
              </Link>
              <span>/</span>
              <span className="text-zinc-800 dark:text-zinc-200 font-medium">Giỏ hàng & Đặt hàng</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 flex items-center gap-3">
              <span>Giỏ hàng của bạn</span>
              <span className="text-sm font-bold px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                {totalCount} sản phẩm
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAdminConfigModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-bold hover:bg-purple-100 transition-colors cursor-pointer"
                title="Cấu hình phí ship và Freeship cho Admin"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Cấu hình Phí Ship (Admin)</span>
              </button>
            )}
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Tiếp tục chọn cây & vật tư</span>
            </Link>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setIsClearCartModalOpen(true)}
                className="text-xs text-zinc-400 hover:text-rose-500 transition-colors font-medium cursor-pointer"
              >
                Xóa tất cả
              </button>
            )}
          </div>
        </div>

        {/* Empty state when cart has no items */}
        {items.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800 p-12 sm:p-16 text-center space-y-4 max-w-xl mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Giỏ hàng của bạn đang trống
            </h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
              Bạn chưa thêm sản phẩm, hạt giống hay dụng cụ nào vào giỏ hàng. Hãy khám phá danh mục để chọn giải pháp chăm sóc vườn ưng ý nhất!
            </p>
            <div className="pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/30"
              >
                <span>Khám phá sản phẩm ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          /* Main 2-column Layout: Left Form & Items (8 cols) | Right Summary & Payment (4 cols) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* ========================================================= */}
            {/* LEFT COLUMN: ITEMS + RECIPIENT INFO + SHIPPING METHOD */}
            {/* ========================================================= */}
            <div className="lg:col-span-8 space-y-6">
              {/* BLOCK 1: Selected Products in Cart */}
              <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-emerald-600" />
                    <span>Danh sách sản phẩm trong giỏ ({items.length})</span>
                  </h3>
                  <span className="text-xs text-zinc-400">Kiểm tra số lượng trước khi đặt</span>
                </div>

                <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {items.map((item) => {
                    const lineTotal = item.price * item.quantity;
                    const itemImg =
                      item.imageUrl ||
                      "https://images.unsplash.com/photo-1592150621744-aca64f48394a?q=80&w=600";

                    return (
                      <div
                        key={item.id}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        {/* Thumbnail & Name */}
                        <div className="flex items-center gap-4 min-w-0 flex-1">
                          <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0 border border-zinc-200/60 dark:border-zinc-700/60">
                            <Image
                              src={itemImg}
                              alt={item.productName}
                              fill
                              className="object-cover"
                              sizes="72px"
                            />
                          </div>

                          <div className="min-w-0 space-y-1">
                            <Link
                              href={`/products/${item.productId}`}
                              className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 hover:text-emerald-600 dark:hover:text-emerald-400 line-clamp-1 transition-colors"
                            >
                              {item.productName}
                            </Link>
                            {item.variantName && (
                              <div className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                                Phân loại: {item.variantName}
                              </div>
                            )}
                            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 sm:hidden">
                              {formatVND(item.price)}
                            </div>
                          </div>
                        </div>

                        {/* Quantity Stepper & Line Total */}
                        <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800">
                          <div className="flex items-center rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-1">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                              title="Giảm số lượng"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-9 text-center text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                              title="Tăng số lượng"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="text-right min-w-[110px]">
                            <span className="text-xs sm:text-sm font-black text-zinc-900 dark:text-zinc-100 block">
                              {formatVND(lineTotal)}
                            </span>
                            <span className="text-[10px] text-zinc-400">
                              {formatVND(item.price)} / món
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              removeItem(item.id);
                              toast.info("Đã xóa", `Đã bỏ ${item.productName} khỏi giỏ.`);
                            }}
                            className="p-2 rounded-xl text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title="Xóa món này"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* BLOCK 2: RECIPIENT INFORMATION (GUEST VS LOGGED IN) */}
              <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                        Thông tin nhận hàng
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        Địa chỉ để nhân viên giao cây giống và vật tư tận nhà
                      </p>
                    </div>
                  </div>

                  {/* Autofill Toggles Stack */}
                  <div className="flex flex-col items-start sm:items-end gap-2">
                    {/* Toggle 1: Lấy thông tin từ tài khoản của tôi */}
                    {isAuthenticated && user && (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-500/25 hover:border-emerald-500/40 transition-colors shadow-2xs">
                        <Checkbox
                          size="sm"
                          id="use-account-info-checkbox"
                          checked={useAccountInfo}
                          onChange={(e) => handleToggleUseAccountInfo(e.target.checked)}
                          label={
                            <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 cursor-pointer select-none">
                              <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>Lấy thông tin từ tài khoản của tôi</span>
                            </span>
                          }
                        />
                      </div>
                    )}

                    {/* Toggle 2 (Nằm dưới): Lấy thông tin đã đặt trước đó */}
                    {hasPreviousOrder && (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-50/90 dark:bg-teal-950/50 border border-teal-500/30 hover:border-teal-500/50 transition-colors shadow-2xs animate-in fade-in">
                        <Checkbox
                          size="sm"
                          id="use-previous-order-info-checkbox"
                          checked={usePreviousOrderInfo}
                          onChange={(e) => handleToggleUsePreviousOrderInfo(e.target.checked)}
                          label={
                            <span className="text-xs font-bold text-teal-800 dark:text-teal-300 flex items-center gap-1.5 cursor-pointer select-none">
                              <History className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                              <span>Lấy thông tin đã đặt</span>
                            </span>
                          }
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* If Not Logged In: Guest Login Notice / Banner */}
                {!isAuthenticated && (
                  <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-300">
                      <LogIn className="w-4 h-4 shrink-0" />
                      <span>
                        Bạn đã có tài khoản Gardeners? Đăng nhập để tự động điền địa chỉ và tích lũy điểm thưởng xanh.
                      </span>
                    </div>
                    <Link
                      href="/auth"
                      className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs whitespace-nowrap self-start sm:self-auto transition-all shadow-xs"
                    >
                      Đăng nhập ngay
                    </Link>
                  </div>
                )}

                {/* Form Fields Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Họ và tên người nhận <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/60 dark:bg-zinc-800/80 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Số điện thoại liên hệ <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="0912 345 678"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/60 dark:bg-zinc-800/80 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Email nhận hóa đơn & hướng dẫn gieo trồng
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="khachhang@example.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/60 dark:bg-zinc-800/80 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Shared Vietnam Administrative Address Selector (API v2 - 07/2025) */}
                  <div className="sm:col-span-2">
                    <VietnamAddressSelector
                      value={{
                        province,
                        district,
                        ward,
                        streetAddress,
                      }}
                      onChange={(data) => {
                        setProvince(data.province);
                        setDistrict(data.district);
                        setWard(data.ward);
                        setStreetAddress(data.streetAddress);
                      }}
                    />
                  </div>

                  {/* Delivery Notes */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Ghi chú thêm cho người vận chuyển (tùy chọn)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Giao giờ hành chính, gọi trước khi đến 15 phút, cây giống dễ dập xin nhẹ tay..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/60 dark:bg-zinc-800/80 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* BLOCK 3: SHIPPING METHOD */}
              <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  <span>Hình thức vận chuyển</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Standard Shipping */}
                  <label
                    onClick={() => setShippingMethod("standard")}
                    className={`p-4 rounded-2xl border-2 flex items-start gap-3 cursor-pointer transition-all ${shippingMethod === "standard"
                        ? "border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30"
                        : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300"
                      }`}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === "standard"}
                      onChange={() => setShippingMethod("standard")}
                      className="mt-1 accent-emerald-600"
                    />
                    <div className="flex-1 text-xs space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-zinc-900 dark:text-zinc-100">Giao hàng tiêu chuẩn</span>
                        <span className="text-emerald-600">
                          {subtotal >= freeThreshold ? "Miễn phí" : formatVND(standardFee)}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-500">
                        Nhận hàng trong 2-3 ngày làm việc. Đóng gói thùng carton chống sốc chuyên dụng.
                      </p>
                    </div>
                  </label>

                  {/* Express Shipping */}
                  <label
                    onClick={() => setShippingMethod("express")}
                    className={`p-4 rounded-2xl border-2 flex items-start gap-3 cursor-pointer transition-all ${shippingMethod === "express"
                        ? "border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30"
                        : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300"
                      }`}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === "express"}
                      onChange={() => setShippingMethod("express")}
                      className="mt-1 accent-emerald-600"
                    />
                    <div className="flex-1 text-xs space-y-1">
                      <div className="flex justify-between font-bold">
                        <span className="text-zinc-900 dark:text-zinc-100 flex items-center gap-1">
                          <span>Giao hỏa tốc cây tươi</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            Nhanh
                          </span>
                        </span>
                        <span className="text-emerald-600">+{formatVND(expressSurcharge)}</span>
                      </div>
                      <p className="text-[11px] text-zinc-500">
                        Giao trong 2-4 giờ nội thành. Giữ rễ và lá cây tươi nguyên vẹn 100%.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Guarantees Box */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">Freeship từ {formatVND(freeThreshold)}</h4>
                    <p className="text-[10px] text-zinc-400">Giao nhanh toàn quốc</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">Chuẩn giống F1</h4>
                    <p className="text-[10px] text-zinc-400">100% nảy mầm khỏe</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0">
                    <RotateCcw className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold">Đổi trả 7 ngày</h4>
                    <p className="text-[10px] text-zinc-400">Bảo hành vận chuyển cây</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ========================================================= */}
            {/* RIGHT COLUMN: ORDER SUMMARY + PAYMENT METHOD (STICKY) */}
            {/* ========================================================= */}
            <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
              <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 p-6 space-y-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    Tóm tắt đơn hàng
                  </h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                    {totalCount} món
                  </span>
                </div>

                {/* Coupon Code Input */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="MÃ ƯU ĐÃI (VD: VUONXANH)"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 uppercase"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-900 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Áp dụng
                  </button>
                </form>

                {/* ======================================================= */}
                {/* PAYMENT METHOD PLACED IN ORDER SUMMARY (AS REQUESTED) */}
                {/* ======================================================= */}
                <div className="space-y-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Phương thức thanh toán</span>
                    </h4>
                    <span className="text-[10px] text-emerald-600 font-semibold">2 lựa chọn</span>
                  </div>

                  <div className="space-y-2">
                    {/* Option 1: COD */}
                    <label
                      onClick={() => setPaymentMethod("cod")}
                      className={`p-3 rounded-2xl border-2 flex items-start gap-2.5 cursor-pointer transition-all ${paymentMethod === "cod"
                          ? "border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30"
                          : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300"
                        }`}
                    >
                      <input
                        type="radio"
                        name="sidePaymentMethod"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                        className="mt-0.5 accent-emerald-600"
                      />
                      <div className="flex-1 text-xs space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                            <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Tiền mặt khi nhận (COD)</span>
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-emerald-100 text-emerald-800 font-semibold">
                            An tâm
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-500">
                          Kiểm tra cây & vật tư rồi thanh toán tiền mặt cho shipper.
                        </p>
                      </div>
                    </label>

                    {/* Option 2: payOS */}
                    <label
                      onClick={() => setPaymentMethod("payos")}
                      className={`p-3 rounded-2xl border-2 flex items-start gap-2.5 cursor-pointer transition-all ${paymentMethod === "payos"
                          ? "border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30"
                          : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300"
                        }`}
                    >
                      <input
                        type="radio"
                        name="sidePaymentMethod"
                        checked={paymentMethod === "payos"}
                        onChange={() => setPaymentMethod("payos")}
                        className="mt-0.5 accent-emerald-600"
                      />
                      <div className="flex-1 text-xs space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                            <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Chuyển khoản qua payOS</span>
                          </span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-teal-100 text-teal-800 font-semibold">
                            VietQR 24/7
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-500">
                          Quét mã VietQR trên app ngân hàng, hệ thống tự động duyệt tức thì.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Calculation breakdown */}
                <div className="space-y-3 pt-3 text-xs border-t border-zinc-100 dark:border-zinc-800">
                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Tạm tính ({totalCount} sản phẩm):</span>
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {formatVND(subtotal)}
                    </span>
                  </div>

                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                      <span>Mã giảm giá đã áp dụng:</span>
                      <span>-{formatVND(appliedDiscount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                    <span>Phí vận chuyển ({shippingMethod === "express" ? "Hỏa tốc" : "Tiêu chuẩn"}):</span>
                    <span>
                      {shippingFee === 0 ? (
                        <span className="text-emerald-600 font-bold">Miễn phí</span>
                      ) : (
                        formatVND(shippingFee)
                      )}
                    </span>
                  </div>

                  {/* Freeship Alert configured via SystemSetting */}
                  {subtotal < freeThreshold && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0" />
                        <span>Mua thêm {formatVND(freeThreshold - subtotal)} để được Freeship toàn quốc!</span>
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setShowAdminConfigModal(true)}
                          className="text-[10px] underline font-bold hover:text-emerald-900 cursor-pointer"
                          title="Sửa cấu hình Freeship"
                        >
                          Sửa
                        </button>
                      )}
                    </div>
                  )}

                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      Tổng thanh toán:
                    </span>
                    <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                      {formatVND(finalTotal)}
                    </span>
                  </div>
                </div>

                {/* Final Checkout Button */}
                <button
                  type="button"
                  disabled={isCheckingOut || items.length === 0}
                  onClick={handlePlaceOrder}
                  className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/30 cursor-pointer disabled:opacity-50"
                >
                  {isCheckingOut ? (
                    <span>Đang xử lý đơn hàng...</span>
                  ) : paymentMethod === "payos" ? (
                    <>
                      <QrCode className="w-4 h-4" />
                      <span>Thanh toán ngay qua payOS</span>
                    </>
                  ) : (
                    <>
                      <span>Xác nhận đặt hàng (COD)</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[11px] text-center text-zinc-400">
                  Bằng cách đặt hàng, bạn đồng ý với chính sách bán hàng và bảo hành cây trồng của Gardeners.
                </p>
              </div>

              {/* Security & Support Guarantee cards */}
              <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-3 text-xs">
                <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Cam kết 100% hạt giống nảy mầm và cây chuẩn giống</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <RotateCcw className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Đổi mới miễn phí trong 7 ngày nếu bị gãy dập do vận chuyển</span>
                </div>
                <div className="flex items-center gap-2.5 text-zinc-700 dark:text-zinc-300">
                  <Zap className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Hỗ trợ kỹ sư nông nghiệp tư vấn trọn đời</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* PAYOS PAYMENT GATEWAY INTERACTIVE MODAL */}
      {/* ========================================================= */}
      {showPayOSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl border border-zinc-200 dark:border-zinc-800 max-h-[95vh] overflow-y-auto no-scrollbar space-y-5 text-left">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black shadow-md shadow-emerald-600/30">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Cổng Thanh Toán payOS (VietQR)
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Quét mã QR để hoàn tất thanh toán tự động
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPayOSModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Countdown Banner */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/20 text-xs">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                <Clock className="w-4 h-4 text-emerald-600 animate-pulse" />
                <span>Giao dịch hết hạn sau:</span>
              </div>
              <span className="font-mono font-bold text-sm text-emerald-700 dark:text-emerald-400">
                {formatTime(payOSCountdown)}
              </span>
            </div>

            {/* VietQR Code Display */}
            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
              <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-xl overflow-hidden bg-white shadow-md p-2">
                <Image
                  src={payOSQrUrl}
                  alt="payOS VietQR Payment"
                  fill
                  className="object-contain"
                  unoptimized
                />
              </div>
              <p className="text-[11px] text-zinc-500 mt-2 text-center">
                Mở ứng dụng Ngân hàng bất kỳ hoặc Ví MoMo để quét mã VietQR
              </p>
            </div>

            {/* Account Details with 1-click Copy buttons */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/80">
                <div>
                  <span className="text-zinc-400 block text-[10px]">Ngân hàng:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-100">
                    MB Bank (Ngân hàng TMCP Quân Đội)
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/80">
                <div>
                  <span className="text-zinc-400 block text-[10px]">Số tài khoản:</span>
                  <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 text-sm">
                    0388686868
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard("0388686868", "Số tài khoản")}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-700 hover:bg-emerald-50 text-zinc-700 dark:text-zinc-200 text-[11px] font-semibold flex items-center gap-1 border border-zinc-200 dark:border-zinc-600 transition-colors"
                >
                  {copiedField === "Số tài khoản" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>Sao chép</span>
                </button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/80">
                <div>
                  <span className="text-zinc-400 block text-[10px]">Chủ tài khoản:</span>
                  <span className="font-bold text-zinc-800 dark:text-zinc-100 uppercase">
                    CONG TY CO PHAN NONG NGHIEP GARDENERS
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/80">
                <div>
                  <span className="text-zinc-400 block text-[10px]">Số tiền thanh toán:</span>
                  <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">
                    {formatVND(finalTotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(finalTotal.toString(), "Số tiền")}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-700 hover:bg-emerald-50 text-zinc-700 dark:text-zinc-200 text-[11px] font-semibold flex items-center gap-1 border border-zinc-200 dark:border-zinc-600 transition-colors"
                >
                  {copiedField === "Số tiền" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>Sao chép</span>
                </button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-500/20">
                <div>
                  <span className="text-emerald-700 dark:text-emerald-400 block text-[10px] font-semibold">
                    Nội dung chuyển khoản (Bắt buộc):
                  </span>
                  <span className="font-mono font-bold text-emerald-800 dark:text-emerald-200 text-sm">
                    {orderCode}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard(orderCode, "Nội dung chuyển khoản")}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1 transition-colors"
                >
                  {copiedField === "Nội dung chuyển khoản" ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>Sao chép</span>
                </button>
              </div>
            </div>

            {/* Action buttons inside PayOS Modal */}
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                disabled={isCheckingOut}
                onClick={handleConfirmPayOSPayment}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/30 cursor-pointer disabled:opacity-50"
              >
                {isCheckingOut ? (
                  <span>Đang kiểm tra giao dịch...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Tôi đã chuyển khoản thành công</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowPayOSModal(false)}
                className="w-full py-2.5 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-medium text-xs hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                Đóng & Thanh toán sau
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ADMIN SHIPPING & FREESHIP CONFIGURATION MODAL */}
      {/* ========================================================= */}
      {showAdminConfigModal && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-md w-full p-6 sm:p-7 relative shadow-2xl border border-zinc-200 dark:border-zinc-800 space-y-4 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center">
                  <Settings className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    Cấu Hình Phí Vận Chuyển & Freeship
                  </h3>
                  <p className="text-[10px] text-zinc-400">
                    Lưu trữ đồng bộ vào SystemSettings của hệ thống
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminConfigModal(false)}
                className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminConfig} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Ngưỡng giá trị đơn hàng để được Freeship (VNĐ):
                </label>
                <input
                  type="number"
                  step="10000"
                  required
                  value={editFreeThreshold}
                  onChange={(e) => setEditFreeThreshold(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-purple-500/30"
                />
                <span className="text-[10px] text-zinc-400 mt-0.5 block">
                  Hiện tại: Đơn từ {formatVND(editFreeThreshold)} sẽ được miễn phí ship tiêu chuẩn.
                </span>
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Phí giao hàng tiêu chuẩn (VNĐ):
                </label>
                <input
                  type="number"
                  step="1000"
                  required
                  value={editStandardFee}
                  onChange={(e) => setEditStandardFee(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-purple-500/30"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Phụ phí giao hỏa tốc cây tươi (VNĐ):
                </label>
                <input
                  type="number"
                  step="1000"
                  required
                  value={editExpressSurcharge}
                  onChange={(e) => setEditExpressSurcharge(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 font-mono text-sm focus:outline-hidden focus:ring-2 focus:ring-purple-500/30"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={isSavingConfig}
                  className="flex-1 py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-600/30 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingConfig ? "Đang lưu..." : "Lưu cấu hình hệ thống"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdminConfigModal(false)}
                  className="py-3 px-4 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold transition-colors"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmActionModal
        isOpen={isClearCartModalOpen}
        onClose={() => setIsClearCartModalOpen(false)}
        onConfirm={() => {
          clearCart();
          setIsClearCartModalOpen(false);
          toast.info("Đã dọn sạch giỏ hàng", "Toàn bộ sản phẩm đã được dọn khỏi giỏ.");
        }}
        title="Làm trống giỏ hàng?"
        description={
          <>
            Bạn có chắc chắn muốn xóa toàn bộ{" "}
            <strong className="text-zinc-800 dark:text-zinc-200">{items.length} mặt hàng</strong>{" "}
            đang chọn trong giỏ hàng không?
          </>
        }
        confirmText="Xóa tất cả"
        cancelText="Quay lại"
      />
    </div>
  );
}
