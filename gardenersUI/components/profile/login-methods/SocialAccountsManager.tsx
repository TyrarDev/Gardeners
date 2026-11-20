"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Link2,
  Unlink,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  ExternalLink,
  Shield,
} from "lucide-react";
import { SocialAccountStatus } from "@/types";
import { useLinkSocial, useUnlinkSocial } from "@/hooks/useLoginMethodsQuery";
import { toast } from "@/components/ui/Toast";
import { openOAuthPopup } from "@/lib/oauth";
import { loginWithFacebookSdk } from "@/lib/facebookSdk";
import { usePublicSettingsQuery } from "@/hooks/useSettingsQuery";

interface SocialAccountsManagerProps {
  google: SocialAccountStatus;
  facebook: SocialAccountStatus;
  zalo: SocialAccountStatus;
  hasPassword?: boolean;
  totalActiveMethods?: number;
}

interface ProviderMeta {
  key: "google" | "facebook" | "zalo";
  name: string;
  description: string;
  iconBg: string;
  renderIcon: () => React.ReactNode;
}

const PROVIDERS: ProviderMeta[] = [
  {
    key: "google",
    name: "Google",
    description: "Đăng nhập tiện lợi bằng tài khoản Gmail & Google Workspace của bạn.",
    iconBg: "bg-red-50 dark:bg-red-950/40 text-red-600",
    renderIcon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        />
      </svg>
    ),
  },
  {
    key: "facebook",
    name: "Facebook",
    description: "Sử dụng tài khoản Facebook cá nhân để đăng nhập an toàn vào ứng dụng.",
    iconBg: "bg-blue-50 dark:bg-blue-950/40 text-blue-600",
    renderIcon: () => (
      <svg className="w-5 h-5 fill-[#1877F2]" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    key: "zalo",
    name: "Zalo",
    description: "Đăng nhập nhanh chóng và bảo mật qua số điện thoại hoặc ứng dụng Zalo.",
    iconBg: "bg-sky-50 dark:bg-sky-950/40 text-sky-600",
    renderIcon: () => (
      <div className="w-5 h-5 rounded-md bg-[#0068FF] text-white flex items-center justify-center font-black text-[10px] tracking-tighter">
        Zalo
      </div>
    ),
  },
];

