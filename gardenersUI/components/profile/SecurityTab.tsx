"use client";

import React, { useState, useEffect } from "react";
import { KeyRound, ShieldCheck, Lock, Eye, EyeOff, LogOut, RotateCw } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import { AuthResult, ChangePasswordPayload } from "@/types";
import { useSecuritySessionStore } from "@/stores/useSecuritySessionStore";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePublicSettingsQuery } from "@/hooks/useSettingsQuery";
import SecuritySessionBanner from "./SecuritySessionBanner";

export default function SecurityTab() {
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [revokeOtherDevices, setRevokeOtherDevices] = useState(true);
  const { data: publicSettings } = usePublicSettingsQuery();
  const minPasswordLength =
    typeof publicSettings?.minPasswordLength === "number" && publicSettings.minPasswordLength >= 6
      ? publicSettings.minPasswordLength
      : 8;
  const requireStrongPassword = publicSettings?.requireStrongPassword ?? true;

  useEffect(() => {
    if (typeof publicSettings?.revokeSessionsOnPasswordChange === "boolean") {
      setRevokeOtherDevices(publicSettings.revokeSessionsOnPasswordChange);
    }
  }, [publicSettings?.revokeSessionsOnPasswordChange]);

  const user = useAuthStore((state) => state.user);
  const updateUserProfile = useAuthStore((state) => state.updateUserProfile);
  const requireVerification = useSecuritySessionStore((state) => state.requireVerification);

  const [twoStepEnabled, setTwoStepEnabled] = useState(user?.twoStep || false);

  useEffect(() => {
    if (user?.twoStep !== undefined) {
      setTwoStepEnabled(user.twoStep);
    }
  }, [user?.twoStep]);

  const queryClient = useQueryClient();

  // TanStack Query Mutation đổi mật khẩu
  const changePasswordMutation = useMutation({
    mutationFn: async (payload: ChangePasswordPayload) => {
      const res = await api.post<AuthResult>("/api/auth/change-password", payload);
      if (res.status >= 400 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể cập nhật mật khẩu.");
      }
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(
        "Thành công!",
        data.message || (revokeOtherDevices
          ? "Đã đổi mật khẩu và đăng xuất khỏi tất cả các thiết bị khác thành công."
          : "Đã cập nhật mật khẩu mới thành công.")
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      // Làm mới danh sách thiết bị
      queryClient.invalidateQueries({ queryKey: ["devices"] });
    },
    onError: (error: Error) => {
      toast.error("Đổi mật khẩu thất bại", error.message);
    },
  });

  // TanStack Query Mutation bật/tắt 2FA
  const toggle2FaMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      const res = await api.post<AuthResult>("/api/auth/toggle-2fa", { enabled });
      if (res.status >= 400 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể cập nhật trạng thái xác thực 2 bước.");
      }
      return res.data;
    },
    onSuccess: (data, variables) => {
      setTwoStepEnabled(variables);
      updateUserProfile({ twoStep: variables });
      toast.success("Bảo mật", data.message || (variables ? "Đã bật xác thực 2 bước" : "Đã tắt xác thực 2 bước"));
    },
    onError: (error: Error) => {
      toast.error("Thao tác thất bại", error.message);
    },
  });

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error("Lỗi", "Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới");
      return;
    }
    if (newPassword.length < minPasswordLength) {
      toast.error("Lỗi", `Mật khẩu mới phải từ ${minPasswordLength} ký tự trở lên`);
      return;
    }
    if (
      requireStrongPassword &&
      (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword))
    ) {
      toast.error("Lỗi", "Mật khẩu mới phải bao gồm ít nhất 1 chữ hoa, 1 chữ thường và 1 chữ số");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Lỗi", "Mật khẩu xác nhận không trùng khớp");
      return;
    }

    // Yêu cầu phiên bảo mật 60 phút trước khi thực hiện đổi mật khẩu
    requireVerification("Đổi mật khẩu tài khoản", () => {
      changePasswordMutation.mutate({
        currentPassword,
        newPassword,
        confirmPassword,
        revokeOtherDevices,
      });
    });
  };

  const handleToggle2Fa = () => {
    const nextState = !twoStepEnabled;
    // Yêu cầu phiên bảo mật 60 phút trước khi bật / tắt 2FA
    requireVerification(
      nextState ? "Bật xác thực 2 bước (2FA)" : "Tắt xác thực 2 bước (2FA)",
      () => {
        toggle2FaMutation.mutate(nextState);
      }
    );
  };

  return (
    <div className="space-y-8 w-full">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
          Mật khẩu &amp; bảo mật
        </h2>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Bảo vệ tài khoản với mật khẩu mạnh, phiên xác thực 60 phút và xác thực đa lớp.
        </p>
      </div>

      {/* 60-Minute Security Session Banner */}
      <SecuritySessionBanner />

      {/* Change Password Card */}
      <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-xs">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Đổi mật khẩu
            </h3>
            <p className="text-xs text-zinc-500">
              {requireStrongPassword
                ? `Tối thiểu ${minPasswordLength} ký tự, bao gồm chữ hoa, chữ thường và chữ số.`
                : `Độ dài tối thiểu ${minPasswordLength} ký tự theo cấu hình hệ thống.`}
            </p>
          </div>
        </div>

        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
              Mật khẩu hiện tại
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Nhập mật khẩu hiện tại"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-zinc-900 dark:text-zinc-100 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Mật khẩu mới
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={`Tối thiểu ${minPasswordLength} ký tự`}
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Xác nhận mật khẩu mới
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/50 dark:bg-zinc-800/50 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>

          {/* Tùy chọn Đăng xuất khỏi các thiết bị khác */}
          <div className="pt-2">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 transition-colors">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5">
                  <LogOut className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    Đăng xuất khỏi các thiết bị khác
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      Khuyên dùng
                    </span>
                  </h4>
                  <p className="text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                    Thu hồi phiên làm việc trên tất cả các trình duyệt và thiết bị khác bằng Redis Token ngay lập tức.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-3">
                <input
                  type="checkbox"
                  checked={revokeOtherDevices}
                  onChange={(e) => setRevokeOtherDevices(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
              </label>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={changePasswordMutation.isPending}
              className="inline-flex items-center gap-2 py-2.5 px-6 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs sm:text-sm font-bold shadow-xs hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer disabled:opacity-60"
            >
              {changePasswordMutation.isPending && (
                <RotateCw className="w-4 h-4 animate-spin text-emerald-500" />
              )}
              {changePasswordMutation.isPending ? "Đang xử lý..." : "Cập nhật mật khẩu"}
            </button>
          </div>
        </form>
      </div>

      {/* 2-Step Verification */}
      <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Xác thực 2 bước (2FA)
              </h3>
              <p className="text-xs text-zinc-500">
                Gửi mã xác nhận OTP qua SMS hoặc Email khi đăng nhập trên thiết bị lạ.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={twoStepEnabled}
              onChange={handleToggle2Fa}
              disabled={toggle2FaMutation.isPending}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600" />
          </label>
        </div>
      </div>
    </div>
  );
}
