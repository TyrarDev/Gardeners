"use client";

import React, { useState, useMemo } from "react";
import {
  Package,
  Plus,
  Search,
  Layers,
  Eye,
  Edit2,
  Trash2,
} from "lucide-react";
import { ProductItem } from "@/types/product";
import { CategoryItem } from "@/types/category";
import Select from "@/components/ui/Select";
import { matchAnyField } from "@/lib/searchUtils";
import KeysetPagination from "@/components/ui/KeysetPagination";
import AdminStatCards from "@/components/admin/AdminStatCards";
import { useAdminPermissions } from "@/lib/permissions";

interface AdminProductsViewProps {
  products: ProductItem[];
  categories: CategoryItem[];
  onOpenCreate: () => void;
  onOpenEdit: (product: ProductItem) => void;
  onOpenDetail: (product: ProductItem) => void;
  onOpenVariants: (product: ProductItem) => void;
  onDelete: (product: ProductItem) => void;
}

export default function AdminProductsView({
  products,
  categories,
  onOpenCreate,
  onOpenEdit,
  onOpenDetail,
  onOpenVariants,
  onDelete,
}: AdminProductsViewProps) {
  const { can } = useAdminPermissions();
  const canManage = can("products.manage");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilterCategory, setSelectedFilterCategory] = useState("all");
  const [pageSize, setPageSize] = useState<number>(10);
  const [pageIndex, setPageIndex] = useState<number>(0);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchSearch = matchAnyField(
        [
          p.name,
          p.tag,
          p.categoryName,
          p.description,
          ...(p.variants?.map((v) => v.sku) || []),
        ],
        searchTerm
      );
      const matchCat =
        selectedFilterCategory === "all" || p.categoryId === selectedFilterCategory;
      return matchSearch && matchCat;
    });
  }, [products, searchTerm, selectedFilterCategory]);

  const pagedProducts = useMemo(() => {
    const start = pageIndex * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, pageIndex, pageSize]);

  const productStats = useMemo(() => {
    const totalVariants = products.reduce((sum, p) => sum + (p.variants?.length || 0), 0);
    const totalStock = products.reduce((sum, p) => sum + (p.totalStock ?? 0), 0);
    const lowStock = products.filter((p) => (p.totalStock ?? 0) <= 10).length;
    return { totalVariants, totalStock, lowStock };
  }, [products]);

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* SUMMARY CARDS */}
      <AdminStatCards
        items={[
          {
            label: "Tổng sản phẩm",
            value: products.length,
            badgeText: "Kho hàng",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Tổng biến thể (SKU)",
            value: productStats.totalVariants,
            badgeText: "Quy cách",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Tổng lượng tồn kho",
            value: productStats.totalStock.toLocaleString("vi-VN"),
            badgeText: "Đơn vị",
            badgeClassName: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
          },
          {
            label: "Sắp hết / Hết hàng",
            value: productStats.lowStock,
            badgeText: "Cần nhập",
            badgeClassName: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
          },
        ]}
      />

      {/* HEADER FORM */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Quản lý sản phẩm & Biến thể kho
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {products.length} sản phẩm
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Dữ liệu lấy từ cơ sở dữ liệu. Tích hợp quản lý quy cách biến thể và kho hàng
            </p>
          </div>
        </div>

        {canManage && (
          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm sản phẩm mới</span>
            </button>
          </div>
        )}
      </div>

      {/* THANH TÌM KIẾM & BỘ LỌC DANH MỤC */}
      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên sản phẩm, mã, nhãn tag..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPageIndex(0);
            }}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="w-52 sm:w-64 shrink-0">
          <Select
            value={selectedFilterCategory}
            onChange={(val) => {
              setSelectedFilterCategory(String(val));
              setPageIndex(0);
            }}
            options={[
              { value: "all", label: `Tất cả danh mục (${categories.length})` },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
            size="sm"
            searchable={categories.length > 5}
          />
        </div>
      </div>

      {/* BẢNG DỮ LIỆU SẢN PHẨM */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-100 dark:border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Sản phẩm</th>
                <th className="py-3.5 px-4">Danh mục</th>
                <th className="py-3.5 px-4">Giá bán</th>
                <th className="py-3.5 px-4">Biến thể (Variants)</th>
                <th className="py-3.5 px-4">Kho</th>
                <th className="py-3.5 px-4 text-right">Chức năng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {pagedProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-zinc-400">
                    Không tìm thấy sản phẩm phù hợp trong cơ sở dữ liệu.
                  </td>
                </tr>
              ) : (
                pagedProducts.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-11 h-11 rounded-xl object-cover shrink-0 border border-zinc-200 dark:border-zinc-700"
                      />
                      <div className="min-w-0 max-w-[260px]">
                        <p className="font-bold text-zinc-900 dark:text-zinc-100 truncate">
                          {p.name}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {p.tag && (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              {p.tag}
                            </span>
                          )}
                          {p.isCombo && (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              Combo
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-zinc-600 dark:text-zinc-300">
                      {p.categoryName || "Chung"}
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {p.minPrice && p.maxPrice && p.minPrice !== p.maxPrice
                          ? `${p.minPrice.toLocaleString("vi-VN")}₫ - ${p.maxPrice.toLocaleString("vi-VN")}₫`
                          : `${(p.price || 0).toLocaleString("vi-VN")}₫`}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => (canManage ? onOpenVariants(p) : onOpenDetail(p))}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-semibold text-xs border border-blue-200/60 dark:border-blue-900/50 transition-colors cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>{p.variants?.length || 0} biến thể</span>
                      </button>
                    </td>

                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-semibold text-zinc-700 dark:text-zinc-300">
                        {p.totalStock ?? 100} cái
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(p)}
                        className="p-1.5 rounded-lg text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/60 dark:text-sky-400 transition-colors cursor-pointer"
                        title="Xem chi tiết sản phẩm"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {canManage && (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenEdit(p)}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 transition-colors cursor-pointer"
                            title="Sửa thông tin sản phẩm"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(p)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950 transition-colors cursor-pointer"
                            title="Xóa sản phẩm"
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
        hasNextPage={(pageIndex + 1) * pageSize < filteredProducts.length}
        hasPreviousPage={pageIndex > 0}
        onNextPage={() => setPageIndex((p) => p + 1)}
        onPreviousPage={() => setPageIndex((p) => Math.max(0, p - 1))}
        pageSize={pageSize}
        onPageSizeChange={(newSize) => {
          setPageSize(newSize);
          setPageIndex(0);
        }}
        pageSizeOptions={[5, 10, 20, 50]}
        totalCount={filteredProducts.length}
        itemCount={pagedProducts.length}
        itemName="sản phẩm"
        className="mt-4"
      />
    </div>
  );
}

