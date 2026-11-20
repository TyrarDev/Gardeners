"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sprout, ShieldCheck } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import MobileBottomNav from "@/components/layouts/MobileBottomNav";
import UserRightNav from "@/components/layouts/UserRightNav";
import LogoutConfirmModal from "@/components/modals/LogoutConfirmModal";
import SystemAlertModal from "@/components/modals/SystemAlertModal";
import GardenersAIChatbot from "@/components/chatbot/GardenersAIChatbot";
import UserSettingsModal from "@/components/settings/UserSettingsModal";
import HeaderSearchModal from "@/components/search/HeaderSearchModal";
import MaintenanceScreen from "@/components/ui/MaintenanceScreen";
import MaintenanceAdminBanner from "@/components/ui/MaintenanceAdminBanner";
import { usePublicSettingsQuery } from "@/hooks/useSettingsQuery";
import { useAuthStore } from "@/stores/useAuthStore";

function LayoutShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: publicSettings } = usePublicSettingsQuery();
  const { user } = useAuthStore();

  const isAuthPage =
    pathname === "/auth" ||
    pathname === "/login" ||
    pathname?.startsWith("/auth/") ||
    pathname?.startsWith("/login/");

  const isCheckoutResultPage =
    pathname === "/checkout/success" ||
    pathname === "/checkout/failed";

  const isAdminPage = pathname === "/admin" || pathname?.startsWith("/admin/");
  const isAdmin =
    user?.role?.toLowerCase() === "admin" ||
    user?.role?.toLowerCase() === "quản trị viên";

  if (isAdminPage) {
    return <main className="flex-1 w-full min-h-screen">{children}</main>;
  }

  if (isCheckoutResultPage) {
    return (
      <div className="min-h-screen w-full bg-slate-50/70 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between items-center relative overflow-x-hidden selection:bg-emerald-500 selection:text-white">
        {/* Minimal dedicated checkout navigation header */}
        <header className="w-full py-3.5 px-6 sm:px-10 flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/80 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md sticky top-0 z-30">
          <Link href="/" className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <Sprout className="w-4 h-4" />
            </div>
            <span className="font-black text-base sm:text-lg tracking-tight text-zinc-900 dark:text-zinc-100">
              Gardeners
            </span>
          </Link>

          <div className="flex items-center gap-4 text-xs">
            <div className="hidden sm:flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Giao dịch an toàn &amp; Bảo mật</span>
            </div>
            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 font-semibold transition-all"
            >
              Về trang chủ
            </Link>
          </div>
        </header>

        <main className="w-full flex-1 flex flex-col justify-center items-center py-6 sm:py-8">
          {children}
        </main>

        {/* Minimal legal footer for checkout result screens */}
        <footer className="w-full py-4 px-6 sm:px-10 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 border-t border-zinc-200/60 dark:border-zinc-800/80 bg-white/40 dark:bg-zinc-900/40">
          <span>© 2026 Gardeners Vietnam. Hạt giống &amp; Nông nghiệp đô thị.</span>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Hotline hỗ trợ: <strong className="text-zinc-700 dark:text-zinc-300">1900 8888</strong></span>
            <Link href="/terms" className="hover:text-emerald-600 underline">Điều khoản</Link>
            <Link href="/privacy" className="hover:text-emerald-600 underline">Bảo mật</Link>
          </div>
        </footer>
      </div>
    );
  }

  if (isAuthPage) {
    return (
      <div className="min-h-screen w-full bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center overflow-x-hidden selection:bg-emerald-500 selection:text-white relative">
        <main className="w-full flex-1 flex flex-col justify-center items-center">
          {children}
        </main>
        {/* Minimal legal footer for auth screens */}
        <footer className="w-full py-3 px-4 sm:px-10 flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-5 text-[11px] sm:text-xs text-zinc-500 select-none z-20">
          <span>© 2026 Gardeners Vietnam. Bản quyền được bảo hộ.</span>
          <span className="hidden sm:inline text-zinc-700">•</span>
          <Link href="/" className="hover:text-emerald-400 transition-colors underline">
            Trang chủ
          </Link>
          <span className="hidden sm:inline text-zinc-700">•</span>
          <Link href="/terms" className="hover:text-emerald-400 transition-colors underline">
            Điều khoản sử dụng
          </Link>
          <span className="hidden sm:inline text-zinc-700">•</span>
          <Link href="/privacy" className="hover:text-emerald-400 transition-colors underline">
            Chính sách bảo mật
          </Link>
        </footer>
      </div>
    );
  }

  // Khi Chế độ bảo trì BẬT: Chặn khách hàng thường và hiển thị toàn màn hình bảo trì
  if (publicSettings?.maintenanceMode && !isAdmin) {
    return <MaintenanceScreen />;
  }

  return (
    <>
      {/* Cảnh báo dành riêng cho Quản trị viên khi xem website trong lúc bảo trì */}
      {publicSettings?.maintenanceMode && isAdmin && <MaintenanceAdminBanner />}
      <Header />
      <main className="flex-1 pb-20 sm:pb-24 lg:pb-0">{children}</main>
      <Footer />
      <MobileBottomNav />
      <UserRightNav />
      <LogoutConfirmModal />
      <SystemAlertModal />
      <GardenersAIChatbot />
      <UserSettingsModal />
      <HeaderSearchModal />
    </>
  );
}

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<main className="flex-1 w-full min-h-screen">{children}</main>}>
      <LayoutShellContent>{children}</LayoutShellContent>
    </Suspense>
  );
}
