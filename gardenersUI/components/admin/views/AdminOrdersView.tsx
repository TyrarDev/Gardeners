"use client";

import React, { useState, useMemo } from "react";
import {
  ShoppingBag,
  Search,
  Eye,
  Edit2,
  Trash2,
} from "lucide-react";
import { AdminOrderItem } from "@/components/admin/AdminOrderModal";
import Select from "@/components/ui/Select";
import { matchAnyField } from "@/lib/searchUtils";
import KeysetPagination from "@/components/ui/KeysetPagination";
import AdminStatCards from "@/components/admin/AdminStatCards";
import { useAdminPermissions } from "@/lib/permissions";

interface AdminOrdersViewProps {
  orders: AdminOrderItem[];
  onOpenDetail: (order: AdminOrderItem) => void;
  onOpenEdit: (order: AdminOrderItem) => void;
  onDelete: (order: AdminOrderItem) => void;
}

export default function AdminOrdersView({
  orders,
  onOpenDetail,
  onOpenEdit,
  onDelete,
}: AdminOrdersViewProps) {
  const { can } = useAdminPermissions();
  const canManage = can("orders.manage");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrderStatus, setSelectedOrderStatus] = useState("all");
  const [pageSize, setPageSize] = useState<number>(10);
  const [pageIndex, setPageIndex] = useState<number>(0);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchSearch = matchAnyField(
        [o.orderCode, o.customer, o.phone, o.address, o.product],
        searchTerm
      );
      const matchStatus =
        selectedOrderStatus === "all" || o.status === selectedOrderStatus;
      return matchSearch && matchStatus;
    });
  }, [orders, searchTerm, selectedOrderStatus]);

  const pagedOrders = useMemo(() => {
    const start = pageIndex * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, pageIndex, pageSize]);

  const orderStats = useMemo(() => {
    const processing = orders.filter(
      (o) => o.status !== "Hoàn thành" && o.status !== "Đã hủy"
    ).length;
    const completed = orders.filter((o) => o.status === "Hoàn thành").length;
    const revenue = orders
      .filter((o) => o.status !== "Đã hủy")
      .reduce((sum, o) => sum + (o.total || 0), 0);
    return { processing, completed, revenue };
  }, [orders]);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* SUMMARY CARDS */}
      <AdminStatCards
        items={[
          {
            label: "Tổng đơn đặt hàng",
            value: orders.length,
            badgeText: "Tất cả",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Chờ xử lý & Đang giao",
            value: orderStats.processing,
            badgeText: "Đang chạy",
            badgeClassName: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
          },
          {
            label: "Đơn hoàn thành",
            value: orderStats.completed,
            badgeText: "Hoàn tất",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Tổng giá trị đơn",
            value: `${orderStats.revenue.toLocaleString("vi-VN")}₫`,
            badgeText: "Doanh số",
            badgeClassName: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
          },
        ]}
      />

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Quản lý đơn đặt hàng
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                {orders.length} đơn
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Click vào đơn để mở Popup xem chi tiết vật tư, địa chỉ và đổi trạng thái giao hàng
            </p>
          </div>
        </div>
      </div>

      {/* TÌM KIẾM & BỘ LỌC */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm mã đơn hàng, tên khách hàng, số điện thoại..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPageIndex(0);
            }}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
          />
        </div>

        <div className="w-44 sm:w-52 shrink-0">
          <Select
            value={selectedOrderStatus}
            onChange={(val) => {
              setSelectedOrderStatus(String(val));
              setPageIndex(0);
            }}
            options={[
              { value: "all", label: "Tất cả trạng thái" },
              { value: "Chờ xác nhận", label: "Chờ xác nhận" },
              { value: "Đang chuẩn bị", label: "Đang chuẩn bị" },
              { value: "Đang giao", label: "Đang giao" },
              { value: "Hoàn thành", label: "Hoàn thành" },
              { value: "Trả hàng / Hoàn tiền", label: "Trả hàng / Hoàn tiền" },
              { value: "Đã hủy", label: "Đã hủy" },
            ]}
            size="sm"
          />
        </div>
      </div>

      {/* BẢNG ĐƠN HÀNG */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-100 dark:border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Mã đơn</th>
                <th className="py-3.5 px-4">Thời gian</th>
                <th className="py-3.5 px-4">Người nhận</th>
                <th className="py-3.5 px-4">Vật tư đặt mua</th>
                <th className="py-3.5 px-4">Tổng tiền</th>
                <th className="py-3.5 px-4">Trạng thái</th>
                <th className="py-3.5 px-4 text-right">Chức năng (Popup)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {pagedOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-400">
                    Không tìm thấy đơn hàng nào trong cơ sở dữ liệu.
                  </td>
                </tr>
              ) : (
                pagedOrders.map((ord) => (
                  <tr
                    key={ord.id}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                      {ord.orderCode}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-500 whitespace-nowrap">{ord.date}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100">{ord.customer}</p>
                      <span className="text-[10px] text-zinc-400">{ord.phone}</span>
                    </td>
                    <td className="py-3.5 px-4 max-w-[200px] truncate text-zinc-600 dark:text-zinc-300">
                      {ord.product}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {ord.total.toLocaleString("vi-VN")}₫
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                        {ord.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(ord)}
                        className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 dark:text-sky-400 transition-colors cursor-pointer"
                        title="Xem chi tiết đơn hàng"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenEdit(ord)}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 transition-colors cursor-pointer"
                            title="Chỉnh sửa / Cập nhật trạng thái đơn hàng"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(ord)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors cursor-pointer"
                            title="Xóa đơn hàng"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <KeysetPagination
        hasNextPage={(pageIndex + 1) * pageSize < filteredOrders.length}
        hasPreviousPage={pageIndex > 0}
        onNextPage={() => setPageIndex((p) => p + 1)}
        onPreviousPage={() => setPageIndex((p) => Math.max(0, p - 1))}
        pageSize={pageSize}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPageIndex(0);
        }}
        pageSizeOptions={[5, 10, 20, 50]}
        totalCount={filteredOrders.length}
        itemCount={pagedOrders.length}
        itemName="đơn hàng"
        className="mt-4"
      />
    </div>
  );
}

