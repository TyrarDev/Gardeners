"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Code2, Lock } from "lucide-react";
import Header from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import AdminDeveloperView from "@/components/admin/views/AdminDeveloperView";
import { usePublicSettingsQuery } from "@/hooks/useSettingsQuery";

export default function DevelopersPage() {
  const { data: publicSettings, isLoading } = usePublicSettingsQuery();
  const enabled = Boolean(publicSettings?.developerModeEnabled);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang chủ</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 text-xs font-bold">
            <Code2 className="w-3.5 h-3.5" />
            <span>Gardeners Open API Portal</span>
          </span>
        </div>

        {isLoading ? (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-12 text-center text-sm text-zinc-500">
            Đang tải tài liệu Public API...
          </div>
        ) : enabled ? (
          <AdminDeveloperView isAdminView={false} />
        ) : (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-10 sm:p-14 text-center space-y-4 max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Cổng Nhà phát triển hiện đang tắt
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Quản trị viên chưa bật chế độ Nhà phát triển (Developer Mode) cho người dùng bên ngoài. Vui lòng quay lại sau hoặc liên hệ quản trị viên.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition-colors"
            >
              Về trang chủ
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
