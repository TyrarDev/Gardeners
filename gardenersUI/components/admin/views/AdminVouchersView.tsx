import React, { useState, useMemo } from "react";
import { TicketPercent, Plus, Search, Eye, Edit2, Trash2 } from "lucide-react";
import type { VoucherItem } from "@/types/voucher";
import KeysetPagination from "@/components/ui/KeysetPagination";
import { matchAnyField } from "@/lib/searchUtils";
import AdminStatCards from "@/components/admin/AdminStatCards";
import { useAdminPermissions } from "@/lib/permissions";

interface AdminVouchersViewProps {
  vouchers: VoucherItem[];
  onOpenCreate: () => void;
  onOpenDetail: (voucher: VoucherItem) => void;
  onOpenEdit: (voucher: VoucherItem) => void;
  onDelete: (voucher: VoucherItem) => void;
}

export default function AdminVouchersView({
  vouchers,
  onOpenCreate,
  onOpenDetail,
  onOpenEdit,
  onDelete,
}: AdminVouchersViewProps) {
  const { can } = useAdminPermissions();
  const canManage = can("vouchers.manage");
  const [searchTerm, setSearchTerm] = useState("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [pageIndex, setPageIndex] = useState<number>(0);

  const filteredVouchers = useMemo(() => {
    return vouchers.filter((v) =>
      matchAnyField([v.code, v.title, v.discountType], searchTerm)
    );
  }, [vouchers, searchTerm]);

  const pagedVouchers = useMemo(() => {
    const start = pageIndex * pageSize;
    return filteredVouchers.slice(start, start + pageSize);
  }, [filteredVouchers, pageIndex, pageSize]);

  const voucherStats = useMemo(() => {
    const active = vouchers.filter((v) => !v.isExpired).length;
    const expired = vouchers.filter((v) => v.isExpired).length;
    const percentCount = vouchers.filter((v) => v.discountType === "Percent").length;
    return { active, expired, percentCount };
  }, [vouchers]);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* SUMMARY CARDS */}
      <AdminStatCards
        items={[
          {
            label: "Tổng mã Voucher",
            value: vouchers.length,
            badgeText: "Tất cả",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Đang có hiệu lực",
            value: voucherStats.active,
            badgeText: "Đang chạy",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Đã hết hạn",
            value: voucherStats.expired,
            badgeText: "Hết hạn",
            badgeClassName: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
          },
          {
            label: "Ưu đãi theo %",
            value: voucherStats.percentCount,
            badgeText: "Phần trăm",
            badgeClassName: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
          },
        ]}
      />

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <TicketPercent className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Khuyến mãi & Mã giảm giá
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {vouchers.length} mã voucher
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Tạo và thiết lập các mã giảm giá cho chiến dịch bán hàng nông nghiệp
            </p>
          </div>
        </div>

        {canManage && (
          <button
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo Voucher mới</span>
          </button>
        )}
      </div>

      {/* SEARCH BAR */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm mã code, tên chương trình khuyến mãi..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPageIndex(0);
            }}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
          />
        </div>
      </div>

      {/* TABLE */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-100 dark:border-zinc-800">
            <tr>
              <th className="py-3 px-4">Mã Code</th>
              <th className="py-3 px-4">Tiêu đề</th>
              <th className="py-3 px-4">Hình thức giảm</th>
              <th className="py-3 px-4">Mức giảm</th>
              <th className="py-3 px-4">Đơn tối thiểu</th>
              <th className="py-3 px-4 text-right">Chức năng</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {pagedVouchers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-zinc-400">
                  Không tìm thấy voucher khuyến mãi phù hợp.
                </td>
              </tr>
            ) : (
              pagedVouchers.map((v) => (
                <tr
                  key={v.id}
                  className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-600 text-sm">
                    {v.code}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                    {v.title}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300">
                    {v.discountType === "Percent"
                      ? "Phần trăm"
                      : v.discountType === "FreeShip"
                      ? "Miễn phí ship"
                      : "Số tiền cố định"}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-600">
                    {v.discountType === "Percent"
                      ? `${v.discountValue}%`
                      : `${v.discountValue.toLocaleString("vi-VN")}₫`}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-zinc-500">
                    {v.minOrderValue.toLocaleString("vi-VN")}₫
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(v)}
                      className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 dark:text-sky-400 transition-colors cursor-pointer"
                      title="Xem chi tiết voucher"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenEdit(v)}
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 transition-colors cursor-pointer"
                          title="Sửa voucher"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(v)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors cursor-pointer"
                          title="Xóa voucher"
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

      {/* KEYSET PAGINATION */}
      <KeysetPagination
        hasNextPage={(pageIndex + 1) * pageSize < filteredVouchers.length}
        hasPreviousPage={pageIndex > 0}
        onNextPage={() => setPageIndex((p) => p + 1)}
        onPreviousPage={() => setPageIndex((p) => Math.max(0, p - 1))}
        pageSize={pageSize}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPageIndex(0);
        }}
        pageSizeOptions={[5, 10, 20, 50]}
        totalCount={filteredVouchers.length}
        itemCount={pagedVouchers.length}
        itemName="voucher"
        className="mt-4"
      />
    </div>
  );
}
