"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  User,
  Loader2,
  Home,
  Eye,
  EyeOff,
  AlertCircle,
  X,
} from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { canAccessAdminPortal } from "@/lib/permissions";
import { toast } from "@/components/ui/Toast";
import SystemAlertModal from "@/components/modals/SystemAlertModal";

interface AdminGuardProps {
  children: React.ReactNode;
}

export default function AdminGuard({ children }: AdminGuardProps) {
  const router = useRouter();
  const { user, isAuthenticated, isLoggingOut, initAuth, login, logout, setUserNavOpen } = useAuthStore();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isAlertOpen, setIsAlertOpen] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const hadAdminSessionRef = useRef(false);

  // Kiểm tra phiên đăng nhập
  useEffect(() => {
    let isMounted = true;
    Promise.resolve(initAuth())
      .catch(() => {})
      .finally(() => {
        if (isMounted) {
          setCheckingAuth(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [initAuth]);

  // Xử lý đăng nhập
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!identifier.trim() || !password) {
      setLoginError("Vui lòng nhập tài khoản và mật khẩu.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({
        usernameOrEmail: identifier.trim(),
        password,
      });

      setUserNavOpen(false);

      if (res.status >= 400 || !res.data?.success) {
        setLoginError(res.data?.message || "Tài khoản hoặc mật khẩu không chính xác.");
        toast.error("Đăng nhập thất bại", res.data?.message || "Thông tin không chính xác.");
        return;
      }

      const loggedUser = res.data?.user;
      if (!canAccessAdminPortal(loggedUser)) {
        setIsAlertOpen(true);
        setShowLoginModal(false);
        toast.warning("Hạn chế quyền", "Vai trò của tài khoản này không có quyền vào cổng Quản trị.");
      } else {
        setShowLoginModal(false);
        setIsAlertOpen(false);
        toast.success(
          "Thành công",
          `Chào mừng ${loggedUser?.roleDisplayName || loggedUser?.role || "Quản trị viên"} ${loggedUser?.fullName || ""}!`
        );
      }
    } catch {
      setLoginError("Không thể kết nối đến máy chủ.");
      toast.error("Lỗi kết nối", "Vui lòng kiểm tra backend.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemoAdmin = () => {
    setIdentifier("admin@gardeners.vn");
    setPassword("admin");
    setLoginError("");
  };

  const isAdmin = canAccessAdminPortal(user);

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      hadAdminSessionRef.current = true;
      setSwitchingAccount(false);
    }
  }, [isAuthenticated, isAdmin]);

  const isRedirectingAfterLogout =
    !switchingAccount &&
    Boolean(isLoggingOut || (hadAdminSessionRef.current && !isAuthenticated));

  useEffect(() => {
    if (isRedirectingAfterLogout) {
      router.replace("/");
    }
  }, [isRedirectingAfterLogout, router]);

  const isBlocked = checkingAuth || isRedirectingAfterLogout || !isAuthenticated || !isAdmin;

  return (
    <div className="relative min-h-screen w-full bg-slate-50 dark:bg-zinc-950 overflow-x-hidden">
      {/* 1. GIAO DIỆN ADMIN CHÍNH: Hiển thị mờ khi chưa xác thực */}
      <div
        className={`w-full min-h-screen transition-all duration-300 ${
          isBlocked
            ? "filter blur-sm pointer-events-none select-none opacity-40 max-h-screen overflow-hidden"
            : ""
        }`}
      >
        {children}
      </div>

      {/* 2. LOADING KHI ĐANG KIỂM TRA PHIÊN HOẶC ĐANG ĐĂNG XUẤT */}
      {(checkingAuth || isRedirectingAfterLogout) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 flex flex-col items-center gap-3 text-center shadow-lg max-w-xs w-full">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-600 dark:text-emerald-400" />
            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {isRedirectingAfterLogout
                ? "Đang đăng xuất và quay về trang chủ..."
                : "Đang kiểm tra quyền truy cập..."}
            </p>
          </div>
        </div>
      )}

      {/* 3. POPUP THÔNG BÁO LỖI 401: CHƯA ĐĂNG NHẬP (Ẩn hoàn toàn khi đang đăng xuất) */}
      {!checkingAuth && !isRedirectingAfterLogout && (!isAuthenticated || !user) && (
        <>
          <SystemAlertModal
            isOpen={isAlertOpen && !showLoginModal}
            onClose={() => {
              setIsAlertOpen(false);
              setShowLoginModal(true);
            }}
            config={{
              type: "unauthorized",
              errorCode: "401 • Unauthorized",
              title: "Yêu cầu quyền Quản trị viên",
              message:
                "Vui lòng đăng nhập với tài khoản Quản trị viên để truy cập trang này.",
              details:
                "Endpoint: /admin\nPhương thức: GET (Navigation)\nQuyền yêu cầu: Role Admin (Quản trị viên)\nTrạng thái phiên: Chưa đăng nhập hoặc Token đã hết hạn",
              primaryActionLabel: "Đăng nhập",
              onPrimaryAction: () => {
                setIsAlertOpen(false);
                setShowLoginModal(true);
              },
              secondaryActionLabel: "Trang chủ",
              secondaryActionHref: "/",
            }}
          />

          {/* FORM ĐĂNG NHẬP GỌN GÀNG TRÊN NỀN ADMIN BỊ MỜ */}
          {(!isAlertOpen || showLoginModal) && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
              <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl p-6 space-y-5 relative">
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setIsAlertOpen(true);
                  }}
                  className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="text-center space-y-1">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-2">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                    Đăng nhập Quản trị
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Khu vực dành riêng cho Quản trị viên
                  </p>
                </div>

                <form onSubmit={handleAdminLogin} className="space-y-3.5 text-xs">
                  {loginError && (
                    <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="font-medium text-zinc-700 dark:text-zinc-300">
                      Tài khoản hoặc Email
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        autoFocus
                        placeholder="admin@gardeners.vn"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-medium text-zinc-700 dark:text-zinc-300">
                      Mật khẩu
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Nhập mật khẩu..."
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-9 py-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 mt-1"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Đăng nhập"
                    )}
                  </button>
                </form>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={handleFillDemoAdmin}
                    className="text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer font-medium"
                  >
                    ⚡ Điền tài khoản mẫu
                  </button>

                  <Link
                    href="/"
                    className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors flex items-center gap-1"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Trang chủ</span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* 4. POPUP THÔNG BÁO LỖI 403: ĐÃ ĐĂNG NHẬP NHƯNG KHÔNG PHẢI ADMIN */}
      {!checkingAuth && isAuthenticated && user && !isAdmin && (
        <SystemAlertModal
          isOpen={isAlertOpen}
          onClose={() => setIsAlertOpen(false)}
          config={{
            type: "forbidden",
            errorCode: "403 • Forbidden",
            title: "Truy cập bị từ chối",
            message: `Tài khoản "${user.fullName || user.email}" không có quyền Quản trị viên.`,
            details: `Endpoint: /admin\nTài khoản hiện tại: ${user.fullName || user.email}\nVai trò hiện tại: [${user.role || "Customer"}]\nVai trò yêu cầu: [Admin]`,
            primaryActionLabel: "Đổi tài khoản",
            onPrimaryAction: async () => {
              setSwitchingAccount(true);
              await logout();
              setIsAlertOpen(false);
              setShowLoginModal(true);
              toast.info("Đã đăng xuất", "Vui lòng đăng nhập tài khoản Admin.");
            },
            secondaryActionLabel: "Trang chủ",
            secondaryActionHref: "/",
          }}
        />
      )}
    </div>
  );
}
