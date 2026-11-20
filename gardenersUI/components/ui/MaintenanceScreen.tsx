"use client";

import React from "react";
import Link from "next/link";
import {
  Wrench,
  Sprout,
  RotateCcw,
  PhoneCall,
  Mail,
  ShieldCheck,
  Lock,
  Sparkles,
} from "lucide-react";

export default function MaintenanceScreen() {
  const handleReload = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between items-center p-4 sm:p-6 select-none relative overflow-hidden">
      {/* Background botanical decorations */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-500/10 dark:bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header / Logo */}
      <header className="w-full max-w-5xl flex items-center justify-between py-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-tight text-emerald-800 dark:text-emerald-300">
                Gardeners
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 uppercase">
                Shop
              </span>
            </div>
            <p className="text-[10px] text-zinc-400">Nông nghiệp đô thị xanh</p>
          </div>
        </div>

        <Link
          href="/auth"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 transition-colors shadow-2xs"
        >
          <Lock className="w-3.5 h-3.5 text-zinc-400" />
          <span>Khu vực Quản trị</span>
        </Link>
      </header>

      {/* Center Main Card */}
      <main className="w-full max-w-xl mx-auto my-auto py-8">
        <div className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-xl text-center space-y-6 relative overflow-hidden">
          {/* Top colored accent line */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500" />

          {/* Animated Icon badge */}
          <div className="relative mx-auto w-20 h-20 sm:w-24 sm:h-24">
            <div className="absolute inset-0 rounded-3xl bg-amber-500/20 dark:bg-amber-500/10 animate-ping opacity-50" />
            <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Wrench className="w-9 h-9 sm:w-11 sm:h-11 animate-pulse" />
            </div>
          </div>

          {/* Status badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 text-xs font-bold shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            <span>Hệ thống đang bảo trì định kỳ</span>
          </div>

          {/* Headings */}
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight leading-tight">
              Chúng tôi đang nâng cấp hệ thống
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-md mx-auto">
              Gardeners đang tạm thời gián đoạn dịch vụ để nâng cấp hạ tầng máy chủ và tối ưu hóa trải nghiệm mua sắm vật tư nông nghiệp. Hệ thống sẽ sớm mở lại phục vụ bạn trong ít phút nữa!
            </p>
          </div>

          {/* Contact Support Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-left">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-400 uppercase font-bold tracking-wider">
                  Hotline hỗ trợ 24/7
                </p>
                <p className="text-xs sm:text-sm font-extrabold text-zinc-800 dark:text-zinc-100">
                  1900 8888
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-400 uppercase font-bold tracking-wider">
                  Email CSKH
                </p>
                <p className="text-xs sm:text-sm font-extrabold text-zinc-800 dark:text-zinc-100 truncate">
                  hotro@gardeners.vn
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReload}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-700/20 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Kiểm tra lại trạng thái</span>
            </button>
            <Link
              href="/admin"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Quản trị viên</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-5xl py-4 text-center text-xs text-zinc-400 border-t border-zinc-200/60 dark:border-zinc-800/60">
        <span>© 2026 Gardeners Vietnam. Hệ sinh thái Nông nghiệp đô thị xanh.</span>
      </footer>
    </div>
  );
}

