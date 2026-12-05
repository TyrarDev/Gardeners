import React, { useState, useMemo } from "react";
import { BookOpen, Plus, Search, Eye, Edit2, Trash2 } from "lucide-react";
import type { GuideItem } from "@/types/guide";
import KeysetPagination from "@/components/ui/KeysetPagination";
import { matchAnyField } from "@/lib/searchUtils";
import AdminStatCards from "@/components/admin/AdminStatCards";
import { useAdminPermissions } from "@/lib/permissions";

interface AdminGuidesViewProps {
  guides: GuideItem[];
  onOpenCreate: () => void;
  onOpenDetail: (guide: GuideItem) => void;
  onOpenEdit: (guide: GuideItem) => void;
  onDelete: (guide: GuideItem) => void;
}

export default function AdminGuidesView({
  guides,
  onOpenCreate,
  onOpenDetail,
  onOpenEdit,
  onDelete,
}: AdminGuidesViewProps) {
  const { can } = useAdminPermissions();
  const canManage = can("guides.manage");
  const [searchTerm, setSearchTerm] = useState("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [pageIndex, setPageIndex] = useState<number>(0);

  const filteredGuides = useMemo(() => {
    return guides.filter((g) =>
      matchAnyField(
        [g.title, g.category, g.summary, g.content, g.source, ...(g.tags || [])],
        searchTerm
      )
    );
  }, [guides, searchTerm]);

  const pagedGuides = useMemo(() => {
    const start = pageIndex * pageSize;
    return filteredGuides.slice(start, start + pageSize);
  }, [filteredGuides, pageIndex, pageSize]);

  const guideStats = useMemo(() => {
    const active = guides.filter((g) => g.isActive !== false).length;
    const topics = new Set(guides.map((g) => g.category).filter(Boolean)).size;
    const avgMinutes = guides.length
      ? Math.round(guides.reduce((sum, g) => sum + (g.readMinutes || 5), 0) / guides.length)
      : 0;
    return { active, topics, avgMinutes };
  }, [guides]);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* SUMMARY CARDS */}
      <AdminStatCards
        items={[
          {
            label: "Tổng bài viết & Tri thức",
            value: guides.length,
            badgeText: "Cẩm nang",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Đang nạp cho AI (RAG)",
            value: guideStats.active,
            badgeText: "Hoạt động",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Số chuyên mục",
            value: guideStats.topics,
            badgeText: "Chủ đề",
            badgeClassName: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
          },
          {
            label: "Thời lượng đọc TB",
            value: `${guideStats.avgMinutes} phút`,
            badgeText: "Trung bình",
            badgeClassName: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
          },
        ]}
      />

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Cẩm nang kỹ thuật & Bài viết
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {guides.length} bài viết
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Quản lý nội dung hướng dẫn gieo trồng và chăm sóc cây xanh
            </p>
          </div>
        </div>

        {canManage && (
          <button
            onClick={onOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Viết bài mới</span>
          </button>
        )}
      </div>

      {/* SEARCH BAR */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm tiêu đề bài viết, chuyên mục..."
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
              <th className="py-3 px-4">Bài viết</th>
              <th className="py-3 px-4">Chuyên mục</th>
              <th className="py-3 px-4">Thời gian đọc</th>
              <th className="py-3 px-4">Độ khó</th>
              <th className="py-3 px-4 text-right">Chức năng</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {pagedGuides.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-zinc-400">
                  Không tìm thấy bài viết cẩm nang phù hợp.
                </td>
              </tr>
            ) : (
              pagedGuides.map((g) => (
                <tr
                  key={g.id}
                  className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                >
                  <td className="py-3 px-4 flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        g.imageUrl ||
                        "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80"
                      }
                      alt={g.title}
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80";
                      }}
                      className="w-10 h-10 rounded-lg object-cover shrink-0 border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800"
                    />
                    <div className="min-w-0 max-w-[320px]">
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 truncate">
                        {g.title}
                      </p>
                      <p className="text-[10px] text-zinc-400 truncate">{g.summary}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-zinc-600 dark:text-zinc-300">{g.category}</td>
                  <td className="py-3 px-4 text-zinc-500">{g.readMinutes} phút</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold">
                      {g.difficulty}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(g)}
                      className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 dark:text-sky-400 transition-colors cursor-pointer"
                      title="Xem chi tiết bài viết"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {canManage && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenEdit(g)}
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 transition-colors cursor-pointer"
                          title="Sửa bài viết"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(g)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors cursor-pointer"
                          title="Xóa bài viết"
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
        hasNextPage={(pageIndex + 1) * pageSize < filteredGuides.length}
        hasPreviousPage={pageIndex > 0}
        onNextPage={() => setPageIndex((p) => p + 1)}
        onPreviousPage={() => setPageIndex((p) => Math.max(0, p - 1))}
        pageSize={pageSize}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPageIndex(0);
        }}
        pageSizeOptions={[5, 10, 20, 50]}
        totalCount={filteredGuides.length}
        itemCount={pagedGuides.length}
        itemName="bài viết"
        className="mt-4"
      />
    </div>
  );
}
