import { create } from "zustand";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import { SecuritySessionStatus, AuthResult } from "@/types";

interface SecuritySessionState {
  isActive: boolean;
  expiresAt: number | null; // Milliseconds timestamp
  remainingMinutes: number;
  email: string;
  maskedEmail: string;
  demoCode: string | null;

  isModalOpen: boolean;
  isSendingOtp: boolean;
  isVerifyingOtp: boolean;
  pendingTitle: string;
  pendingAction: (() => void | Promise<void>) | null;

  // Actions
  checkStatus: () => Promise<boolean>;
  sendOtp: () => Promise<boolean>;
  verifyOtp: (code: string) => Promise<boolean>;
  lockSession: () => Promise<void>;
  requireVerification: (title: string, action: () => void | Promise<void>) => Promise<void>;
  closeModal: () => void;
  openModalManually: (title?: string) => void;
}

export const useSecuritySessionStore = create<SecuritySessionState>((set, get) => ({
  isActive: false,
  expiresAt: null,
  remainingMinutes: 0,
  email: "",
  maskedEmail: "",
  demoCode: null,

  isModalOpen: false,
  isSendingOtp: false,
  isVerifyingOtp: false,
  pendingTitle: "",
  pendingAction: null,

  closeModal: () => {
    set({
      isModalOpen: false,
      pendingAction: null,
      pendingTitle: "",
    });
  },

  openModalManually: (title = "Xác nhận bảo mật tài khoản") => {
    set({
      isModalOpen: true,
      pendingTitle: title,
      pendingAction: null,
    });
    get().sendOtp();
  },

  checkStatus: async () => {
    try {
      const res = await api.get<{ success: boolean; data: SecuritySessionStatus }>(
        "/api/auth/security-session/status"
      );
      if (res.status === 200 && res.data?.success && res.data.data) {
        const data = res.data.data;
        const expTime = data.expiresAt ? new Date(data.expiresAt).getTime() : null;
        const now = Date.now();
        const active = data.isActive && expTime !== null && expTime > now;

        set({
          isActive: active,
          expiresAt: expTime,
          remainingMinutes: active && expTime ? Math.max(1, Math.ceil((expTime - now) / 60000)) : 0,
          email: data.email || "",
          maskedEmail: data.maskedEmail || "",
          demoCode: data.demoCode || null,
        });
        return active;
      }
    } catch {
      // Offline fallback: check local expiresAt
      const { expiresAt } = get();
      if (expiresAt && expiresAt > Date.now()) {
        const remaining = Math.max(1, Math.ceil((expiresAt - Date.now()) / 60000));
        set({ isActive: true, remainingMinutes: remaining });
        return true;
      }
    }
    set({ isActive: false, remainingMinutes: 0 });
    return false;
  },

  sendOtp: async () => {
    set({ isSendingOtp: true });
    toast.info("Đã gửi mã xác thực", "Hệ thống đang chuyển mã OTP vào hộp thư của bạn ngầm.");
    try {
      const res = await api.post<AuthResult>("/api/auth/security-session/send-code");
      if (res.status === 200 && res.data?.success) {
        // Extract demo code if present in message or response
        let foundCode: string | null = null;
        const msg = res.data.message || "";
        const codeMatch = msg.match(/\b\d{6}\b/);
        if (codeMatch) {
          foundCode = codeMatch[0];
        }

        set({
          isSendingOtp: false,
          demoCode: foundCode,
        });

        toast.success("Mã xác thực đã gửi", res.data.message);
        return true;
      } else {
        toast.error("Không thể gửi mã OTP", res.data?.message || "Vui lòng thử lại sau.");
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Vui lòng kiểm tra kết nối mạng.";
      toast.error("Lỗi gửi mã OTP", errMsg);
    } finally {
      set({ isSendingOtp: false });
    }
    return false;
  },

  verifyOtp: async (code: string) => {
    set({ isVerifyingOtp: true });
    try {
      const res = await api.post<{
        success: boolean;
        message: string;
        status?: SecuritySessionStatus;
      }>("/api/auth/security-session/verify-code", { code });

      if (res.status === 200 && res.data?.success) {
        const expiresAt = Date.now() + 60 * 60 * 1000; // 60 minutes
        set({
          isActive: true,
          expiresAt,
          remainingMinutes: 60,
          isModalOpen: false,
          isVerifyingOtp: false,
        });

        toast.success(
          "Xác thực bảo mật thành công!",
          "Bạn có 60 phút để thực hiện thay đổi mật khẩu, bảo mật và thông tin cá nhân."
        );

        // Execute pending action if any
        const action = get().pendingAction;
        if (action) {
          set({ pendingAction: null, pendingTitle: "" });
          try {
            await action();
          } catch (err) {
            console.error("Error executing pending action:", err);
          }
        }
        return true;
      } else {
        toast.error("Mã không hợp lệ", res.data?.message || "Mã OTP không đúng hoặc đã hết hạn.");
      }
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Mã OTP không hợp lệ hoặc đã hết hạn.";
      toast.error("Xác thực thất bại", errMsg);
    } finally {
      set({ isVerifyingOtp: false });
    }
    return false;
  },

  lockSession: async () => {
    try {
      await api.post("/api/auth/security-session/lock");
    } catch {
      // ignore
    }
    set({
      isActive: false,
      expiresAt: null,
      remainingMinutes: 0,
      demoCode: null,
    });
    toast.info("Đã khóa bảo mật", "Phiên bảo mật 60 phút đã được kết thúc thành công.");
  },

  requireVerification: async (title: string, action: () => void | Promise<void>) => {
    const { isActive, expiresAt } = get();
    const now = Date.now();

    // If currently active and still within 60 minutes
    if (isActive && expiresAt !== null && expiresAt > now) {
      await action();
      return;
    }

    // Otherwise check with backend once in case session was refreshed
    const backendActive = await get().checkStatus();
    if (backendActive) {
      await action();
      return;
    }

    // Require verification: store pending action, open modal, send OTP
    set({
      isModalOpen: true,
      pendingTitle: title,
      pendingAction: action,
    });
    get().sendOtp();
  },
}));
