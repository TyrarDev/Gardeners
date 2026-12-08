"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  KeyRound,
  Fingerprint,
  RotateCw,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { useGetLoginMethods } from "@/hooks/useLoginMethodsQuery";
import PasskeyManager from "./login-methods/PasskeyManager";
import SocialAccountsManager from "./login-methods/SocialAccountsManager";

export default function LoginMethodsTab() {
  const { data, isLoading, isError, refetch, isFetching } = useGetLoginMethods();

  const passkeysCount = data?.passkeys?.length || 0;
  const linkedSocialsCount =
    (data?.google?.isLinked ? 1 : 0) +
    (data?.facebook?.isLinked ? 1 : 0) +
    (data?.zalo?.isLinked ? 1 : 0);
  const hasPassword = data?.hasPassword ?? true;

  const [isPasskeyEnabled, setIsPasskeyEnabled] = React.useState<boolean>(false);

  React.useEffect(() => {
    const readState = () => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("gardeners_passkey_enabled");
        setIsPasskeyEnabled(stored === "true");
      }
    };
    readState();

    const handleCustomChange = (e: Event) => {
      const customEvent = e as CustomEvent<{ enabled: boolean }>;
      if (customEvent?.detail?.enabled !== undefined) {
        setIsPasskeyEnabled(customEvent.detail.enabled);
      } else {
        readState();
      }
    };

    window.addEventListener("gardeners_passkey_status_changed", handleCustomChange);
    window.addEventListener("storage", readState);
    return () => {
      window.removeEventListener("gardeners_passkey_status_changed", handleCustomChange);
      window.removeEventListener("storage", readState);
    };
  }, [passkeysCount]);

  const totalActive =
    (hasPassword ? 1 : 0) +
    linkedSocialsCount +
    (isPasskeyEnabled && passkeysCount > 0 ? passkeysCount : 0);

  return (
    <div className="space-y-8 select-none">
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              Phương thức đăng nhập & mạng xã hội
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 rounded-full">
              Bảo mật 2.0
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">
            Thiết lập khóa sinh trắc học Passkey (Touch ID, Windows Hello) và liên kết tài khoản Google, Facebook, Zalo để đăng nhập nhanh chóng và an toàn.
          </p>
        </div>

        {/* Refresh button */}
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 transition-all cursor-pointer shadow-xs shrink-0 self-start sm:self-center active:scale-95 disabled:opacity-50"
        >
          <RotateCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-emerald-600" : ""}`} />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Active Methods */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center gap-4 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 ring-1 ring-emerald-500/20">
            <KeyRound className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              Phương thức đăng nhập
            </p>
            <p className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
              {totalActive} đang kích hoạt
            </p>
          </div>
        </div>

        {/* Passkeys active */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center gap-4 shadow-xs">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ring-1 transition-colors ${
              isPasskeyEnabled && passkeysCount > 0
                ? "bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 ring-teal-500/20"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 ring-zinc-300/40 dark:ring-zinc-700/60"
            }`}
          >
            <Fingerprint className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate">
                Khóa Passkey phần cứng
              </p>
              <span
                className={`px-2 py-0.5 text-[10px] font-semibold rounded-md whitespace-nowrap shrink-0 ${
                  isPasskeyEnabled
                    ? "bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300 border border-teal-500/20"
                    : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                }`}
              >
                {isPasskeyEnabled ? "Đang bật" : "Đang tắt"}
              </span>
            </div>
            <p className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
              {passkeysCount} thiết bị
            </p>
          </div>
        </div>

        {/* Security Health */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center gap-4 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 ring-1 ring-indigo-500/20">
            <ShieldCheck className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              Mức độ an toàn
            </p>
            <p className="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 flex items-center gap-1.5">
              <span>{totalActive >= 2 ? "Tuyệt đối an toàn" : "Khá tốt"}</span>
              <Sparkles className="w-4 h-4 text-emerald-500" />
            </p>
          </div>
        </div>
      </div>

      {isError && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
            <p className="font-semibold">Không thể đồng bộ dữ liệu với máy chủ</p>
            <p className="mt-0.5 text-xs text-amber-700/80 dark:text-amber-300/80">
              Vui lòng kiểm tra kết nối mạng hoặc thử làm mới lại trang.
            </p>
          </div>
        </div>
      )}

      {/* 1. Passkey Biometric Management Section */}
      <PasskeyManager
        passkeys={data?.passkeys || []}
        isLoading={isLoading}
      />

      {/* 2. Social Accounts Linking Section */}
      <SocialAccountsManager
        google={data?.google || { isLinked: false }}
        facebook={data?.facebook || { isLinked: false }}
        zalo={data?.zalo || { isLinked: false }}
        hasPassword={hasPassword}
        totalActiveMethods={totalActive}
      />
    </div>
  );
}
