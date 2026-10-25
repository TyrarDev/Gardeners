"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Laptop,
  Smartphone,
  Tablet,
  Monitor,
  ShieldCheck,
  LogOut,
  MapPin,
  Clock,
  Wifi,
  AlertTriangle,
  RotateCw,
  Server,
  CheckCircle2,
} from "lucide-react";
import {
  useGetDevices,
  useRevokeDevice,
  useRevokeAllOtherDevices,
} from "@/hooks/useDevicesQuery";
import { DeviceSession } from "@/types";

export default function DevicesManagementTab() {
  // TanStack Query Hooks
  const { data: devices = [], isLoading, isError, refetch, isFetching } = useGetDevices();
  const revokeDeviceMutation = useRevokeDevice();
  const revokeAllOthersMutation = useRevokeAllOtherDevices();

  // Modal States
  const [targetRevokeSession, setTargetRevokeSession] = useState<DeviceSession | null>(null);
  const [isRevokeAllModalOpen, setIsRevokeAllModalOpen] = useState(false);

  const currentDevice = devices.find((d) => d.isCurrentDevice);
  const otherDevices = devices.filter((d) => !d.isCurrentDevice);

  // Helper render device icon
  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType.toLowerCase()) {
      case "mobile":
        return <Smartphone className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />;
      case "tablet":
        return <Tablet className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />;
      case "desktop":
      case "laptop":
      default:
        return <Laptop className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />;
    }
  };

  // Format date helper
  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    } catch {
      return dateStr;
    }
  };

  const handleConfirmRevokeSingle = async () => {
    if (!targetRevokeSession) return;
    await revokeDeviceMutation.mutateAsync(targetRevokeSession.sessionId);
    setTargetRevokeSession(null);
  };

  const handleConfirmRevokeAllOthers = async () => {
    await revokeAllOthersMutation.mutateAsync();
    setIsRevokeAllModalOpen(false);
  };

  return (
    <div className="space-y-8 select-none">
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight flex flex-wrap items-center gap-2.5">
            Quản lý thiết bị
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
              <Server className="w-3 h-3" />
              Redis Token
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shadow-xs whitespace-nowrap">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Real-time Sync
            </span>
          </h1>
          <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Xem và quản lý các thiết bị đang đăng nhập tài khoản. Cập nhật theo thời gian thực (Real-time WebSocket & Redis).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold whitespace-nowrap shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Tự động đồng bộ</span>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200 bg-white hover:bg-zinc-50 dark:bg-zinc-800 dark:hover:bg-zinc-700/80 border border-zinc-200 dark:border-zinc-700 rounded-xl transition-all disabled:opacity-60 whitespace-nowrap shadow-xs cursor-pointer active:scale-95"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-emerald-600" : ""}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* 2. Pre-Token Security Architecture Notice */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50/50 dark:from-emerald-950/20 dark:via-teal-950/20 dark:to-zinc-900 border border-emerald-200/60 dark:border-emerald-800/30">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              Bảo mật Pre-Token & Redis Token Session
              <span className="text-[10px] font-medium bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                Active
              </span>
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Hệ thống áp dụng công nghệ <strong>Pre-Token</strong> (Opaque Reference Token). Trình duyệt của bạn chỉ lưu mã trỏ đại diện, không chứa dữ liệu JWT thật. Khi bạn thu hồi thiết bị, token trong Redis Docker sẽ bị vô hiệu hóa và thiết bị đó sẽ bị <strong>văng ra ngay lập tức</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Action Banner (Đăng xuất tất cả các thiết bị khác) */}
      {otherDevices.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Đang có {otherDevices.length} thiết bị khác đăng nhập
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Nếu bạn nhận thấy phiên đăng nhập lạ, hãy đăng xuất tất cả để bảo vệ tài khoản.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsRevokeAllModalOpen(true)}
            disabled={revokeAllOthersMutation.isPending}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 dark:bg-rose-950/40 dark:hover:bg-rose-600 border border-rose-200 dark:border-rose-900 rounded-xl transition-all shadow-sm shrink-0 disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất tất cả thiết bị khác
          </button>
        </div>
      )}

      {/* 4. List Devices using TanStack Query */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 animate-pulse flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                <div className="space-y-2">
                  <div className="w-48 h-4 rounded bg-zinc-200 dark:bg-zinc-800" />
                  <div className="w-32 h-3 rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
              </div>
              <div className="w-20 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20">
          <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
            Không thể tải danh sách thiết bị
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Vui lòng kiểm tra kết nối với Backend hoặc thử lại sau.
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
          >
            Thử lại
          </button>
        </div>
      ) : devices.length === 0 ? (
        <div className="p-8 text-center rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
          <Monitor className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Chưa có thiết bị nào được ghi nhận.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {devices.map((session) => (
            <motion.div
              key={session.sessionId}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-5 rounded-2xl border transition-all ${
                session.isCurrentDevice
                  ? "bg-gradient-to-r from-emerald-500/[0.04] to-teal-500/[0.02] border-emerald-500/30 dark:border-emerald-500/20 shadow-sm"
                  : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`p-3 rounded-2xl shrink-0 ${
                      session.isCurrentDevice
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20"
                        : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    {getDeviceIcon(session.deviceType)}
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {session.deviceName || "Thiết bị không xác định"}
                      </h4>
                      {session.isCurrentDevice && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500 text-white shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                          Thiết bị này
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                        {session.location || "Việt Nam"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Wifi className="w-3.5 h-3.5 text-zinc-400" />
                        IP: {session.ipAddress}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        {session.isCurrentDevice ? "Đang hoạt động" : `Hoạt động: ${formatTime(session.lastActiveAt)}`}
                      </span>
                    </div>

                    {/* Pre-token preview (Che giấu token thật) */}
                    <div className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                      Pre-Token: {session.preToken ? `${session.preToken.slice(0, 8)}...${session.preToken.slice(-6)}` : "pre_••••••••"} (Được bảo vệ bởi Redis)
                    </div>
                  </div>
                </div>

                {/* Revoke button */}
                <div className="sm:self-center shrink-0">
                  {session.isCurrentDevice ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đang sử dụng
                    </span>
                  ) : (
                    <button
                      onClick={() => setTargetRevokeSession(session)}
                      disabled={revokeDeviceMutation.isPending}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 dark:bg-rose-950/40 dark:hover:bg-rose-600 border border-rose-200/80 dark:border-rose-900 rounded-xl transition-all"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Đăng xuất
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* 5. Modal Confirm Revoke Single Device */}
      <AnimatePresence>
        {targetRevokeSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
                <LogOut className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-bold text-center text-zinc-900 dark:text-zinc-100">
                Đăng xuất thiết bị này?
              </h3>
              <p className="text-xs text-center text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                Bạn có chắc chắn muốn thu hồi quyền truy cập của thiết bị{" "}
                <strong className="text-zinc-800 dark:text-zinc-200">
                  {targetRevokeSession.deviceName}
                </strong>
                ? Thiết bị này sẽ nhận được thông báo và bị văng ra ngay lập tức qua Redis Token.
              </p>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setTargetRevokeSession(null)}
                  disabled={revokeDeviceMutation.isPending}
                  className="flex-1 py-2.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRevokeSingle}
                  disabled={revokeDeviceMutation.isPending}
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all shadow-md shadow-rose-600/20 disabled:opacity-50"
                >
                  {revokeDeviceMutation.isPending ? "Đang xử lý..." : "Xác nhận đăng xuất"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Modal Confirm Revoke All Other Devices */}
      <AnimatePresence>
        {isRevokeAllModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-bold text-center text-zinc-900 dark:text-zinc-100">
                Đăng xuất tất cả thiết bị khác?
              </h3>
              <p className="text-xs text-center text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                Hành động này sẽ vô hiệu hóa phiên làm việc của tất cả các thiết bị khác trong Redis. Chỉ có thiết bị hiện tại của bạn được duy trì đăng nhập.
              </p>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsRevokeAllModalOpen(false)}
                  disabled={revokeAllOthersMutation.isPending}
                  className="flex-1 py-2.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRevokeAllOthers}
                  disabled={revokeAllOthersMutation.isPending}
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all shadow-md shadow-rose-600/20 disabled:opacity-50"
                >
                  {revokeAllOthersMutation.isPending ? "Đang xử lý..." : "Đăng xuất tất cả"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
