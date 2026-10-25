"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  X,
  Mail,
  RotateCw,
  Clock,
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useSecuritySessionStore } from "@/stores/useSecuritySessionStore";
import { useAuthStore } from "@/stores/useAuthStore";

export default function SecurityVerificationModal() {
  const {
    isModalOpen,
    isSendingOtp,
    isVerifyingOtp,
    pendingTitle,
    demoCode,
    maskedEmail,
    verifyOtp,
    sendOtp,
    closeModal,
  } = useSecuritySessionStore();

  const user = useAuthStore((state) => state.user);

  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first input when modal opens
  useEffect(() => {
    if (isModalOpen) {
      setDigits(["", "", "", "", "", ""]);
      setResendCooldown(60);
      const timer = setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isModalOpen]);

  // Resend countdown timer
  useEffect(() => {
    if (!isModalOpen || resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isModalOpen, resendCooldown]);

  const displayEmail =
    maskedEmail ||
    (user?.email
      ? user.email.replace(/(.{2})(.*)(?=@)/, (_m, c1, rest) => c1 + "*".repeat(rest.length))
      : "email đăng ký của bạn");

  const handleDigitChange = (index: number, val: string) => {
    // Only allow single digit or handle paste
    const cleanVal = val.replace(/\D/g, "");

    if (cleanVal.length > 1) {
      // Pasted full code or multiple digits
      const nextDigits = [...digits];
      for (let i = 0; i < 6; i++) {
        if (cleanVal[i]) {
          nextDigits[i] = cleanVal[i];
        }
      }
      setDigits(nextDigits);
      const nextFocus = Math.min(cleanVal.length, 5);
      inputRefs.current[nextFocus]?.focus();

      if (cleanVal.length >= 6) {
        verifyOtp(cleanVal.slice(0, 6));
      }
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = cleanVal;
    setDigits(nextDigits);

    if (cleanVal && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto submit if all 6 digits filled
    if (cleanVal && nextDigits.every((d) => d !== "")) {
      verifyOtp(nextDigits.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedData) return;

    const nextDigits = [...digits];
    for (let i = 0; i < pastedData.length; i++) {
      nextDigits[i] = pastedData[i];
    }
    setDigits(nextDigits);

    if (pastedData.length === 6) {
      verifyOtp(pastedData);
    } else {
      inputRefs.current[Math.min(pastedData.length, 5)]?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = digits.join("");
    if (fullCode.length !== 6) return;
    verifyOtp(fullCode);
  };

  const handleResend = () => {
    if (resendCooldown > 0 || isSendingOtp) return;
    sendOtp();
    setResendCooldown(60);
  };

  const handleUseDemoCode = (code: string) => {
    const chars = code.split("").slice(0, 6);
    setDigits(chars);
    verifyOtp(code);
  };

  if (!isModalOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 select-none">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeModal}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/90 dark:border-zinc-800 shadow-2xl p-6 sm:p-8 overflow-hidden z-10"
        >
          {/* Subtle top background glow */}
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-40 bg-emerald-500/10 dark:bg-emerald-500/20 blur-3xl pointer-events-none rounded-full" />

          {/* Close button */}
          <button
            onClick={closeModal}
            className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon Header */}
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 mb-4">
              <ShieldCheck className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              Xác thực bảo mật phiên 60 phút
            </h3>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 max-w-xs leading-relaxed">
              {pendingTitle ? (
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 block mb-1">
                  Yêu cầu: {pendingTitle}
                </span>
              ) : null}
              Để bảo vệ tài khoản, vui lòng nhập mã OTP gồm 6 chữ số gửi đến email{" "}
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                {displayEmail}
              </span>
            </p>
          </div>

          {/* 6-Digit OTP Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="flex justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputRefs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  disabled={isVerifyingOtp}
                  className="w-11 sm:w-12 h-13 sm:h-14 text-center text-xl font-extrabold rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-900 focus:ring-4 focus:ring-emerald-500/15 focus:outline-none transition-all disabled:opacity-50"
                />
              ))}
            </div>

            {/* Demo / Quick fill button if available in dev */}
            {demoCode ? (
              <div className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="text-xs text-amber-700 dark:text-amber-300">
                  Mã OTP đã tạo: <strong>{demoCode}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleUseDemoCode(demoCode)}
                  className="ml-auto text-xs font-bold text-amber-700 dark:text-amber-300 underline hover:text-amber-900 cursor-pointer"
                >
                  Điền nhanh
                </button>
              </div>
            ) : null}

            {/* Note banner explaining the 60-minute duration */}
            <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50">
              <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-[11px] sm:text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                Sau khi xác nhận thành công, phiên bảo mật sẽ được duy trì trong{" "}
                <strong>60 phút</strong>. Bạn có thể tự do đổi mật khẩu, bật 2FA hay sửa thông tin mà
                không phải nhập lại mã.
              </p>
            </div>

            {/* Action buttons */}
            <div className="space-y-3 pt-1">
              <button
                type="submit"
                disabled={digits.join("").length !== 6 || isVerifyingOtp}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isVerifyingOtp ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    Đang xác thực...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    Xác nhận mã &amp; Kích hoạt 60 phút
                  </>
                )}
              </button>

              {/* Resend button */}
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 px-1">
                <span>Không nhận được mã?</span>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || isSendingOtp}
                  className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer flex items-center gap-1"
                >
                  {isSendingOtp && <RotateCw className="w-3 h-3 animate-spin" />}
                  {resendCooldown > 0 ? `Gửi lại sau (${resendCooldown}s)` : "Gửi lại mã mới"}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
