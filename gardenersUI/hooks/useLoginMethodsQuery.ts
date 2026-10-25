"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { LoginMethodsResult, AuthResult } from "@/types";
import { useAuthStore } from "@/stores/useAuthStore";
import { toast } from "@/components/ui/Toast";

// 1. Hook lấy thông tin các phương thức đăng nhập và passkeys
export function useGetLoginMethods() {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: ["login-methods"],
    queryFn: async (): Promise<LoginMethodsResult> => {
      const res = await api.get<{ success: boolean; data: LoginMethodsResult }>("/api/auth/login-methods");
      if (res.status === 200 && res.data?.success && res.data.data) {
        return res.data.data;
      }
      return {
        hasPassword: true,
        google: { isLinked: false },
        facebook: { isLinked: false },
        zalo: { isLinked: false },
        passkeys: [],
      };
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 30, // 30s
  });
}

// 2. Hook liên kết mạng xã hội (Google, Facebook, Zalo)
export function useLinkSocial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { provider: string; token?: string; email?: string; name?: string }) => {
      const res = await api.post<AuthResult>("/api/auth/link-social", payload);
      if (res.status >= 400 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể liên kết tài khoản.");
      }
      return res.data;
    },
    onSuccess: (data) => {
      toast.success("Thành công!", data.message || "Đã liên kết tài khoản mạng xã hội thành công.");
      queryClient.invalidateQueries({ queryKey: ["login-methods"] });
    },
    onError: (error: Error) => {
      toast.error("Liên kết thất bại", error.message);
    },
  });
}

// 3. Hook hủy liên kết mạng xã hội
export function useUnlinkSocial() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (provider: string) => {
      const res = await api.delete<AuthResult>(`/api/auth/unlink-social/${provider}`);
      if (res.status >= 400 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể hủy liên kết tài khoản.");
      }
      return res.data;
    },
    onSuccess: (data) => {
      toast.success("Thành công!", data.message || "Đã hủy liên kết tài khoản mạng xã hội.");
      queryClient.invalidateQueries({ queryKey: ["login-methods"] });
    },
    onError: (error: Error) => {
      toast.error("Hủy liên kết thất bại", error.message);
    },
  });
}

// 4. Hook thêm Passkey mới
export function useAddPasskey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: { credentialId: string; publicKey?: string; deviceName?: string }) => {
      const res = await api.post<AuthResult>("/api/auth/passkeys", payload);
      if (res.status >= 400 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể đăng ký Passkey.");
      }
      return res.data;
    },
    onSuccess: (data) => {
      toast.success("Đăng ký thành công!", data.message || "Đã thiết lập khóa Passkey bảo mật mới.");
      queryClient.invalidateQueries({ queryKey: ["login-methods"] });
    },
    onError: (error: Error) => {
      toast.error("Thêm Passkey thất bại", error.message);
    },
  });
}

// 5. Hook xóa Passkey
export function useDeletePasskey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (passkeyId: string) => {
      const res = await api.delete<AuthResult>(`/api/auth/passkeys/${passkeyId}`);
      if (res.status >= 400 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể xóa Passkey.");
      }
      return res.data;
    },
    onSuccess: (data) => {
      toast.success("Thành công!", data.message || "Đã xóa khóa Passkey.");
      queryClient.invalidateQueries({ queryKey: ["login-methods"] });
    },
    onError: (error: Error) => {
      toast.error("Xóa Passkey thất bại", error.message);
    },
  });
}

// 6. Hook xóa TẤT CẢ Passkey
export function useDeleteAllPasskeys() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await api.delete<AuthResult>("/api/auth/passkeys");
      if (res.status >= 400 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể xóa tất cả Passkey.");
      }
      return res.data;
    },
    onSuccess: (data) => {
      toast.success("Thành công!", data.message || "Đã xóa toàn bộ khóa Passkey.");
      queryClient.invalidateQueries({ queryKey: ["login-methods"] });
    },
    onError: (error: Error) => {
      toast.error("Xóa tất cả Passkey thất bại", error.message);
    },
  });
}
