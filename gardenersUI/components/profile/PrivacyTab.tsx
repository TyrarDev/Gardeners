"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Eye,
  Database,
  FileText,
  UserX,
  Trash2,
  AlertTriangle,
  X,
  Loader2,
  AlertOctagon,
  Lock,
} from "lucide-react";
import { toast } from "@/components/ui/Toast";
import Checkbox from "@/components/ui/Checkbox";
import Button from "@/components/ui/Button";
import { useAuthStore } from "@/stores/useAuthStore";

export default function PrivacyTab() {
  const router = useRouter();
  const { user, disableAccount } = useAuthStore();

  const [profilePublic, setProfilePublic] = useState(false);
  const [showOrderActivity, setShowOrderActivity] = useState(true);

  // Modal confirm state
  const [confirmModalType, setConfirmModalType] = useState<"deactivate" | "delete" | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenConfirm = (type: "deactivate" | "delete") => {
    setConfirmModalType(type);
    setConfirmText("");
  };

  const handleCloseConfirm = () => {
    if (isSubmitting) return;
    setConfirmModalType(null);
    setConfirmText("");
  };

  const handleExecuteDisable = async () => {
    setIsSubmitting(true);
    try {
      const res = await disableAccount();
      if (res.status === 200 && res.data?.success) {
        toast.success(
          confirmModalType === "delete" ? "Đã xóa tài khoản" : "Đã vô hiệu hóa tài khoản",
          "Tài khoản của bạn đã được đưa vào trạng thái vô hiệu hóa. Bạn có thể mở khóa lại khi đăng nhập."
        );
        setConfirmModalType(null);
        setTimeout(() => {
          router.push("/");
        }, 800);
      } else {
        toast.error("Thao tác thất bại", res.data?.message || "Không thể xử lý yêu cầu lúc này.");
      }
    } catch {
      toast.error("Lỗi kết nối", "Không thể kết nối đến máy chủ.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl select-none">
      <div>
        <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
          Quyền riêng tư & Dữ liệu
        </h2>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Kiểm soát dữ liệu hiển thị và quyền riêng tư tài khoản của bạn.
        </p>
      </div>

      {/* Cài đặt hiển thị dữ liệu */}
      <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 divide-y divide-zinc-100 dark:divide-zinc-800 shadow-xs overflow-hidden">
        {/* Toggle 1 */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Hiển thị hồ sơ công khai
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Cho phép các thành viên khác trong cộng đồng làm vườn nhìn thấy đánh giá và vườn cây của bạn.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={profilePublic}
            onChange={(e) => {
              setProfilePublic(e.target.checked);
              toast.success("Cập nhật", "Đã lưu tùy chọn quyền riêng tư");
            }}
            aria-label="Hiển thị hồ sơ công khai"
          />
        </div>

        {/* Toggle 2 */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3.5 pr-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Lưu lịch sử hoạt động tư vấn
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Giữ lịch sử chat và ảnh cây gửi kỹ sư để hỗ trợ bạn tốt hơn trong các lần sau.
              </p>
            </div>
          </div>
          <Checkbox
            size="lg"
            checked={showOrderActivity}
            onChange={(e) => {
              setShowOrderActivity(e.target.checked);
              toast.success("Cập nhật", "Đã lưu tùy chọn quyền riêng tư");
            }}
            aria-label="Lưu lịch sử hoạt động tư vấn"
          />
        </div>
      </div>

      {/* KHU VỰC VÔ HIỆU HÓA & XÓA TÀI KHOẢN (DANGER ZONE) */}
      <div className="rounded-3xl border border-rose-200/80 dark:border-rose-950/60 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-xs">
        <div className="flex items-center gap-3 pb-5 border-b border-rose-100 dark:border-rose-950/60">
          <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 ring-1 ring-rose-500/20">
            <AlertOctagon className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Trạng thái & Quản lý tài khoản
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Tạm ngừng sử dụng hoặc yêu cầu xóa tài khoản của bạn (xóa mềm).
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {/* Lựa chọn 1: Vô hiệu hóa tài khoản */}
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <UserX className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Vô hiệu hóa tài khoản tạm thời
                </h4>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md leading-relaxed">
                Tạm thời đóng băng tài khoản của bạn. Hồ sơ và hoạt động sẽ được ẩn. Bạn có thể mở khóa lại bất kỳ lúc nào khi đăng nhập và xác thực email.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenConfirm("deactivate")}
              className="px-4 py-2.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-zinc-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs active:scale-95"
            >
              Vô hiệu hóa
            </button>
          </div>

          {/* Lựa chọn 2: Xóa tài khoản (Xóa mềm) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                <h4 className="text-sm font-bold text-rose-700 dark:text-rose-300">
                  Yêu cầu xóa tài khoản (Xóa mềm)
                </h4>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md leading-relaxed">
                Khóa hoàn toàn tài khoản và đăng xuất khỏi mọi thiết bị. Dữ liệu của bạn được lưu trữ an toàn và có thể khôi phục lại tại màn hình đăng nhập nếu bạn muốn tiếp tục sử dụng.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenConfirm("delete")}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shrink-0 cursor-pointer shadow-sm shadow-rose-950/20 active:scale-95"
            >
              Xóa tài khoản
            </button>
          </div>
        </div>
      </div>

      {/* Policy link */}
      <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/60 flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400">
        <FileText className="w-4 h-4 text-zinc-500 shrink-0" />
        <span>
          Xem chi tiết chính sách bảo mật và cam kết bảo vệ dữ liệu khách hàng theo quy định pháp luật Việt Nam.
        </span>
      </div>

      {/* CONFIRMATION MODAL */}
      <AnimatePresence>
        {confirmModalType && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 select-none">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={handleCloseConfirm}
              className="fixed inset-0 bg-black/60 backdrop-blur-md"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
              className="relative w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden z-10"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={handleCloseConfirm}
                disabled={isSubmitting}
                className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-13 h-13 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4 shadow-xs">
                {confirmModalType === "delete" ? (
                  <Trash2 className="w-6 h-6 stroke-[2.2]" />
                ) : (
                  <UserX className="w-6 h-6 stroke-[2.2]" />
                )}
              </div>

              <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
                {confirmModalType === "delete" ? "Xác nhận xóa tài khoản" : "Xác nhận vô hiệu hóa tài khoản"}
              </h3>

              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                Sau khi xác nhận, tài khoản của bạn sẽ bị khóa và đăng xuất ngay lập tức khỏi tất cả các thiết bị.
              </p>

              <div className="mt-4 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  Bạn có thể lấy lại tài khoản bất kỳ lúc nào:
                </p>
                <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-400">
                  Tại màn hình đăng nhập, hệ thống sẽ tự động phát hiện tài khoản đang bị khóa và cho phép bạn mở khóa bằng mã OTP gửi về email.
                </p>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleCloseConfirm}
                  disabled={isSubmitting}
                  className="w-full sm:w-1/2 h-11 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Hủy bỏ
                </button>

                <Button
                  type="button"
                  loading={isSubmitting}
                  onClick={handleExecuteDisable}
                  className={`w-full sm:w-1/2 h-11 rounded-xl text-white text-xs sm:text-sm font-bold shadow-md active:scale-95 transition-all cursor-pointer ${
                    confirmModalType === "delete"
                      ? "bg-rose-600 hover:bg-rose-700 shadow-rose-950/20"
                      : "bg-amber-600 hover:bg-amber-700 shadow-amber-950/20"
                  }`}
                >
                  {confirmModalType === "delete" ? "Xóa tài khoản" : "Vô hiệu hóa"}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
