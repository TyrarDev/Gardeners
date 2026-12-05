import React, { useState, useMemo } from "react";
import { FolderTree, Plus, Search, Edit2, Trash2 } from "lucide-react";
import type { CategoryItem } from "@/types/category";
import KeysetPagination from "@/components/ui/KeysetPagination";
import { matchAnyField } from "@/lib/searchUtils";
import AdminStatCards from "@/components/admin/AdminStatCards";
import { useAdminPermissions } from "@/lib/permissions";

interface AdminCategoriesViewProps {
  categories: CategoryItem[];
  onOpenCreate: () => void;
  onOpenEdit: (category: CategoryItem) => void;
  onOpenHierarchy: (category: CategoryItem) => void;
  onDelete: (category: CategoryItem) => void;
}

export default function AdminCategoriesView({
  categories,
  onOpenCreate,
  onOpenEdit,
  onOpenHierarchy,
  onDelete,
}: AdminCategoriesViewProps) {
  const { can } = useAdminPermissions();
  const canManage = can("categories.manage");
  const [searchTerm, setSearchTerm] = useState("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [pageIndex, setPageIndex] = useState<number>(0);

  const filteredCategories = useMemo(() => {
    return categories.filter((c) =>
      matchAnyField(
        [c.name, ...(c.subCategories?.map((s) => s.name) || [])],
        searchTerm
      )
    );
  }, [categories, searchTerm]);

  // Keyset / Paged categories
  const pagedCategories = useMemo(() => {
    const start = pageIndex * pageSize;
    return filteredCategories.slice(start, start + pageSize);
  }, [filteredCategories, pageIndex, pageSize]);

  const categoryStats = useMemo(() => {
    const rootCount = categories.filter((c) => !c.parentId).length;
    const subCount = categories.filter((c) => Boolean(c.parentId)).length;
    return { rootCount, subCount };
  }, [categories]);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* SUMMARY CARDS */}
      <AdminStatCards
        items={[
          {
            label: "Tổng danh mục",
            value: categories.length,
            badgeText: "Tất cả",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Danh mục chính (Cấp 1)",
            value: categoryStats.rootCount,
            badgeText: "Cấp 1",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Danh mục con (Cấp 2)",
            value: categoryStats.subCount,
            badgeText: "Cấp 2",
            badgeClassName: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
          },
          {
            label: "Đang hoạt động",
            value: categories.length,
            badgeText: "Hoạt động",
            badgeClassName: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
          },
        ]}
      />

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <FolderTree className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Danh mục phân loại vật tư
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {categories.length} danh mục
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Cấu hình cây phân loại danh mục chính và danh mục con thông qua Popup
            </p>
          </div>
        </div>

        {canManage && (
          <button
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm danh mục mới</span>
          </button>
        )}
      </div>

      {/* SEARCH BAR */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm kiếm danh mục..."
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
              <th className="py-3 px-4">Tên danh mục</th>
              <th className="py-3 px-4">Cấp bậc</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Chức năng</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {pagedCategories.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-zinc-400">
                  Không tìm thấy danh mục vật tư phù hợp.
                </td>
              </tr>
            ) : (
              pagedCategories.map((c) => (
                <tr
                  key={c.id}
                  className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-bold text-zinc-900 dark:text-zinc-100">
                    {c.name}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-600 dark:text-zinc-300">
                      {c.parentId ? "Danh mục con (Cấp 2)" : "Danh mục chính (Cấp 1)"}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Đang hoạt động
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenHierarchy(c)}
                      className="p-1.5 rounded-lg text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/60 dark:text-purple-400 transition-colors cursor-pointer"
                      title="Xem phân cấp danh mục (Parent / Children)"
                    >
                      <FolderTree className="w-4 h-4" />
                    </button>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenEdit(c)}
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 transition-colors cursor-pointer"
                          title="Sửa danh mục"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(c)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors cursor-pointer"
                          title="Xóa danh mục"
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
        hasNextPage={(pageIndex + 1) * pageSize < filteredCategories.length}
        hasPreviousPage={pageIndex > 0}
        onNextPage={() => setPageIndex((p) => p + 1)}
        onPreviousPage={() => setPageIndex((p) => Math.max(0, p - 1))}
        pageSize={pageSize}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPageIndex(0);
        }}
        pageSizeOptions={[5, 10, 20, 50]}
        totalCount={filteredCategories.length}
        itemCount={pagedCategories.length}
        itemName="danh mục"
        className="mt-4"
      />
    </div>
  );
}
