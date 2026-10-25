"use client";

import React, { useEffect } from "react";
import { ShieldCheck, ShieldAlert, Lock, Unlock, Clock, Sparkles } from "lucide-react";
import { useSecuritySessionStore } from "@/stores/useSecuritySessionStore";

export default function SecuritySessionBanner() {
  const {
    isActive,
    remainingMinutes,
    checkStatus,
    lockSession,
    openModalManually,
  } = useSecuritySessionStore();

  useEffect(() => {
    checkStatus();
    // Refresh remaining minutes every minute
    const interval = setInterval(() => {
      checkStatus();
    }, 60000);
    return () => clearInterval(interval);
  }, [checkStatus]);

  if (isActive) {
    return (
      <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50/50 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-emerald-950/20 border border-emerald-200/90 dark:border-emerald-800/60 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/20 shrink-0">
            <Unlock className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white dark:border-zinc-900 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                Phiên bảo mật 60 phút đang mở
              </h4>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-200/80 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Còn {remainingMinutes > 0 ? `${remainingMinutes} phút` : "dưới 1 phút"}
              </span>
            </div>
            <p className="text-xs text-emerald-700/90 dark:text-emerald-400/90 mt-0.5">
              Bạn có thể tự do thay đổi mật khẩu, bật 2FA hoặc sửa thông tin mà không cần nhập lại mã OTP.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => lockSession()}
          className="self-end sm:self-center px-3.5 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <Lock className="w-3.5 h-3.5" />
          Khóa phiên ngay
        </button>
      </div>
    );
  }

  return (
    <div className="mb-6 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-zinc-200/70 dark:bg-zinc-700/60 text-zinc-600 dark:text-zinc-300 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
          <ShieldAlert className="w-5 h-5 text-amber-500" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              Cơ chế bảo mật 2 lớp qua Email
            </h4>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Phiên 60 phút
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Khi đổi mật khẩu, bật 2FA hoặc sửa thông tin, bạn sẽ cần nhập mã OTP từ email. Sau khi xác nhận có 60 phút để thao tác.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => openModalManually("Mở phiên bảo mật tài khoản")}
        className="self-end sm:self-center px-3.5 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        Xác thực ngay
      </button>
    </div>
  );
}
