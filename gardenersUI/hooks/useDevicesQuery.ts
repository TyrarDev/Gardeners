"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";
import api from "@/lib/api";
import { DeviceSession, SessionStatusResult } from "@/types";
import { useAuthStore } from "@/stores/useAuthStore";
import { toast } from "@/components/ui/Toast";

// 1. Hook lấy danh sách tất cả thiết bị đang đăng nhập bằng TanStack Query
// Tự động kiểm tra Real-time theo chu kỳ 3s và đối soát thiết bị mới
export function useGetDevices() {
  const { isAuthenticated } = useAuthStore();
  const knownSessionIdsRef = useRef<Set<string> | null>(null);

  const query = useQuery({
    queryKey: ["devices"],
    queryFn: async (): Promise<DeviceSession[]> => {
      const res = await api.get<{ success: boolean; devices: DeviceSession[] }>("/api/devices");
      if (res.status === 200 && res.data?.success) {
        return res.data.devices || [];
      }
      return [];
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 2, // 2s
    refetchInterval: 3000, // Cập nhật real-time tự động mỗi 3 giây
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });

  // Đối soát phát hiện thiết bị mới xuất hiện
  useEffect(() => {
    if (!query.data || query.data.length === 0) return;

    const currentIds = new Set(query.data.map((d) => d.sessionId));

    if (knownSessionIdsRef.current !== null) {
      // Tìm thiết bị mới không có trong danh sách cũ
      const newlyAdded = query.data.filter(
        (d) => !knownSessionIdsRef.current!.has(d.sessionId) && !d.isCurrentDevice
      );

      if (newlyAdded.length > 0) {
        newlyAdded.forEach((dev) => {
          toast.info(
            `🔔 Thiết bị mới vừa đăng nhập: ${dev.deviceName}`,
            `${dev.location || "Việt Nam"} • IP: ${dev.ipAddress}`
          );
        });
      }
    }

    knownSessionIdsRef.current = currentIds;
  }, [query.data]);

  return query;
}

// 2. Hook xóa 1 thiết bị cụ thể bằng TanStack Query Mutation
export function useRevokeDevice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      const res = await api.delete<{ success: boolean; message: string }>(`/api/devices/${sessionId}`);
      if (res.status !== 200 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể đăng xuất thiết bị.");
      }
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Đã đăng xuất thiết bị thành công!");
      // Tự động làm mới cache danh sách thiết bị
      queryClient.invalidateQueries({ queryKey: ["devices"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Đã xảy ra lỗi khi đăng xuất thiết bị.");
    },
  });
}

// 3. Hook xóa tất cả các thiết bị khác bằng TanStack Query Mutation
export function useRevokeAllOtherDevices() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await api.post<{ success: boolean; message: string }>("/api/devices/revoke-all-others");
      if (res.status !== 200 || !res.data?.success) {
        throw new Error(res.data?.message || "Không thể đăng xuất tất cả các thiết bị khác.");
      }
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Đã đăng xuất tất cả các thiết bị khác thành công!");
      queryClient.invalidateQueries({ queryKey: ["devices"] });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Đã xảy ra lỗi khi thu hồi phiên thiết bị.");
    },
  });
}

// 4. Hook Heartbeat kiểm tra trạng thái token Redis theo chu kỳ 3s:
// Khi thiết bị này bị xóa từ xa, ngay lập tức hiển thị thông báo và văng ra ngoài màn hình đăng nhập
export function useDeviceHeartbeat() {
  const { isAuthenticated, logout } = useAuthStore();

  const { data } = useQuery<SessionStatusResult>({
    queryKey: ["session-status"],
    queryFn: async () => {
      const res = await api.get<SessionStatusResult>("/api/devices/check-status");
      return res.data;
    },
    enabled: isAuthenticated,
    refetchInterval: 3000, // Kiểm tra mỗi 3 giây
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    if (data?.isRevoked) {
      toast.error(data.message || "Thiết bị của bạn đã bị đăng xuất từ xa bởi người dùng!");
      logout();
      if (typeof window !== "undefined") {
        window.location.href = "/login?kicked=true";
      }
    }
  }, [data, logout]);
}

// 5. Hook kết nối SignalR WebSocket Real-time Hub
export function useDeviceRealtimeHub() {
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) return;

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7094";
    const hubUrl = `${baseUrl}/hubs/devices`;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        withCredentials: true,
        transport: signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000])
      .configureLogging(signalR.LogLevel.None)
      .build();

    // Khi có thiết bị mới đăng nhập -> Invalidate TanStack Query ngay lập tức
    connection.on("DeviceSessionCreated", (session) => {
      queryClient.invalidateQueries({ queryKey: ["devices"] });
      if (session?.deviceName) {
        toast.info(
          `🔔 Có thiết bị mới vừa đăng nhập: ${session.deviceName}`,
          `${session.location || "Việt Nam"} • IP: ${session.ipAddress || "Mới"}`
        );
      }
    });

    // Khi có thiết bị bị thu hồi -> Invalidate TanStack Query
    connection.on("DeviceSessionRevoked", () => {
      queryClient.invalidateQueries({ queryKey: ["devices"] });
      queryClient.invalidateQueries({ queryKey: ["session-status"] });
    });

    connection.on("AllOtherDevicesRevoked", () => {
      queryClient.invalidateQueries({ queryKey: ["devices"] });
      queryClient.invalidateQueries({ queryKey: ["session-status"] });
    });

    connection
      .start()
      .then(() => {
        // Connected successfully to Real-time SignalR Hub
      })
      .catch(() => {
        // Fallback polling vẫn đảm bảo 100% real-time
      });

    return () => {
      connection.stop();
    };
  }, [isAuthenticated, queryClient]);
}
