"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Receipt, CheckCircle2, Download, RefreshCw } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import KeysetPagination from "@/components/ui/KeysetPagination";
import { api } from "@/lib/api";

export interface OrderHistoryItem {
  id: string;
  orderCode: string;
  createOrder: string;
  totalAmount: number;
  itemsSummary: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
}

interface KeysetResponse {
  items: OrderHistoryItem[];
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  nextCursor: string | null;
  previousCursor: string | null;
  totalCount: number;
}

// Fallback data khi backend chưa kết nối
const FALLBACK_ORDERS: OrderHistoryItem[] = [
  {
    id: "01a12b76-738d-75c4-a8a6-e02665163127",
    orderCode: "INV-2026-0891",
    createOrder: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 450000,
    itemsSummary: "Bộ 5 gói Hạt Giống Ớt Chỉ Thiên F1 + Phân Bón Hữu Cơ Trùn Quế",
    paymentMethod: "VNPay QR",
    paymentStatus: "Đã thanh toán",
    orderStatus: "Hoàn thành",
  },
  {
    id: "01a12b76-738d-766e-8d6c-814d4e568106",
    orderCode: "INV-2026-0850",
    createOrder: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 390000,
    itemsSummary: "Combo 3 Chậu Nhựa Thông Minh Chống Ngập + Đĩa Lót 30cm",
    paymentMethod: "Ví MoMo",
    paymentStatus: "Đã thanh toán",
    orderStatus: "Hoàn thành",
  },
  {
    id: "01a12b76-738d-78cd-b256-e7268e97c438",
    orderCode: "INV-2026-0742",
    createOrder: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 1250000,
    itemsSummary: "Hệ thống Van tưới thông minh Wi-Fi điều khiển qua Smartphone",
    paymentMethod: "Thẻ ATM Nội địa",
    paymentStatus: "Đã thanh toán",
    orderStatus: "Hoàn thành",
  },
  {
    id: "01a12b76-738d-737a-b1f8-3ae57d500b10",
    orderCode: "INV-2026-0690",
    createOrder: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 580000,
    itemsSummary: "Dịch chuối Humic ủ vi sinh đậm đặc 1L (2 chai) + Kéo tỉa cành Sk5 Nhật",
    paymentMethod: "VNPay QR",
    paymentStatus: "Đã thanh toán",
    orderStatus: "Hoàn thành",
  },
  {
    id: "01a12b76-738d-741b-8692-27338dadd181",
    orderCode: "INV-2026-0511",
    createOrder: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000).toISOString(),
    totalAmount: 320000,
    itemsSummary: "Đất sạch hữu cơ vi sinh Tribat 20dm3 (3 bao) + Phân trùn quế",
    paymentMethod: "COD Tiền mặt",
    paymentStatus: "Đã thanh toán",
    orderStatus: "Hoàn thành",
  },
];