export default function SocialAccountsManager({
  google,
  facebook,
  zalo,
}: SocialAccountsManagerProps) {
  const linkMutation = useLinkSocial();
  const unlinkMutation = useUnlinkSocial();

  const { data: publicSettings } = usePublicSettingsQuery();
  const googleEnabled = publicSettings?.oauthGoogleEnabled ?? true;
  const facebookEnabled = publicSettings?.oauthFacebookEnabled ?? true;
  const zaloEnabled = publicSettings?.oauthZaloEnabled ?? true;

  const visibleProviders = PROVIDERS.filter((p) => {
    if (p.key === "google") return googleEnabled;
    if (p.key === "facebook") return facebookEnabled;
    if (p.key === "zalo") return zaloEnabled;
    return true;
  });

  const [linkingProvider, setLinkingProvider] = useState<ProviderMeta | null>(null);
  const [unlinkingProvider, setUnlinkingProvider] = useState<ProviderMeta | null>(null);
  const [mockAccountInput, setMockAccountInput] = useState("");

  // Đồng bộ trạng thái liên kết Zalo vào localStorage phục vụ đăng nhập ở màn hình ngoài
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("gardeners_zalo_linked", zalo?.isLinked ? "true" : "false");
    }
  }, [zalo?.isLinked]);

  const getStatus = (key: "google" | "facebook" | "zalo"): SocialAccountStatus => {
    switch (key) {
      case "google":
        return google;
      case "facebook":
        return facebook;
      case "zalo":
        return zalo;
    }
  };

  const handleOpenLinkModal = async (provider: ProviderMeta) => {
    // 1. Liên kết Facebook qua Facebook SDK chính thức
    if (provider.key === "facebook") {
      toast.info("Facebook", "Đang mở cửa sổ liên kết chính thức từ Facebook...");
      try {
        const payload = await loginWithFacebookSdk();
        await linkMutation.mutateAsync({
          provider: "facebook",
          email: payload.email,
          name: payload.fullName,
          token: payload.token,
        });
        toast.success(
          "Liên kết thành công!",
          `Đã liên kết tài khoản Facebook (${payload.fullName}) với hồ sơ của bạn.`
        );
      } catch (err: any) {
        if (err?.message === "USER_CANCELLED") {
          toast.info("Đã hủy", "Bạn đã đóng cửa sổ liên kết Facebook.");
        } else {
          toast.error("Lỗi liên kết", err?.message || "Không thể liên kết tài khoản Facebook.");
        }
      }
      return;
    }

    // 2. Google / Zalo
    openOAuthPopup({
      provider: provider.key,
      onSuccess: async (payload) => {
        try {
          await linkMutation.mutateAsync({
            provider: payload.provider,
            email: payload.email,
            name: payload.fullName,
            token: payload.token,
          });
          if (payload.provider === "zalo") {
            localStorage.setItem("gardeners_zalo_linked", "true");
          }
          toast.success(
            "Liên kết thành công!",
            `Đã liên kết tài khoản ${provider.name} (${payload.fullName}) với tài khoản của bạn.`
          );
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : "Liên kết thất bại";
          toast.error("Lỗi liên kết", msg);
        }
      },
      onCancel: () => {
        toast.info("Đã hủy", `Bạn đã đóng cửa sổ liên kết ${provider.name}.`);
      },
      onError: (err) => {
        toast.error("Lỗi mở Popup", err);
      },
    });
  };

  const handleConfirmLink = async () => {
    if (!linkingProvider) return;
    try {
      await linkMutation.mutateAsync({
        provider: linkingProvider.key,
        email: mockAccountInput.trim(),
        name: mockAccountInput.trim(),
        token: "tok_" + Math.random().toString(36).substring(2, 10),
      });
      if (linkingProvider.key === "zalo") {
        localStorage.setItem("gardeners_zalo_linked", "true");
      }
      setLinkingProvider(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Liên kết thất bại";
      toast.error("Lỗi liên kết", msg);
    }
  };

  const handleConfirmUnlink = async () => {
    if (!unlinkingProvider) return;
    try {
      await unlinkMutation.mutateAsync(unlinkingProvider.key);
      if (unlinkingProvider.key === "zalo") {
        localStorage.setItem("gardeners_zalo_linked", "false");
      }
      setUnlinkingProvider(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Hủy liên kết thất bại";
      toast.error("Lỗi hủy liên kết", msg);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-sm">
      {/* Header */}
      <div className="flex items-start gap-4 pb-6 border-b border-zinc-100 dark:border-zinc-800/80">
        <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-2xl ring-1 ring-blue-500/20">
          <Link2 className="w-6 h-6 stroke-[2.2]" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            Tài khoản mạng xã hội liên kết
          </h2>
          <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1 max-w-xl leading-relaxed">
            Liên kết với các tài khoản mạng xã hội để đăng nhập 1 chạm nhanh chóng, an toàn và đồng bộ thông tin.
          </p>
        </div>
      </div>

      {/* Social Accounts Cards */}
      <div className="mt-6 space-y-3.5">
        {visibleProviders.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center space-y-1">
            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Các cổng liên kết mạng xã hội đang tạm tắt
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Hệ thống đang tạm ngừng tính năng liên kết qua bên thứ 3. Bạn có thể sử dụng Mật khẩu hoặc Passkey để bảo vệ tài khoản.
            </p>
          </div>
        ) : (
          visibleProviders.map((provider) => {
          const status = getStatus(provider.key);
          const isLinked = status?.isLinked;

          return (
            <div
              key={provider.key}
              className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                isLinked
                  ? "bg-zinc-50/80 dark:bg-zinc-800/40 border-zinc-200 dark:border-zinc-800"
                  : "bg-white dark:bg-zinc-900/60 border-zinc-200/70 dark:border-zinc-800/80"
              } flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700/60 flex items-center justify-center shrink-0 shadow-xs">
                  {provider.renderIcon()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {provider.name}
                    </h3>
                    {isLinked ? (
                      <span className="flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        Đã liên kết
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-full">
                        Chưa liên kết
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    {isLinked ? (
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {status.emailOrName || "Tài khoản đã xác thực"}
                      </span>
                    ) : (
                      provider.description
                    )}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="self-end sm:self-center shrink-0">
                {isLinked ? (
                  <button
                    type="button"
                    onClick={() => setUnlinkingProvider(provider)}
                    disabled={unlinkMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 transition-colors cursor-pointer"
                  >
                    <Unlink className="w-4 h-4" />
                    <span>Hủy liên kết</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenLinkModal(provider)}
                    disabled={linkMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 dark:text-zinc-900 text-white shadow-xs transition-all cursor-pointer active:scale-95"
                  >
                    <Link2 className="w-4 h-4" />
                    <span>Liên kết ngay</span>
                  </button>
                )}
              </div>
            </div>
          );
        }))}
      </div>

      {/* Modal Xác nhận Liên kết */}
      <AnimatePresence>
        {linkingProvider && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                  {linkingProvider.renderIcon()}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    Liên kết tài khoản {linkingProvider.name}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Xác nhận tài khoản dùng để đăng nhập nhanh
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Email / Định danh tài khoản {linkingProvider.name}
                  </label>
                  <input
                    type="text"
                    value={mockAccountInput}
                    onChange={(e) => setMockAccountInput(e.target.value)}
                    placeholder={`Tài khoản ${linkingProvider.name}...`}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl text-xs text-zinc-500 dark:text-zinc-400 flex items-start gap-2">
                  <Shield className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Hệ thống sẽ liên kết mã định danh của tài khoản này với hồ sơ Gardeners của bạn để hỗ trợ đăng nhập 1 chạm.
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setLinkingProvider(null)}
                  disabled={linkMutation.isPending}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLink}
                  disabled={linkMutation.isPending}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {linkMutation.isPending ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Đang liên kết...</span>
                    </>
                  ) : (
                    <span>Xác nhận liên kết</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Xác nhận Hủy Liên kết */}
      <AnimatePresence>
        {unlinkingProvider && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400 mb-3">
                <div className="p-2.5 bg-rose-50 dark:bg-rose-950/60 rounded-xl">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
                  Hủy liên kết {unlinkingProvider.name}?
                </h3>
              </div>

              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Sau khi hủy liên kết, bạn sẽ{" "}
                <span className="font-semibold text-rose-600 dark:text-rose-400">
                  không thể dùng tài khoản {unlinkingProvider.name} này để đăng nhập
                </span>{" "}
                vào Gardeners. Hãy đảm bảo bạn còn phương thức đăng nhập khác (Mật khẩu hoặc Passkey) để không bị mất quyền truy cập.
              </p>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setUnlinkingProvider(null)}
                  disabled={unlinkMutation.isPending}
                  className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleConfirmUnlink}
                  disabled={unlinkMutation.isPending}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-rose-600 hover:bg-rose-500 active:scale-95 text-white shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  {unlinkMutation.isPending ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Đang xử lý...</span>
                    </>
                  ) : (
                    <span>Xác nhận hủy liên kết</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
