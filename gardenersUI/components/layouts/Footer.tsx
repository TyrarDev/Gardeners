"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSettingStore } from "@/stores/useSettingStore";
import { usePublicSettingsQuery } from "@/hooks/useSettingsQuery";
import {
  Sprout,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headphones,
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Send,
  Code2,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { useAuthStore } from "@/stores/useAuthStore";
import { canAccessAdminPortal } from "@/lib/permissions";

const Footer: React.FC = () => {
  const pathname = usePathname();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // Lấy thông tin công ty/thương hiệu động từ useSettingStore (bảng SystemSettings)
  const { companyInfo, fetchCompanyInfo } = useSettingStore();
  const { user, isAuthenticated } = useAuthStore();
  const { data: publicSettings } = usePublicSettingsQuery();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const developerModeEnabled = mounted && Boolean(publicSettings?.developerModeEnabled);
  const isAdmin = mounted && isAuthenticated && canAccessAdminPortal(user);

  useEffect(() => {
    fetchCompanyInfo();
  }, [fetchCompanyInfo]);

  // ========================================================
  // E-COMMERCE FOOTER (CHO WEBSITE)
  // ========================================================
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) {
      toast.error("Vui lòng nhập địa chỉ email của bạn.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail.trim())) {
      toast.error("Địa chỉ email không đúng định dạng.");
      return;
    }

    setSubscribed(true);
    toast.success(
      "Đăng ký thành công!",
      "Mã giảm giá 10% đã được gửi tới email của bạn. Chào mừng bạn đến với Gardeners!"
    );
    setNewsletterEmail("");
  };

  return (
    <footer className="w-full bg-zinc-900 text-zinc-300 border-t border-zinc-800 transition-colors">
      {/* ---------------------------------------------------- */}
      {/* SECTION 1: VALUE PROPOSITION BANNER (4 CAM KẾT VÀNG) */}
      {/* ---------------------------------------------------- */}
      <div className="border-b border-zinc-800/80 bg-zinc-950/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400 shrink-0 shadow-xs">
                <Truck className="w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-100">Giao hàng toàn quốc</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Miễn phí vận chuyển từ 300.000đ</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400 shrink-0 shadow-xs">
                <ShieldCheck className="w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-100">100% Nguồn gốc F1</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Cam kết tỷ lệ nảy mầm trên 85%</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400 shrink-0 shadow-xs">
                <RotateCcw className="w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-100">Đổi trả trong 7 ngày</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Hoàn tiền 100% nếu sản phẩm lỗi</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/60 flex items-center justify-center text-emerald-400 shrink-0 shadow-xs">
                <Headphones className="w-6 h-6 stroke-[2]" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-zinc-100">Tư vấn kỹ thuật 24/7</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Hotline miễn phí: {companyInfo.hotline}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* SECTION 2: MAIN MULTI-COLUMN CONTENT */}
      {/* ---------------------------------------------------- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* CỘT 1: THƯƠNG HIỆU & THÔNG TIN LIÊN HỆ (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center text-zinc-950 shadow-md shadow-emerald-950/30 group-hover:scale-105 transition-transform">
                <Sprout className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-white">
                  {companyInfo.brandName || "Gardeners"}
                </span>
                <span className="block text-[10px] tracking-widest uppercase font-semibold text-emerald-400">
                  {companyInfo.brandTagline || "Nông Nghiệp Xanh"}
                </span>
              </div>
            </Link>

            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              {companyInfo.description}
            </p>

            <div className="space-y-2.5 pt-2 text-xs text-zinc-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{companyInfo.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Hotline tư vấn:{" "}
                  <a
                    href={`tel:${companyInfo.hotline.replace(/\s/g, "")}`}
                    className="font-bold text-white hover:text-emerald-400 transition-colors"
                  >
                    {companyInfo.hotline}
                  </a>{" "}
                  ({companyInfo.hotlineHours || "08:00 - 21:00"})
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Hộp thư:{" "}
                  <a
                    href={`mailto:${companyInfo.email}`}
                    className="hover:text-emerald-400 transition-colors"
                  >
                    {companyInfo.email}
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Mở cửa: {companyInfo.openingHours}</span>
              </div>
            </div>
          </div>

          {/* CỘT 2: DANH MỤC SẢN PHẨM (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Danh mục sản phẩm
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/categories" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Hạt giống rau củ F1
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Hạt giống hoa & cỏ cảnh
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Đất sạch & Giá thể Namix
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Phân trùn quế & hữu cơ
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Chậu nhựa thông minh
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Dụng cụ & Kéo làm vườn
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Chế phẩm sinh học vi sinh
                </Link>
              </li>
            </ul>
          </div>

          {/* CỘT 3: HỖ TRỢ KHÁCH HÀNG (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Hỗ trợ khách hàng
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/guide" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Hướng dẫn đặt hàng
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Tra cứu tình trạng đơn
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Chính sách vận chuyển
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Chính sách đổi trả & hoàn tiền
                </Link>
              </li>
              <li>
                <Link href="/payment-methods" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Phương thức thanh toán
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Câu hỏi thường gặp (FAQ)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Gửi yêu cầu hỗ trợ
                </Link>
              </li>
            </ul>
          </div>

          {/* CỘT 4: VỀ CHÚNG TÔI (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Về Gardeners
            </h3>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li>
                <Link href="/about" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Câu chuyện thương hiệu
                </Link>
              </li>
              <li>
                <Link href="/stores" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Vườn ươm & Showroom
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Cẩm nang gieo trồng
                </Link>
              </li>
              <li>
                <Link href="/loyalty" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Chương trình Khách hàng thân thiết
                </Link>
              </li>
              <li>
                <Link href="/partner" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Hợp tác đại lý & Nhà vườn
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-emerald-400 transition-colors hover:translate-x-1 inline-block">
                  Tuyển dụng nhân sự
                </Link>
              </li>
              {developerModeEnabled && (
                <li>
                  <Link
                    href="/developers"
                    className="hover:text-indigo-400 text-indigo-300 hover:translate-x-1 inline-flex items-center gap-1.5 transition-colors font-semibold"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Cổng Nhà phát triển (Public API)</span>
                  </Link>
                </li>
              )}
              {isAdmin && (
                <li>
                  <Link
                    href="/admin"
                    className="hover:text-emerald-400 text-amber-300 hover:translate-x-1 inline-flex items-center gap-1.5 transition-colors font-semibold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Cổng Quản trị viên (Admin)</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* CỘT 5: ĐĂNG KÝ NHẬN TIN & KHUYẾN MÃI (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Ưu đãi & Bản tin
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Nhận voucher giảm <span className="font-bold text-emerald-400">10%</span> cho đơn đầu tiên và mẹo chăm cây mỗi tuần.
            </p>

            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Nhập email của bạn..."
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-zinc-800/90 border border-zinc-700/80 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
                <button
                  type="submit"
                  title="Đăng ký nhận tin"
                  className="absolute right-1 top-1 h-8 w-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>

            {/* Social media icons */}
            <div className="pt-2">
              <span className="text-[11px] font-semibold text-zinc-400 block mb-2">
                Kết nối với Gardeners
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook Gardeners"
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-[#1877F2] text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer hover:scale-110"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                <a
                  href="https://zalo.me"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Zalo Official"
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-[#0068FF] text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer hover:scale-110 font-bold text-xs"
                >
                  Z
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube Gardeners"
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-[#FF0000] text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer hover:scale-110"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TikTok Gardeners"
                  className="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer hover:scale-110 font-bold text-xs"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.47 6.27 6.27 0 0 0 1.87-4.47V8.71a8.16 8.16 0 0 0 4.9 1.63v-3.65h-1z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* SECTION 3: PAYMENT BADGES & CERTIFICATIONS */}
      {/* ---------------------------------------------------- */}
      <div className="border-t border-zinc-800/80 bg-zinc-950/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-zinc-400">
            <span className="font-medium text-zinc-300">Phương thức thanh toán:</span>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] font-semibold text-zinc-300">
                COD Tiền mặt
              </span>
              <span className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] font-semibold text-blue-400">
                VNPAY-QR
              </span>
              <span className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] font-semibold text-pink-400">
                Ví MoMo
              </span>
              <span className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] font-semibold text-blue-500">
                ZaloPay
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/40 text-[11px] text-emerald-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Chứng nhận nông nghiệp sạch</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-950/60 border border-blue-800/40 text-[11px] text-blue-400 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Đã thông báo Bộ Công Thương</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------- */}
      {/* SECTION 4: COPYRIGHT BAR */}
      {/* ---------------------------------------------------- */}
      <div className="border-t border-zinc-800 bg-zinc-950 py-4 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <p>© 2026 Gardeners Vietnam. Tất cả quyền được bảo lưu.</p>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/terms" className="hover:text-zinc-300 transition-colors">
              Điều khoản dịch vụ
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-zinc-300 transition-colors">
              Chính sách bảo mật
            </Link>
            <span>•</span>
            <Link href="/shipping-policy" className="hover:text-zinc-300 transition-colors">
              Quy chế hoạt động
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
