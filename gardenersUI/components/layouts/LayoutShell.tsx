"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import MobileBottomNav from "@/components/layouts/MobileBottomNav";
import UserRightNav from "@/components/layouts/UserRightNav";
import LogoutConfirmModal from "@/components/modals/LogoutConfirmModal";
import GardenersAIChatbot from "@/components/chatbot/GardenersAIChatbot";

function LayoutShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isAuthPage =
    pathname === "/auth" ||
    pathname === "/login" ||
    pathname?.startsWith("/auth/") ||
    pathname?.startsWith("/login/");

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

  return (
    <>
      <Header />
      <main className="flex-1 pb-20 sm:pb-24 lg:pb-0">{children}</main>
      <Footer />
      <MobileBottomNav />
      <UserRightNav />
      <LogoutConfirmModal />
      <GardenersAIChatbot />
    </>
  );
}

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main className="flex-1 pb-20 sm:pb-24 lg:pb-0">{children}</main>
          <Footer />
        </>
      }
    >
      <LayoutShellContent>{children}</LayoutShellContent>
    </Suspense>
  );
}
