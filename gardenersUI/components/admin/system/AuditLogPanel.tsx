"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  X,
  Eye,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import { showApiErrorModal } from "@/lib/adminErrors";
import KeysetPagination from "@/components/ui/KeysetPagination";
import Select from "@/components/ui/Select";
import AdminStatCards from "@/components/admin/AdminStatCards";

interface AuditLogItem {
  id: string;
  tableName: string;
  action: "CREATE" | "UPDATE" | "DELETE" | string;
  primaryKey: string;
  userName: string;
  oldValues?: string | null;
  newValues?: string | null;
  reason?: string | null;
  ipAddress?: string | null;
  createdAt?: string | null;
  isSuccess?: boolean;
  status?: "SUCCESS" | "FAILED" | string;
  errorCode?: string | null;
  errorName?: string | null;
}

const ACTION_STYLE: Record<string, string> = {
  CREATE: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  UPDATE: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  DELETE: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
};
const ACTION_LABEL: Record<string, string> = {
  CREATE: "Thêm mới",
  UPDATE: "Cập nhật",
  DELETE: "Xóa",
};

const STATUS_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "SUCCESS", label: "Thành công" },
  { value: "FAILED", label: "Thất bại" },
];

const ACTION_OPTIONS = [
  { value: "", label: "Mọi hành động" },
  { value: "CREATE", label: "Thêm mới" },
  { value: "UPDATE", label: "Cập nhật" },
  { value: "DELETE", label: "Xóa" },
];

const inputCls =
  "px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500";

