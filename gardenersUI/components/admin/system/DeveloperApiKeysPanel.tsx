"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Plus,
  Power,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import api from "@/lib/api";
import Select from "@/components/ui/Select";
import { toast } from "@/components/ui/Toast";
import { showApiErrorModal } from "@/lib/adminErrors";

interface DeveloperApiKeyItem {
  id: string;
  name: string;
  apiKey: string;
  rateLimitPerMinute: number;
  isActive: boolean;
  createdAt: string;
  totalRequests: number;
  lastUsedAt?: string | null;
  lastEndpoint?: string | null;
}

interface DeveloperStatsSummary {
  totalKeys: number;
  activeKeys: number;
  totalPublicApiCalls: number;
  totalApiKeyCalls: number;
  rejectedCalls: number;
}

export default function DeveloperApiKeysPanel({
  onSelectKeyForTest,
  embedded = false,
  readOnly = false,
}: {
  onSelectKeyForTest?: (key: string) => void;
  embedded?: boolean;
  readOnly?: boolean;
}) {
  const [summary, setSummary] = useState<DeveloperStatsSummary>({
    totalKeys: 0,
    activeKeys: 0,
    totalPublicApiCalls: 0,
    totalApiKeyCalls: 0,
    rejectedCalls: 0,
  });
  const [keys, setKeys] = useState<DeveloperApiKeyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [newName, setNewName] = useState("");
  const [newRateLimit, setNewRateLimit] = useState("120");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadKeys = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/developer/api-keys");
      if (res.status >= 200 && res.status < 300 && res.data) {
        if (res.data.summary) setSummary(res.data.summary);
        setKeys(Array.isArray(res.data.items) ? res.data.items : []);
      }
    } catch {
      // ignore if backend not restarted yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKeys();
  }, [loadKeys]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.warning("Thiếu tên đối tác", "Vui lòng nhập tên ứng dụng hoặc đối tác.");
      return;
    }
    setCreating(true);
    try {
      const res = await api.post("/api/admin/developer/api-keys", {
        name: newName.trim(),
        rateLimitPerMinute: Number(newRateLimit) || 120,
      });
      if (res.status >= 200 && res.status < 300 && res.data?.success) {
        const createdId = res.data.item?.id;
        if (createdId) {
          setRevealedIds((prev) => ({ ...prev, [createdId]: true }));
        }
        if (res.data.dashboard) {
          setSummary(res.data.dashboard.summary);
          setKeys(res.data.dashboard.items || []);
        } else {
          loadKeys();
        }
        setNewName("");
        toast.success("Đã tạo X-API-Key", `Đã cấp khóa API mới cho "${newName.trim()}".`);
      } else {
        showApiErrorModal(res.status, res.data, "POST /api/admin/developer/api-keys");
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể tạo API Key mới.");
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (item: DeveloperApiKeyItem) => {
    try {
      const res = await api.put(`/api/admin/developer/api-keys/${item.id}/toggle`);
      if (res.status >= 200 && res.status < 300 && res.data?.dashboard) {
        setSummary(res.data.dashboard.summary);
        setKeys(res.data.dashboard.items || []);
        toast.success(
          res.data.isActive ? "Đã kích hoạt lại" : "Đã tạm ngưng",
          `API Key "${item.name}" hiện ${res.data.isActive ? "đang hoạt động" : "đã tạm khóa"}.`
        );
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể đổi trạng thái API Key.");
    }
  };

  const handleDelete = (item: DeveloperApiKeyItem) => {
    const idx = keys.findIndex((k) => k.id === item.id);
    setKeys((prev) => prev.filter((k) => k.id !== item.id));

    const restore = () => {
      setKeys((prev) => {
        if (prev.some((k) => k.id === item.id)) return prev;
        const next = [...prev];
        const pos = idx >= 0 && idx <= next.length ? idx : 0;
        next.splice(pos, 0, item);
        return next;
      });
    };

    toast.undo({
      title: "Đã thu hồi API Key",
      description: `Khóa "${item.name}" sẽ bị xóa vĩnh viễn sau 5 giây.`,
      durationMs: 5000,
      undoSuccessMessage: `Đã khôi phục API Key "${item.name}".`,
      onUndo: restore,
      onCommit: async () => {
        try {
          const res = await api.delete(`/api/admin/developer/api-keys/${item.id}`);
          if (res.status >= 200 && res.status < 300 && res.data?.dashboard) {
            setSummary(res.data.dashboard.summary);
          } else {
            restore();
          }
        } catch {
          restore();
        }
      },
    });
  };

  const copyKey = (id: string, keyVal: string) => {
    navigator.clipboard.writeText(keyVal);
    setCopiedId(id);
    toast.success("Đã sao chép", "Đã sao chép mã X-API-Key vào clipboard.");
    setTimeout(() => setCopiedId(null), 1800);
  };

  const maskKey = (raw: string) =>
    raw.length > 14 ? `${raw.slice(0, 12)}••••••••••••${raw.slice(-4)}` : "••••••••";

  return (
    <div
      className={
        embedded
          ? "space-y-4"
          : "bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-4"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!embedded ? (
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Quản lý X-API-Key & Thống kê lưu lượng Đối tác</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Cấp khóa <code>X-API-Key</code> riêng cho từng đối tác tích hợp để cấu hình hạn mức Rate Limit độc lập và theo dõi số lượt gọi thực tế.
            </p>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Mỗi khóa <code>X-API-Key</code> (định dạng <code>gdk_live_...</code>) có hạn mức truy cập riêng theo phút và được theo dõi số lượt gọi thời gian thực.
          </p>
        )}

        <div className="flex items-center gap-2 ml-auto">
          {embedded && (
            <Link
              href="/admin?task=developer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-300 dark:hover:bg-indigo-900/60 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Mở Cổng Nhà phát triển</span>
            </Link>
          )}
          <button
            type="button"
            onClick={loadKeys}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Làm mới số liệu</span>
          </button>
        </div>
      </div>

      {/* Traffic Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
          <p className="text-[11px] text-zinc-500">Tổng lượt gọi Public API</p>
          <p className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100 mt-0.5 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-600" />
            {summary.totalPublicApiCalls.toLocaleString("vi-VN")}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
          <p className="text-[11px] text-zinc-500">Lượt gọi qua X-API-Key</p>
          <p className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
            {summary.totalApiKeyCalls.toLocaleString("vi-VN")}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
          <p className="text-[11px] text-zinc-500">API Key đang hoạt động</p>
          <p className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
            {summary.activeKeys} / {summary.totalKeys}
          </p>
        </div>
        <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
          <p className="text-[11px] text-zinc-500">Bị từ chối (Key lỗi / Vượt hạn mức)</p>
          <p className="text-lg font-extrabold text-rose-600 dark:text-rose-400 mt-0.5 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            {summary.rejectedCalls.toLocaleString("vi-VN")}
          </p>
        </div>
      </div>

      {/* Create Key Form */}
      {!readOnly ? (
        <form
          onSubmit={handleCreate}
          className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-2xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-200/60 dark:border-indigo-900/40"
        >
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Tên đối tác / ứng dụng (VD: App Nông Trại IoT, Google Sheets...)"
            className="flex-1 px-3.5 py-2 rounded-xl text-xs bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
          />
          <div className="w-full sm:w-52 shrink-0">
            <Select
              size="sm"
              searchable={false}
              value={newRateLimit}
              onChange={(v) => setNewRateLimit(String(v))}
              options={[
                { value: "30", label: "Hạn mức: 30 req / phút" },
                { value: "60", label: "Hạn mức: 60 req / phút" },
                { value: "120", label: "Hạn mức: 120 req / phút" },
                { value: "300", label: "Hạn mức: 300 req / phút" },
                { value: "1000", label: "Hạn mức: 1.000 req / phút" },
              ]}
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer shrink-0 disabled:opacity-60"
          >
            {creating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>Tạo API Key</span>
          </button>
        </form>
      ) : (
        <div className="p-3 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/60 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Chế độ chỉ xem — Vai trò hiện tại không có quyền cấp mới hoặc thu hồi khóa X-API-Key.
        </div>
      )}

      {/* Keys Table */}
      {keys.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-800/70 text-zinc-500">
              <tr>
                <th className="px-3.5 py-2.5 font-bold">Đối tác / Ứng dụng</th>
                <th className="px-3.5 py-2.5 font-bold">Mã X-API-Key</th>
                <th className="px-3.5 py-2.5 font-bold">Hạn mức</th>
                <th className="px-3.5 py-2.5 font-bold">Lượt gọi</th>
                <th className="px-3.5 py-2.5 font-bold">Hoạt động gần nhất</th>
                {!readOnly && <th className="px-3.5 py-2.5 font-bold text-right">Thao tác</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {keys.map((k) => {
                const shown = Boolean(revealedIds[k.id]);
                return (
                  <tr key={k.id}>
                    <td className="px-3.5 py-2.5">
                      <p className="font-bold text-zinc-900 dark:text-zinc-100">{k.name}</p>
                      <span
                        className={`inline-block mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          k.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                        }`}
                      >
                        {k.isActive ? "Đang bật" : "Đã khóa"}
                      </span>
                    </td>

                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <code className="font-mono text-[11px] bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-800 dark:text-zinc-200">
                          {shown ? k.apiKey : maskKey(k.apiKey)}
                        </code>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((p) => ({ ...p, [k.id]: !p[k.id] }))
                          }
                          className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                          title={shown ? "Ẩn khóa" : "Hiện khóa"}
                        >
                          {shown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyKey(k.id, k.apiKey)}
                          className="p-1 text-zinc-400 hover:text-emerald-600 cursor-pointer"
                          title="Sao chép X-API-Key"
                        >
                          {copiedId === k.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {onSelectKeyForTest && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectKeyForTest(k.apiKey);
                              toast.info("Đã điền khóa test", `Đang dùng khóa "${k.name}" cho nút Thử gọi API bên dưới.`);
                            }}
                            className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer ml-1"
                          >
                            Dùng thử
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="px-3.5 py-2.5 font-semibold text-zinc-700 dark:text-zinc-300">
                      {k.rateLimitPerMinute} req/phút
                    </td>

                    <td className="px-3.5 py-2.5 font-extrabold text-indigo-600 dark:text-indigo-400">
                      {k.totalRequests.toLocaleString("vi-VN")}
                    </td>

                    <td className="px-3.5 py-2.5 text-[11px] text-zinc-500">
                      {k.lastUsedAt ? (
                        <>
                          <div>{new Date(k.lastUsedAt).toLocaleTimeString("vi-VN")}</div>
                          <code className="text-[10px] text-zinc-400">{k.lastEndpoint}</code>
                        </>
                      ) : (
                        "Chưa gọi"
                      )}
                    </td>

                    {!readOnly && (
                      <td className="px-3.5 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleToggle(k)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer"
                            title={k.isActive ? "Tạm khóa Key" : "Kích hoạt lại"}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(k)}
                            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            title="Thu hồi / Xóa Key"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-8 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500 dark:text-zinc-400">
          {loading
            ? "Đang tải danh sách khóa X-API-Key..."
            : "Chưa có khóa X-API-Key nào được cấp. Nhập tên đối tác/ứng dụng ở trên để khởi tạo khóa đầu tiên."}
        </div>
      )}
    </div>
  );
}
