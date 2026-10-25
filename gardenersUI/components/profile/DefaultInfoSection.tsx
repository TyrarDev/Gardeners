"use client";

import React from "react";
import { ShieldCheck, Lock } from "lucide-react";
import { UserProfile } from "@/types/auth";

interface DefaultInfoSectionProps {
  user: UserProfile | null;
}

export default function DefaultInfoSection({ user }: DefaultInfoSectionProps) {
  return (
    <section>
      {/* Section Header */}
      <div className="mb-3.5">
        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Thông tin mặc định
        </h3>
        <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-0.5">
          Đây là các thông tin mặc định của bạn, không thể thay đổi.
        </p>
      </div>

      {/* Rows Container Card */}
      <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-xs divide-y divide-zinc-100 dark:divide-zinc-800/80 overflow-hidden">
        {/* Email Row */}
        <div className="flex items-center justify-between p-4 sm:p-5">
          <div className="space-y-1 pr-4 min-w-0">
            <span className="block text-xs font-medium text-zinc-400 dark:text-zinc-500">
              Địa chỉ Email
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {user?.email || "camtien.nguyen@example.com"}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Đã xác minh</span>
              </span>
            </div>
          </div>
          <div className="text-zinc-300 dark:text-zinc-600 p-1">
            <Lock className="w-4 h-4" />
          </div>
        </div>

        {/* Role Row */}
        <div className="flex items-center justify-between p-4 sm:p-5">
          <div className="space-y-1 pr-4 min-w-0">
            <span className="block text-xs font-medium text-zinc-400 dark:text-zinc-500">
              Cấp bậc & Vai trò
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {user?.role === "Admin" ? "Quản trị viên hệ thống" : "Khách hàng thân thiết"}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[10px] font-black uppercase text-blue-700 dark:text-blue-300">
                {user?.role || "CUSTOMER"}
              </span>
            </div>
          </div>
          <div className="text-zinc-300 dark:text-zinc-600 p-1">
            <Lock className="w-4 h-4" />
          </div>
        </div>

        {/* Registered Date Row */}
        <div className="flex items-center justify-between p-4 sm:p-5">
          <div className="space-y-1 pr-4 min-w-0">
            <span className="block text-xs font-medium text-zinc-400 dark:text-zinc-500">
              Thời gian khởi tạo
            </span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              11 Tháng 10, 2026
            </span>
          </div>
          <div className="text-zinc-300 dark:text-zinc-600 p-1">
            <Lock className="w-4 h-4" />
          </div>
        </div>
      </div>
    </section>
  );
}