function prettyJson(raw?: string | null) {
  if (!raw) return "—";
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

export default function AuditLogPanel() {
  const [items, setItems] = useState<AuditLogItem[]>([]);
  const [tables, setTables] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");
  const [status, setStatus] = useState("");
  const [table, setTable] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<AuditLogItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, pageSize };
      if (search.trim()) params.search = search.trim();
      if (action) params.action = action;
      if (status) params.status = status;
      if (table) params.table = table;
      if (from) params.from = from;
      if (to) params.to = to;
      const res = await api.get("/api/admin/system/audit-logs", { params });
      if (res.status === 200) {
        setItems(res.data.items ?? []);
        setTotal(res.data.total ?? 0);
        setTables(res.data.tables ?? []);
      } else {
        showApiErrorModal(res.status, res.data, "GET /api/admin/system/audit-logs");
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể tải nhật ký hệ thống.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, action, status, table, from, to]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const resetFilters = () => {
    setSearch("");
    setAction("");
    setStatus("");
    setTable("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  const successInPage = items.filter(
    (x) => x.status !== "FAILED" && x.isSuccess !== false
  ).length;
  const failedInPage = items.filter(
    (x) => x.status === "FAILED" || x.isSuccess === false
  ).length;

  return (
    <div className="space-y-4">
      {/* SUMMARY CARDS */}
      <AdminStatCards
        items={[
          {
            label: "Tổng bản ghi nhật ký",
            value: total.toLocaleString("vi-VN"),
            badgeText: "Audit Log",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Thao tác thành công (trang)",
            value: successInPage,
            badgeText: "Thành công",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Thất bại / Lỗi (trang)",
            value: failedInPage,
            badgeText: "Cảnh báo",
            badgeClassName: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
          },
          {
            label: "Số bảng được giám sát",
            value: tables.length,
            badgeText: "Entities",
            badgeClassName: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
          },
        ]}
      />

      {/* THANH TÌM KIẾM & BỘ LỌC */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm theo người dùng, IP, mã bản ghi..."
            className={`${inputCls} w-full pl-9`}
          />
        </div>

        {/* Lọc Trạng thái */}
        <div className="w-40 sm:w-44 shrink-0">
          <Select
            value={status}
            onChange={(val) => {
              setStatus(String(val));
              setPage(1);
            }}
            options={STATUS_OPTIONS}
            size="sm"
            searchable={false}
          />
        </div>

        {/* Lọc Hành động */}
        <div className="w-36 sm:w-40 shrink-0">
          <Select
            value={action}
            onChange={(val) => {
              setAction(String(val));
              setPage(1);
            }}
            options={ACTION_OPTIONS}
            size="sm"
            searchable={false}
          />
        </div>

        {/* Lọc Bảng */}
        <div className="w-40 sm:w-48 shrink-0">
          <Select
            value={table}
            onChange={(val) => {
              setTable(String(val));
              setPage(1);
            }}
            options={[
              { value: "", label: "Mọi bảng" },
              ...tables.map((t) => ({ value: t, label: t })),
            ]}
            size="sm"
            searchable={true}
          />
        </div>

        <input
          type="date"
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
            setPage(1);
          }}
          className={inputCls}
          aria-label="Từ ngày"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            setPage(1);
          }}
          className={inputCls}
          aria-label="Đến ngày"
        />

        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Xóa lọc</span>
        </button>
      </div>

      {/* BẢNG NHẬT KÝ HỆ THỐNG */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3 text-left">Thời gian</th>
                <th className="px-4 py-3 text-left">Người thực hiện</th>
                <th className="px-4 py-3 text-left">Hành động</th>
                <th className="px-4 py-3 text-left">Bảng</th>
                <th className="px-4 py-3 text-left">Mã bản ghi</th>
                <th className="px-4 py-3 text-left">Trạng thái</th>
                <th className="px-4 py-3 text-left">Mã lỗi</th>
                <th className="px-4 py-3 text-left">Tên lỗi</th>
                <th className="px-4 py-3 text-left">IP</th>
                <th className="px-4 py-3 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map((l) => {
                const isSuccess = l.isSuccess !== false;
                const errorCode = isSuccess ? "----" : l.errorCode || "ERR_AUDIT_OP";
                const errorName = isSuccess ? "----" : l.errorName || l.reason || "Lỗi xử lý tác vụ";

                return (
                  <tr
                    key={l.id}
                    className="border-t border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    {/* 1. Thời gian */}
                    <td className="px-4 py-3 whitespace-nowrap text-zinc-600 dark:text-zinc-300 text-xs">
                      {l.createdAt ? new Date(l.createdAt).toLocaleString("vi-VN") : "—"}
                    </td>

                    {/* 2. Người thực hiện */}
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                      {l.userName}
                    </td>

                    {/* 3. Hành động */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          ACTION_STYLE[l.action] ?? "bg-zinc-100 text-zinc-700"
                        }`}
                      >
                        {ACTION_LABEL[l.action] ?? l.action}
                      </span>
                    </td>

                    {/* 4. Bảng */}
                    <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300 font-medium whitespace-nowrap">
                      {l.tableName}
                    </td>

                    {/* 5. Mã bản ghi */}
                    <td
                      className="px-4 py-3 font-mono text-xs text-zinc-500 max-w-[140px] truncate"
                      title={l.primaryKey}
                    >
                      {l.primaryKey}
                    </td>

                    {/* 6. Trạng thái */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {isSuccess ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Thành công</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/50">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                          <span>Thất bại</span>
                        </span>
                      )}
                    </td>

                    {/* 7. Mã lỗi */}
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-xs">
                      {isSuccess ? (
                        <span className="text-zinc-400 dark:text-zinc-500">----</span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400 font-semibold">{errorCode}</span>
                      )}
                    </td>

                    {/* 8. Tên lỗi */}
                    <td className="px-4 py-3 text-xs max-w-[180px] truncate" title={errorName}>
                      {isSuccess ? (
                        <span className="text-zinc-400 dark:text-zinc-500">----</span>
                      ) : (
                        <span className="text-rose-600 dark:text-rose-400 font-medium">{errorName}</span>
                      )}
                    </td>

                    {/* 9. IP */}
                    <td className="px-4 py-3 text-zinc-500 font-mono text-xs whitespace-nowrap">
                      {l.ipAddress ?? "—"}
                    </td>

                    {/* 10. Thao tác (icon Eye đồng bộ) */}
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => setSelected(l)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-semibold cursor-pointer transition-colors"
                        title="Xem chi tiết nhật ký"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Chi tiết</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-zinc-400">
                    Chưa có nhật ký nào khớp bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PHÂN TRANG KEYSET ĐỒNG BỘ */}
        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800">
          <KeysetPagination
            hasNextPage={page < totalPages}
            hasPreviousPage={page > 1}
            onNextPage={() => setPage((p) => Math.min(totalPages, p + 1))}
            onPreviousPage={() => setPage((p) => Math.max(1, p - 1))}
            pageSize={pageSize}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setPage(1);
            }}
            pageSizeOptions={[10, 15, 25, 50]}
            totalCount={total}
            itemCount={items.length}
            itemName="nhật ký hệ thống"
            isLoading={loading}
          />
        </div>
      </div>

      {/* MODAL CHI TIẾT NHẬT KÝ */}
      {selected && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                    Chi tiết nhật ký hệ thống
                  </h3>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {ACTION_LABEL[selected.action] ?? selected.action} • {selected.tableName} • {selected.userName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Thông tin trạng thái & lỗi */}
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-50/50 dark:bg-zinc-900/50">
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-zinc-400 uppercase">Trạng thái</span>
                <div>
                  {selected.isSuccess !== false ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Thành công
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300">
                      <AlertTriangle className="w-3.5 h-3.5" /> Thất bại
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-zinc-400 uppercase">Mã lỗi</span>
                <p className="font-mono text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {selected.isSuccess !== false ? "----" : selected.errorCode || "ERR_AUDIT_OP"}
                </p>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <span className="text-[11px] font-semibold text-zinc-400 uppercase">Tên lỗi</span>
                <p className="text-xs text-zinc-800 dark:text-zinc-200 font-medium">
                  {selected.isSuccess !== false ? "----" : selected.errorName || selected.reason || "Lỗi xử lý tác vụ"}
                </p>
              </div>
            </div>

            {/* Thông tin bảng và mã bản ghi */}
            <div className="p-5 grid sm:grid-cols-3 gap-3 border-b border-zinc-100 dark:border-zinc-800 text-xs">
              <div>
                <span className="text-zinc-400 block mb-0.5">Mã bản ghi (ID):</span>
                <span className="font-mono font-medium text-zinc-800 dark:text-zinc-200 break-all">
                  {selected.primaryKey}
                </span>
              </div>
              <div>
                <span className="text-zinc-400 block mb-0.5">Địa chỉ IP:</span>
                <span className="font-mono text-zinc-800 dark:text-zinc-200">
                  {selected.ipAddress ?? "—"}
                </span>
              </div>
              <div>
                <span className="text-zinc-400 block mb-0.5">Thời gian thực thi:</span>
                <span className="text-zinc-800 dark:text-zinc-200">
                  {selected.createdAt ? new Date(selected.createdAt).toLocaleString("vi-VN") : "—"}
                </span>
              </div>
            </div>

            {/* Dữ liệu JSON Cũ và Mới */}
            <div className="p-5 grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold uppercase text-zinc-500 mb-2">Giá trị trước thay đổi (Cũ)</p>
                <pre className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs overflow-auto max-h-80 text-zinc-700 dark:text-zinc-300 font-mono">
                  {prettyJson(selected.oldValues)}
                </pre>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-zinc-500 mb-2">Giá trị sau thay đổi (Mới)</p>
                <pre className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs overflow-auto max-h-80 text-zinc-700 dark:text-zinc-300 font-mono">
                  {prettyJson(selected.newValues)}
                </pre>
              </div>
            </div>

            {selected.reason && (
              <div className="px-5 pb-5 text-xs text-zinc-500">
                <span className="font-bold">Ghi chú tác vụ:</span> {selected.reason}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