export default function OrdersHistoryTab() {
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);
  const [pageSize, setPageSize] = useState<number>(3);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const [hasPreviousPage, setHasPreviousPage] = useState<boolean>(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [previousCursor, setPreviousCursor] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState<number>(0);

  // Stack lưu cursor các trang trước để lùi trang mượt mà
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([null]);

  const fetchOrders = useCallback(
    async (cursor: string | null = null, backward: boolean = false) => {
      setIsLoading(true);
      try {
        const response = await api.get<KeysetResponse>("/api/orders/history", {
          params: {
            cursor: cursor || undefined,
            pageSize,
            backward,
          },
        });

        if (response.status === 200 && response.data && Array.isArray(response.data.items)) {
          setOrders(response.data.items);
          setHasNextPage(response.data.hasNextPage);
          setHasPreviousPage(response.data.hasPreviousPage);
          setNextCursor(response.data.nextCursor);
          setPreviousCursor(response.data.previousCursor);
          setTotalCount(response.data.totalCount);
        } else {
          // Fallback client-side keyset
          useFallbackPagination(cursor, backward, pageSize);
        }
      } catch {
        // Fallback client-side keyset nếu mạng ngắt kết nối
        useFallbackPagination(cursor, backward, pageSize);
      } finally {
        setIsLoading(false);
      }
    },
    [pageSize]
  );

  const useFallbackPagination = (
    cursor: string | null,
    backward: boolean,
    size: number
  ) => {
    let startIndex = 0;
    if (cursor) {
      try {
        const decoded = atob(cursor);
        const parts = decoded.split("_");
        const id = parts[1];
        const found = FALLBACK_ORDERS.findIndex((o) => o.id === id);
        if (found !== -1) {
          startIndex = backward ? Math.max(0, found - size) : found + 1;
        }
      } catch {
        startIndex = 0;
      }
    }
    const pageItems = FALLBACK_ORDERS.slice(startIndex, startIndex + size);
    setOrders(pageItems);
    setTotalCount(FALLBACK_ORDERS.length);
    const hasNext = startIndex + size < FALLBACK_ORDERS.length;
    const hasPrev = startIndex > 0;
    setHasNextPage(hasNext);
    setHasPreviousPage(hasPrev);
    if (hasNext && pageItems.length > 0) {
      const last = pageItems[pageItems.length - 1];
      setNextCursor(btoa(`${new Date(last.createOrder).getTime()}_${last.id}`));
    } else {
      setNextCursor(null);
    }
    if (hasPrev && pageItems.length > 0) {
      const first = pageItems[0];
      setPreviousCursor(btoa(`${new Date(first.createOrder).getTime()}_${first.id}`));
    } else {
      setPreviousCursor(null);
    }
  };

  useEffect(() => {
    setCursorHistory([null]);
    fetchOrders(null, false);
  }, [fetchOrders]);

  const handleNextPage = () => {
    if (hasNextPage && nextCursor) {
      setCursorHistory((prev) => [...prev, nextCursor]);
      fetchOrders(nextCursor, false);
    }
  };

  const handlePreviousPage = () => {
    if (hasPreviousPage) {
      if (cursorHistory.length > 1) {
        const newHistory = [...cursorHistory];
        newHistory.pop(); // Bỏ trang hiện tại
        const targetCursor = newHistory[newHistory.length - 1];
        setCursorHistory(newHistory);
        fetchOrders(targetCursor, false);
      } else if (previousCursor) {
        fetchOrders(previousCursor, true);
      }
    }
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCursorHistory([null]);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(val);
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date(dateStr));
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Lịch sử thanh toán & Hóa đơn
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Theo dõi hóa đơn mua sắm vật tư nông nghiệp với phân trang Keyset tối ưu tốc độ.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(null, false)}
          disabled={isLoading}
          className="p-2 rounded-xl text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
          title="Tải lại danh sách"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Danh sách giao dịch */}
      <div className="rounded-3xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs divide-y divide-zinc-100 dark:divide-zinc-800 overflow-hidden">
        {orders.length > 0 ? (
          orders.map((tx) => (
            <div
              key={tx.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100">
                      {tx.orderCode}
                    </span>
                    <span className="text-xs text-zinc-400">•</span>
                    <span className="text-xs text-zinc-500">{formatDate(tx.createOrder)}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{tx.paymentStatus || tx.orderStatus}</span>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-200 mt-1">
                    {tx.itemsSummary}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Hình thức: {tx.paymentMethod}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 gap-2">
                <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(tx.totalAmount)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    toast.success("Hóa đơn điện tử", `Đang tải biên lai cho đơn ${tx.orderCode}`)
                  }
                  className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1 font-medium cursor-pointer active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải hóa đơn</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-xs text-zinc-500">
            {isLoading ? "Đang tải dữ liệu..." : "Chưa có giao dịch thanh toán nào."}
          </div>
        )}
      </div>

      {/* Shared Keyset Pagination Component */}
      <KeysetPagination
        hasNextPage={hasNextPage}
        hasPreviousPage={hasPreviousPage}
        onNextPage={handleNextPage}
        onPreviousPage={handlePreviousPage}
        pageSize={pageSize}
        onPageSizeChange={handlePageSizeChange}
        pageSizeOptions={[3, 5, 10]}
        totalCount={totalCount}
        isLoading={isLoading}
        itemCount={orders.length}
        itemName="hóa đơn"
      />
    </div>
  );
}
