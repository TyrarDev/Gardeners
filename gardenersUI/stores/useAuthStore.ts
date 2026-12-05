import { create } from "zustand";
import api from "@/lib/api";
import { AuthStore, AuthResult, UserProfile } from "@/types";

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  isLoggingOut: false,
  authBanner: "",
  isUserNavOpen: false,
  isLogoutModalOpen: false,

  setUserNavOpen: (open) => set({ isUserNavOpen: open }),
  setLogoutModalOpen: (open) => set({ isLogoutModalOpen: open }),
  setAuthBanner: (url) => set({ authBanner: url }),

  // Khởi tạo phiên làm việc: gọi /api/auth/me để lấy thông tin từ HttpOnly Cookie
  // Không decode ở FE và không lưu token trong localStorage
  initAuth: async () => {
    try {
      const res = await api.get<{ success: boolean; user: UserProfile }>("/api/auth/me");
      if (res.status === 200 && res.data?.success && res.data.user) {
        set({
          user: res.data.user,
          isAuthenticated: true,
        });
      } else {
        set({
          user: null,
          isAuthenticated: false,
        });
      }
    } catch {
      set({
        user: null,
        isAuthenticated: false,
      });
    }
  },

  // Hàm chủ động lấy thông tin người dùng từ backend sau khi có cookie
  getMe: async () => {
    try {
      const res = await api.get<{ success: boolean; user: UserProfile }>("/api/auth/me");
      if (res.status === 200 && res.data?.success && res.data.user) {
        set({
          user: res.data.user,
          isAuthenticated: true,
        });
        return res.data.user;
      }
      set({ user: null, isAuthenticated: false });
      return null;
    } catch {
      set({ user: null, isAuthenticated: false });
      return null;
    }
  },

  fetchAuthBanner: async () => {
    try {
      const res = await api.get("/api/system-settings/auth-banner");
      const bannerUrl = res.data?.url || res.data?.value || "";
      if (bannerUrl) {
        set({ authBanner: bannerUrl });
      }
      return bannerUrl;
    } catch (err) {
      console.error("Lỗi khi tải ảnh banner:", err);
      return "";
    }
  },

  login: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/login", payload);
      if (res.status === 200 && res.data?.success) {
        // Backend tự động set HttpOnly Cookie "accessToken" & "refreshToken"
        // Lấy thông tin người dùng từ response hoặc gọi /api/auth/me
        if (res.data.user) {
          set({
            user: res.data.user,
            isAuthenticated: true,
            isUserNavOpen: true, // Tự động trượt thanh nav từ góc phải sang 250-300px khi đăng nhập xong
          });
        } else {
          const userRes = await api.get<{ success: boolean; user: UserProfile }>("/api/auth/me");
          if (userRes.data?.user) {
            set({
              user: userRes.data.user,
              isAuthenticated: true,
              isUserNavOpen: true, // Tự động trượt thanh nav từ góc phải sang 250-300px khi đăng nhập xong
            });
          }
        }
      }
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/register", payload);
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  verifyEmail: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/verify-email", payload);
      if (res.status === 200 && res.data?.success) {
        // Cookie đã được backend gán tự động
        if (res.data.user) {
          set({
            user: res.data.user,
            isAuthenticated: true,
          });
        }
      }
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  resendCode: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/resend-code", payload);
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  forgotPassword: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/forgot-password", payload);
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  resetPassword: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/reset-password", payload);
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  changePassword: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/change-password", payload);
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  socialLogin: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/social-login", payload);
      if (res.status === 200 && res.data?.success) {
        if (res.data.user) {
          set({
            user: res.data.user,
            isAuthenticated: true,
          });
        }
      }
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoggingOut: true });
    try {
      await api.post("/api/auth/logout");
    } catch {
      // Bỏ qua lỗi kết nối khi logout
    } finally {
      if (typeof window !== "undefined") {
        try {
          localStorage.removeItem("gardeners_admin_active_task");
          localStorage.removeItem("gardeners_admin_settings_tab");
          localStorage.removeItem("gardeners_admin_profile_tab");
          localStorage.removeItem("gardeners_profile_active_tab");
          localStorage.removeItem("gardeners_orders_active_tab");
          sessionStorage.removeItem("just_logged_in");
        } catch {}
      }
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isUserNavOpen: false,
        isLogoutModalOpen: false,
        isLoggingOut: true,
      });
      setTimeout(() => {
        set({ isLoggingOut: false });
      }, 1500);
    }
  },

  updateUserProfile: (updates: Partial<UserProfile>) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    }));
  },

  disableAccount: async () => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/disable-account");
      if (res.status === 200 && res.data?.success) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isUserNavOpen: false,
          isLogoutModalOpen: false,
        });
      }
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  sendUnlockOtp: async (email: string) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/send-unlock-otp", { email });
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  unlockAccount: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await api.post<AuthResult>("/api/auth/unlock-account", payload);
      if (res.status === 200 && res.data?.success && res.data.user) {
        set({
          user: res.data.user,
          isAuthenticated: true,
        });
      }
      return { status: res.status, data: res.data };
    } finally {
      set({ isLoading: false });
    }
  },

  refreshToken: async () => {
    try {
      const res = await api.post<AuthResult>("/api/auth/refresh-token");
      if (res.status === 200 && res.data?.success && res.data.user) {
        set({
          user: res.data.user,
          isAuthenticated: true,
        });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },
}));

export default useAuthStore;
