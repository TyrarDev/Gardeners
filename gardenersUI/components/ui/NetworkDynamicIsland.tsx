"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  WifiOff,
  Wifi,
  RotateCcw,
  CheckCircle2,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "./Toast";
import { useQueryClient, onlineManager } from "@tanstack/react-query";
import { useCategoryStore } from "@/stores/useCategoryStore";
import { useSettingStore } from "@/stores/useSettingStore";
import { useAuthStore } from "@/stores/useAuthStore";

type ConnectionStatus = "online" | "offline" | "reconnecting" | "reconnected";
type OfflineType = "internet" | "server";

const AUTO_RETRY_INTERVAL_SECONDS = 5;

export default function NetworkDynamicIsland() {
  const queryClient = useQueryClient();
  const [mounted, setMounted] = useState<boolean>(false);
  const [status, setStatus] = useState<ConnectionStatus>("online");
  const [offlineType, setOfflineType] = useState<OfflineType>("internet");
  const [countdown, setCountdown] = useState<number>(AUTO_RETRY_INTERVAL_SECONDS);
  const [isSimulated, setIsSimulated] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const dismissTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Hàm ping thực tế để kiểm tra máy chủ và internet
  const checkRealConnection = useCallback(async (): Promise<boolean> => {
    if (isSimulated) return false;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setOfflineType("internet");
      return false;
    }

    // 1. Kiểm tra kết nối Next.js client
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`/favicon.ico?_t=${Date.now()}`, {
        method: "HEAD",
        cache: "no-store",
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!res.ok && res.status >= 500) {
        setOfflineType("internet");
        return false;
      }
    } catch {
      setOfflineType("internet");
      return false;
    }

    // 2. Kiểm tra kết nối Backend API (Port 7094) dùng GET để tương thích tốt nhất với ASP.NET Core
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7094";
      const apiController = new AbortController();
      const apiTimeoutId = setTimeout(() => apiController.abort(), 2500);
      const apiRes = await fetch(`${apiBase}/api/categories`, {
        method: "GET",
        cache: "no-store",
        signal: apiController.signal,
      });
      clearTimeout(apiTimeoutId);
      return apiRes.status < 500;
    } catch {
      // Backend API chưa khởi động hoặc đang tắt
      setOfflineType("server");
      return false;
    }
  }, [isSimulated]);

  // Đồng bộ lại toàn bộ dữ liệu ứng dụng khi kết nối máy chủ/Internet được khôi phục
  const syncAppDataOnReconnect = useCallback(async () => {
    try {
      // 1. Nạp lại tất cả các Zustand Stores cốt lõi (Category, Announcements, CompanyInfo, Auth)
      useCategoryStore.getState().fetchCategories();
      useSettingStore.getState().fetchAnnouncements();
      useSettingStore.getState().fetchCompanyInfo();
      useSettingStore.getState().fetchShippingConfig();
      useAuthStore.getState().initAuth();

      // 2. Buộc TanStack Query refetch toàn bộ query đang active trên màn hình
      await queryClient.refetchQueries({ type: "active" });
      queryClient.invalidateQueries();

      // 3. Phát event toàn cục để các component con tự động làm mới
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("app:reconnected"));
      }
    } catch (err) {
      console.warn("Lỗi khi tự động đồng bộ lại dữ liệu sau reconnect:", err);
    }
  }, [queryClient]);

  // Thực hiện thử kết nối lại
  const attemptReconnect = useCallback(async () => {
    setStatus("reconnecting");
    const isOnline = await checkRealConnection();

    if (isOnline) {
      // Đánh dấu online cho TanStack Query và tự động refetch toàn bộ query bị lỗi ngầm mà không cần F5
      onlineManager.setOnline(true);
      await syncAppDataOnReconnect();

      setStatus("reconnected");
      toast.success(
        "Đã kết nối lại hệ thống!",
        "Dữ liệu máy chủ và danh mục sản phẩm đã được tự động đồng bộ lại."
      );

      // Đóng Dynamic Island sau 3.5 giây hiển thị thông báo thành công
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = setTimeout(() => {
        setStatus("online");
      }, 3500);
    } else {
      // Nếu vẫn chưa có mạng / máy chủ, tiếp tục chu kỳ đếm ngược mới
      onlineManager.setOnline(false);
      setStatus("offline");
      setCountdown(AUTO_RETRY_INTERVAL_SECONDS);
    }
  }, [checkRealConnection, syncAppDataOnReconnect]);

  // Lắng nghe sự kiện Online / Offline từ trình duyệt và lỗi Network từ API
  useEffect(() => {
    const handleOnlineEvent = () => {
      if (!isSimulated) {
        attemptReconnect();
      }
    };

    const handleOfflineEvent = () => {
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      onlineManager.setOnline(false);
      setOfflineType("internet");
      setStatus("offline");
      setCountdown(AUTO_RETRY_INTERVAL_SECONDS);
    };

    // Bắt sự kiện mạng lỗi hoặc Backend API tắt do Axios Interceptor phát ra
    const handleNetworkErrorEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ type?: OfflineType; message?: string }>;
      const type = customEvent.detail?.type || "server";
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
      onlineManager.setOnline(false);
      setOfflineType(type);
      setStatus("offline");
      setCountdown(AUTO_RETRY_INTERVAL_SECONDS);
    };

    window.addEventListener("online", handleOnlineEvent);
    window.addEventListener("offline", handleOfflineEvent);
    window.addEventListener("app:network-error", handleNetworkErrorEvent);

    // Initial check
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      onlineManager.setOnline(false);
      setOfflineType("internet");
      setStatus("offline");
    }

    // Cung cấp hàm hỗ trợ dev test nhanh trong Console trình duyệt: window.__simulateOffline(true/false)
    (window as unknown as { __simulateOffline?: (off: boolean, type?: OfflineType) => void }).__simulateOffline = (
      off: boolean,
      type: OfflineType = "internet"
    ) => {
      setIsSimulated(off);
      if (off) {
        onlineManager.setOnline(false);
        setOfflineType(type);
        setStatus("offline");
        setCountdown(AUTO_RETRY_INTERVAL_SECONDS);
      } else {
        onlineManager.setOnline(true);
        syncAppDataOnReconnect();
        setStatus("reconnected");
        toast.success(
          "Đã khôi phục kết nối!",
          "Hệ thống và danh mục đã được đồng bộ lại."
        );
        setTimeout(() => setStatus("online"), 3500);
      }
    };

    return () => {
      window.removeEventListener("online", handleOnlineEvent);
      window.removeEventListener("offline", handleOfflineEvent);
      window.removeEventListener("app:network-error", handleNetworkErrorEvent);
      if (timerRef.current) clearInterval(timerRef.current);
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, [attemptReconnect, isSimulated]);

  // Đếm ngược tự động thử kết nối lại sau mỗi giây
  useEffect(() => {
    if (status !== "offline") return;

    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          attemptReconnect();
          return AUTO_RETRY_INTERVAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, attemptReconnect]);

  if (!mounted) return null;

  return (
    <div className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-[9999] pointer-events-none select-none">
      <AnimatePresence mode="wait">
        {status !== "online" && (
          <motion.div
            key={status}
            initial={{ scale: 0.7, y: -30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.7, y: -30, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 28,
            }}
            className={`pointer-events-auto flex items-center gap-3.5 px-4 py-2.5 rounded-full shadow-2xl backdrop-blur-2xl border transition-colors duration-300 ${status === "offline"
                ? "bg-zinc-950/95 border-rose-500/40 shadow-rose-950/40 text-white"
                : status === "reconnecting"
                  ? "bg-zinc-950/95 border-amber-500/40 shadow-amber-950/40 text-white"
                  : "bg-zinc-950/95 border-emerald-500/50 shadow-emerald-950/40 text-white"
              }`}
          >
            {/* 1. Dynamic Island Left Icon Capsule */}
            <div className="flex items-center justify-center shrink-0">
              {status === "offline" && (
                <div className="w-7 h-7 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shadow-xs">
                  {offlineType === "server" ? (
                    <AlertTriangle className="w-4 h-4 animate-pulse stroke-[2.2]" />
                  ) : (
                    <WifiOff className="w-4 h-4 animate-pulse stroke-[2.2]" />
                  )}
                </div>
              )}

              {status === "reconnecting" && (
                <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shadow-xs">
                  <Loader2 className="w-4 h-4 animate-spin stroke-[2.2]" />
                </div>
              )}

              {status === "reconnected" && (
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-xs">
                  <Wifi className="w-4 h-4 stroke-[2.2]" />
                </div>
              )}
            </div>

            {/* 2. Content Info */}
            <div className="flex flex-col text-left pr-1 min-w-[170px] sm:min-w-[210px]">
              {status === "offline" && (
                <>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black tracking-tight text-white">
                      {offlineType === "server" ? "Mất kết nối máy chủ API" : "Mất kết nối Internet"}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                  </div>
                  <span className="text-[11px] font-medium text-zinc-400">
                    {offlineType === "server" ? "Máy chủ không phản hồi • " : "Tự động kết nối lại sau "}
                    <strong className="text-rose-300 font-bold">
                      {countdown}s
                    </strong>
                  </span>
                </>
              )}

              {status === "reconnecting" && (
                <>
                  <span className="text-xs font-black tracking-tight text-white">
                    Đang thử kết nối lại...
                  </span>
                  <span className="text-[11px] font-medium text-amber-300/80">
                    Đang kiểm tra tín hiệu máy chủ
                  </span>
                </>
              )}

              {status === "reconnected" && (
                <>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black tracking-tight text-emerald-300">
                      {offlineType === "server" ? "Đã kết nối lại máy chủ" : "Đã khôi phục Internet"}
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  </div>
                  <span className="text-[11px] font-medium text-zinc-300">
                    Dữ liệu đang tiếp tục đồng bộ
                  </span>
                </>
              )}
            </div>

            {/* 3. Action Button (Thử lại ngay khi offline) */}
            {status === "offline" && (
              <button
                type="button"
                onClick={attemptReconnect}
                className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 active:scale-95 text-rose-200 hover:text-white text-[11px] font-bold border border-rose-500/30 transition-all cursor-pointer shadow-xs"
                title="Nhấn để thử kết nối lại ngay"
              >
                <RotateCcw className="w-3 h-3" />
                <span className="hidden sm:inline">Thử lại ngay</span>
                <span className="sm:hidden">Thử lại</span>
              </button>
            )}

            {status === "reconnected" && (
              <div className="shrink-0 flex items-center pr-1 text-emerald-400">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30">
                  Online
                </span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
