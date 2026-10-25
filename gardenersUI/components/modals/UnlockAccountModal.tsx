"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Mail, KeyRound, AlertTriangle, X, Loader2, ArrowRight, RefreshCw, CheckCircle2 } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { toast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";

interface UnlockAccountModalProps {
  isOpen: boolean;
  email: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function UnlockAccountModal({
  isOpen,
  email,
  onClose,
  onSuccess,
}: UnlockAccountModalProps) {
  const { sendUnlockOtp, unlockAccount } = useAuthStore();

  const [step, setStep] = useState<1 | 2>(1);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setCode("");
      setLoading(false);
    }
  }, [isOpen]);

  // Handle countdown for resend button
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !loading) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onClose]);

  // Step 1: Send OTP
  const handleRequestUnlockCode = async () => {
    if (!email) {
      toast.error("Lỗi", "Không tìm thấy địa chỉ email tài khoản.");
      return;
    }
    setLoading(true);
    try {
      const res = await sendUnlockOtp(email);
      if (res.status === 200 && res.data?.success) {
        toast.success("Đã gửi mã", res.data.message || "Mã xác thực mở khóa đã được gửi tới email của bạn.");
        setStep(2);
        setResendCooldown(60);
      } else {
        toast.error("Gửi mã thất bại", res.data?.message || "Không thể gửi mã xác thực lúc này.");
      }
    } catch {
      toast.error("Lỗi kết nối", "Không thể kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Confirm OTP & Unlock
  const handleVerifyUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || code.trim().length < 6) {
      toast.warning("Mã không hợp lệ", "Vui lòng nhập đầy đủ mã xác thực 6 chữ số.");
      return;
    }

    setLoading(true);
    try {
      const res = await unlockAccount({
        email,
        code: code.trim(),
      });

      if (res.status === 200 && res.data?.success) {
        toast.success(
          "Mở khóa thành công!",
          "Tài khoản của bạn đã được khôi phục thành công. Đang đưa bạn vào hệ thống..."
        );
        onSuccess();
      } else {
        toast.error("Mở khóa thất bại", res.data?.message || "Mã xác thực không chính xác.");
      }
    } catch {
      toast.error("Lỗi xác thực", "Không thể hoàn tất mở khóa tài khoản lúc này.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => !loading && onClose()}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Modal Container */}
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
              onClick={onClose}
              disabled={loading}
              className="absolute top-5 right-5 p-2 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>

            {step === 1 ? (
              /* ================= STEP 1: HỎI CÓ MUỐN MỞ KHÓA ================= */
              <div>
                <div className="w-13 h-13 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4 shadow-xs">
                  <Lock className="w-6 h-6 stroke-[2.2]" />
                </div>

                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
                  Tài khoản đang bị khóa
                </h3>

                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                  Tài khoản gắn với email{" "}
                  <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">{email}</strong>{" "}
                  hiện đang trong trạng thái <span className="text-amber-600 dark:text-amber-400 font-bold">Vô hiệu hóa</span>.
                </p>

                <div className="mt-4 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200/80 dark:border-zinc-700/60 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-normal">
                    Bạn có muốn mở khóa lại tài khoản không? Chúng tôi sẽ gửi một mã xác thực 6 số về email của bạn để xác minh quyền sở hữu.
                  </p>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={loading}
                    className="w-full sm:w-1/2 h-11 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Hủy bỏ
                  </button>

                  <Button
                    type="button"
                    loading={loading}
                    onClick={handleRequestUnlockCode}
                    className="w-full sm:w-1/2 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-950/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Mở khóa ngay</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ) : (
              /* ================= STEP 2: NHẬP MÃ OTP ================= */
              <div>
                <div className="w-13 h-13 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 shadow-xs">
                  <KeyRound className="w-6 h-6 stroke-[2.2]" />
                </div>

                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
                  Nhập mã xác thực mở khóa
                </h3>

                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
                  Mã 6 chữ số đã được gửi tới email <strong className="text-zinc-900 dark:text-zinc-100">{email}</strong>. Vui lòng nhập mã để hoàn tất:
                </p>

                <form onSubmit={handleVerifyUnlock} className="mt-5 space-y-4">
                  <div>
                    <input
                      type="text"
                      maxLength={6}
                      autoFocus
                      placeholder="123456"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                      className="w-full h-12 text-center text-2xl font-mono font-bold tracking-[0.4em] rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/60 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all placeholder:text-zinc-300 dark:placeholder:text-zinc-600"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-zinc-500">Chưa nhận được mã?</span>
                    <button
                      type="button"
                      disabled={resendCooldown > 0 || loading}
                      onClick={handleRequestUnlockCode}
                      className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer disabled:opacity-50 disabled:no-underline flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
                      <span>{resendCooldown > 0 ? `Gửi lại sau (${resendCooldown}s)` : "Gửi lại mã"}</span>
                    </button>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      disabled={loading}
                      className="w-full sm:w-1/3 h-11 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      Quay lại
                    </button>

                    <Button
                      type="submit"
                      loading={loading}
                      className="w-full sm:w-2/3 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-950/20 active:scale-95 transition-all cursor-pointer"
                    >
                      Xác nhận mở khóa
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
