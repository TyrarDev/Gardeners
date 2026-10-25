"use client";

import React, { useState } from "react";
import { QueryClient, QueryClientProvider, onlineManager } from "@tanstack/react-query";
import { useDeviceHeartbeat, useDeviceRealtimeHub } from "@/hooks/useDevicesQuery";

// Component con lắng nghe trạng thái phiên làm việc và kết nối Real-time WebSocket
function DeviceHeartbeatWatcher() {
  useDeviceHeartbeat();
  useDeviceRealtimeHub();
  return null;
}

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 30, // 30 giây: Dữ liệu luôn tươi mới
            gcTime: 1000 * 60 * 10, // 10 phút: Giữ cache bộ nhớ
            refetchOnWindowFocus: true, // Tự động cập nhật dữ liệu mới nhất khi người dùng quay lại tab mà không cần F5
            refetchOnReconnect: "always", // Tự động refetch toàn bộ query ngay khi có mạng/máy chủ hoạt động lại
            refetchOnMount: true, // Luôn kiểm tra dữ liệu mới khi component xuất hiện
            retry: (failureCount) => failureCount < 2,
          },
          mutations: {
            retry: 1,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <DeviceHeartbeatWatcher />
      {children}
    </QueryClientProvider>
  );
}
