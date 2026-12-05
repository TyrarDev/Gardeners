"use client";

import React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Database, Loader2, RefreshCw, Server, Trash2, Zap } from "lucide-react";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";

interface CacheStats {
  connected: boolean;
  provider: string;
  endpoint: string;
  usedMemory: string;
  totalCacheKeys: number;
  deviceSessionKeys: number;
  namespaces?: Record<string, number>;
}

const NAMESPACE_LABELS: { key: string; label: string }[] = [
  { key: "products", label: "Sản phẩm & Đánh giá" },
  { key: "categories", label: "Danh mục vật tư" },
  { key: "vouchers", label: "Mã giảm giá Voucher" },
  { key: "guides", label: "Cẩm nang & Tri thức" },
  { key: "settings", label: "Cấu hình hệ thống" },
];

export default function RedisCacheMonitorCard() {
  const queryClient = useQueryClient();

  const {
    data: stats,
    isFetching: loading,
    refetch: loadStats,
  } = useQuery({
    queryKey: ["admin-redis-cache-stats"],
    queryFn: async (): Promise<CacheStats | null> => {
      const res = await api.get<CacheStats>("/api/admin/system/cache-stats");
      return res.status === 200 && res.data ? res.data : null;
    },
    staleTime: 10 * 1000,
    refetchInterval: 30 * 1000,
  });

  const clearMutation = useMutation({
    mutationFn: async ({ prefix }: { prefix: string; label: string }) => {
      const res = await api.post(
        `/api/admin/system/cache-clear?prefix=${encodeURIComponent(prefix)}`
      );
      if (res.status < 200 || res.status >= 300) {
        throw new Error("Không thể xóa Cache.");
      }
      return res.data;
    },
    onSuccess: (data, variables) => {
      toast.success(
        "Đã làm mới Cache",
        data?.message || `Đã xóa bộ nhớ đệm ${variables.label}.`
      );
      // Đồng bộ làm mới cả TanStack Query ở Client lẫn thống kê Redis ở Server
      queryClient.invalidateQueries({ queryKey: ["admin-redis-cache-stats"] });
      if (variables.prefix === "all") {
        queryClient.invalidateQueries({ queryKey: ["products"] });
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        queryClient.invalidateQueries({ queryKey: ["vouchers"] });
        queryClient.invalidateQueries({ queryKey: ["guides"] });
        queryClient.invalidateQueries({ queryKey: ["system-settings-public"] });
      } else {
        queryClient.invalidateQueries({ queryKey: [variables.prefix] });
      }
    },
    onError: () => {
      toast.error("Lỗi kết nối", "Không thể gọi API làm mới Redis Cache.");
    },
  });

  const clearingKey = clearMutation.isPending ? clearMutation.variables?.prefix ?? null : null;

  return (
    <div className="p-4 sm:p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                Bộ nhớ đệm Phân tán Redis Cache (Docker)
              </h4>
              {stats && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    stats.connected
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                      : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                  }`}
                >
                  <Zap className="w-3 h-3" />
                  <span>{stats.provider}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Kết hợp Cache 2 tầng: TanStack Query (Client) + Redis 7 (Server) cho Sản phẩm, Danh mục, Voucher, Cẩm nang &amp; Cấu hình.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => loadStats()}
            disabled={loading}
            className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Cập nhật thống kê Redis"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={() => clearMutation.mutate({ prefix: "all", label: "toàn hệ thống" })}
            disabled={clearingKey !== null}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
          >
            {clearingKey === "all" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>Xóa toàn bộ Cache</span>
          </button>
        </div>
      </div>

      {stats ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
              <p className="text-[11px] text-zinc-500 flex items-center gap-1">
                <Server className="w-3 h-3 text-zinc-400" /> Máy chủ Redis
              </p>
              <p className="text-xs font-extrabold font-mono text-zinc-900 dark:text-zinc-100 mt-1 truncate">
                {stats.endpoint}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
              <p className="text-[11px] text-zinc-500">Bộ nhớ RAM Redis</p>
              <p className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {stats.usedMemory}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
              <p className="text-[11px] text-zinc-500">Khóa Cache dữ liệu</p>
              <p className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {stats.totalCacheKeys} khóa
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
              <p className="text-[11px] text-zinc-500">Phiên thiết bị (Session)</p>
              <p className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
                {stats.deviceSessionKeys} phiên
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {NAMESPACE_LABELS.map((ns) => {
              const count = stats.namespaces?.[ns.key] ?? 0;
              return (
                <div
                  key={ns.key}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-200 truncate">
                      {ns.label}
                    </p>
                    <p className="text-[10px] text-zinc-400 font-mono">{count} key</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => clearMutation.mutate({ prefix: ns.key, label: ns.label })}
                    disabled={clearingKey !== null}
                    className="px-2 py-1 rounded-lg text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-zinc-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
                    title={`Làm mới cache ${ns.label}`}
                  >
                    {clearingKey === ns.key ? "..." : "Xóa"}
                  </button>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <p className="text-xs text-zinc-500">
          {loading
            ? "Đang kiểm tra kết nối Redis..."
            : "Khởi động lại Backend API để xem thống kê chi tiết Redis Cache."}
        </p>
      )}
    </div>
  );
}
