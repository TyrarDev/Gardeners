"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as signalR from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, Package, Trash2 } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { toast } from "@/components/ui/Toast";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7094";

export default function NotificationBell() {
  const { isAuthenticated, user } = useAuthStore();
  const { items, addNotification, markAsRead, markAllAsRead, clearAll } =
    useNotificationStore();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (!mounted || !isAuthenticated || !user?.id) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/hubs/devices`, {
        transport:
          signalR.HttpTransportType.WebSockets | signalR.HttpTransportType.LongPolling,
        withCredentials: true,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.None)
      .build();

    connection.on(
      "OrderStatusChanged",
      (payload: {
        orderId: string;
        orderCode: string;
        orderStatus: string;
        paymentStatus: string;
      }) => {
        if (!payload?.orderCode) return;
        const msg = `Đơn hàng ${payload.orderCode} đã chuyển sang trạng thái "${payload.orderStatus}".`;
        addNotification({
          orderId: payload.orderId,
          orderCode: payload.orderCode,
          orderStatus: payload.orderStatus,
          paymentStatus: payload.paymentStatus,
          message: msg,
        });
        toast.info("Cập nhật đơn hàng", msg);
        queryClient.invalidateQueries({ queryKey: ["orders"] });
      }
    );

    connection.start().catch(() => {});

    return () => {
      connection.stop().catch(() => {});
    };
  }, [mounted, isAuthenticated, user?.id, addNotification, queryClient]);

  if (!mounted || !isAuthenticated) return null;

  const unreadCount = items.filter((i) => !i.read).length;

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Thông báo đơn hàng"
        title="Thông báo trạng thái đơn hàng"
        className="relative p-2 rounded-full text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-rose-600 text-[10px] font-bold text-white animate-pulse">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
              Thông báo đơn hàng ({unreadCount})
            </span>
            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:underline cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Đọc hết</span>
                </button>
              )}
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="p-1 text-zinc-400 hover:text-rose-500 cursor-pointer"
                  title="Xóa tất cả thông báo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
            {items.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-400">
                Chưa có thông báo mới. Khi đơn hàng cập nhật trạng thái sẽ báo ngay tại đây.
              </div>
            ) : (
              items.map((n) => (
                <Link
                  key={n.id}
                  href="/orders"
                  onClick={() => {
                    markAsRead(n.id);
                    setOpen(false);
                  }}
                  className={`flex items-start gap-3 p-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors ${
                    !n.read ? "bg-emerald-50/40 dark:bg-emerald-950/20" : ""
                  }`}
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Package className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {n.message}
                    </p>
                    <p className="text-[10px] text-zinc-400 mt-1">
                      {new Date(n.createdAt).toLocaleString("vi-VN")}
                    </p>
                  </div>
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                  )}
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
