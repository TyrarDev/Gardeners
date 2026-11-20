"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  Clock,
  CheckCircle2,
  Users,
  ChevronRight,
  BarChart3,
  Box,
  Inbox,
} from "lucide-react";
import type { ProductItem } from "@/types/product";
import type { CategoryItem } from "@/types/category";
import type { AdminOrderItem } from "@/components/admin/AdminOrderModal";
import type { VoucherItem } from "@/types/voucher";
import type { AdminTaskKey } from "../AdminSidebar";

// Dynamic load ApexCharts client-side only
const Chart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => (
    <div className="h-[260px] w-full flex flex-col items-center justify-center gap-2 bg-zinc-50/50 dark:bg-zinc-900/30 rounded-2xl animate-pulse">
      <div className="w-6 h-6 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
      <span className="text-xs text-zinc-400">Đang tải nhịp độ bán hàng hôm nay...</span>
    </div>
  ),
});

interface AdminOverviewViewProps {
  productsCount: number;
  categoriesCount: number;
  ordersCount: number;
  vouchersCount: number;
  products?: ProductItem[];
  categories?: CategoryItem[];
  orders?: AdminOrderItem[];
  vouchers?: VoucherItem[];
  onNavigate?: (task: AdminTaskKey) => void;
}

const formatVND = (amount: number) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
};

const parseOrderDate = (order: AdminOrderItem): Date => {
  const str = order.createdAt || order.date;
  if (!str) return new Date();
  const d = new Date(str);
  return isNaN(d.getTime()) ? new Date() : d;
};

export default function AdminOverviewView({
  productsCount,
  categoriesCount,
  ordersCount,
  vouchersCount,
  products = [],
  categories = [],
  orders = [],
  vouchers = [],
  onNavigate,
}: AdminOverviewViewProps) {
  // Ngày hiện tại
  const now = new Date();
  const dateFormatted = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(now);

  // =========================================================================
  // 1. TÍNH TOÁN DỮ LIỆU THẬT CHO HÔM NAY TỪ DANH SÁCH ĐƠN HÀNG & KHO
  // =========================================================================
  const {
    todayOrders,
    todayRevenue,
    yesterdayRevenue,
    growthPercent,
    newCustomersToday,
    lowStockCount,
    pendingPackingCount,
    pendingShippingCount,
  } = useMemo(() => {
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    const yesterdayStart = new Date(todayStart.getTime() - 86400000);
    const yesterdayEnd = new Date(todayEnd.getTime() - 86400000);

    // Lọc đơn hàng hôm nay
    const tOrders = orders.filter((o) => {
      const d = parseOrderDate(o);
      return d >= todayStart && d <= todayEnd;
    });

    // Lọc đơn hàng hôm qua
    const yOrders = orders.filter((o) => {
      const d = parseOrderDate(o);
      return d >= yesterdayStart && d <= yesterdayEnd;
    });

    const tRev = tOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const yRev = yOrders.reduce((sum, o) => sum + (o.total || 0), 0);

    let growth = 0;
    if (yRev > 0) {
      growth = Math.round(((tRev - yRev) / yRev) * 100);
    } else if (tRev > 0) {
      growth = 100;
    }

    // Đếm khách mua hôm nay (dựa trên tên hoặc sđt duy nhất)
    const custSet = new Set(tOrders.map((o) => o.customer || o.phone).filter(Boolean));

    // Sản phẩm sắp hết hàng (tồn kho <= 5)
    const lowStock = products.filter((p) => (p.totalStock ?? 0) <= 5).length;

    // Đơn cần đóng gói (Pending, Processing, Chờ xác nhận, Đang đóng gói)
    const packing = orders.filter((o) => {
      const s = (o.status || "").toLowerCase();
      return (
        s.includes("pending") ||
        s.includes("chờ") ||
        s.includes("xác nhận") ||
        s.includes("đóng gói") ||
        s.includes("processing")
      );
    }).length;

    // Đơn chờ shipper / đang giao (Shipping, Delivering, Đang giao)
    const shipping = orders.filter((o) => {
      const s = (o.status || "").toLowerCase();
      return (
        s.includes("shipp") ||
        s.includes("delivering") ||
        s.includes("vận chuyển") ||
        s.includes("giao")
      );
    }).length;

    return {
      todayOrders: tOrders,
      todayRevenue: tRev,
      yesterdayRevenue: yRev,
      growthPercent: growth,
      newCustomersToday: custSet.size,
      lowStockCount: lowStock,
      pendingPackingCount: packing,
      pendingShippingCount: shipping,
    };
  }, [orders, products]);

  // =========================================================================
  // 2. BIỂU ĐỒ NHỊP ĐỘ DOANH SỐ THEO GIỜ THẬT TRONG NGÀY (24H)
  // =========================================================================
  const todayHourlyChart = useMemo(() => {
    // 12 mốc 2 giờ (0h, 2h, ..., 22h)
    const timeSlots = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
    const categoriesLabels = timeSlots.map((h) => `${h}h`);

    // Tính tổng doanh thu thật cho từng mốc giờ từ các đơn hàng hôm nay
    const revenueSlots = new Array(timeSlots.length).fill(0);

    todayOrders.forEach((o) => {
      const orderHour = parseOrderDate(o).getHours();
      const slotIndex = Math.floor(orderHour / 2);
      if (slotIndex >= 0 && slotIndex < revenueSlots.length) {
        revenueSlots[slotIndex] += o.total || 0;
      }
    });

    const options: ApexOptions = {
      chart: {
        type: "area",
        toolbar: { show: false },
        zoom: { enabled: false },
        background: "transparent",
        fontFamily: "inherit",
      },
      colors: ["#10b981"],
      dataLabels: { enabled: false },
      stroke: { curve: "smooth", width: 3 },
      fill: {
        type: "gradient",
        gradient: {
          shadeIntensity: 1,
          opacityFrom: 0.45,
          opacityTo: 0.05,
          stops: [0, 90, 100],
        },
      },
      xaxis: {
        categories: categoriesLabels,
        labels: { style: { colors: "#71717a", fontSize: "11px", fontWeight: 500 } },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        labels: {
          formatter: (val: number) => {
            if (val >= 1000000) return `${(val / 1000000).toFixed(1)} tr`;
            if (val >= 1000) return `${(val / 1000).toFixed(0)} k`;
            return `${val} ₫`;
          },
          style: { colors: "#71717a", fontSize: "11px" },
        },
      },
      tooltip: {
        theme: "dark",
        y: { formatter: (val: number) => formatVND(val) },
      },
      grid: {
        borderColor: "#e4e4e733",
        strokeDashArray: 4,
      },
    };

    return {
      series: [
        {
          name: "Doanh thu thật hôm nay",
          data: revenueSlots,
        },
      ],
      options,
    };
  }, [todayOrders]);

  // Danh sách đơn hiển thị trên bảng: Ưu tiên đơn hôm nay, nếu hôm nay chưa có đơn thì hiển thị 5 đơn gần nhất
  const displayedOrders = useMemo(() => {
    if (todayOrders.length > 0) return todayOrders;
    return orders.slice(0, 5);
  }, [todayOrders, orders]);

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* ========================================================= */}
      {/* 1. HEADER: XEM NHANH TRONG NGÀY & NÚT SANG TRANG THỐNG KÊ */}
      {/* ========================================================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 sm:p-7 rounded-3xl bg-linear-to-r from-emerald-950 via-zinc-900 to-zinc-900 text-white shadow-xl relative overflow-hidden border border-emerald-900/50">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Dữ liệu thực tế hôm nay • {dateFormatted}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Tổng quan Hoạt động Trong ngày
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl">
            Thống kê trực tiếp từ đơn hàng, dòng tiền và kho vật tư đang vận hành trên hệ thống.
          </p>
        </div>

        {/* Nút to mở trang Thống kê chuyên sâu */}
        <div className="relative z-10 shrink-0">
          <button
            onClick={() => onNavigate?.("analytics")}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-sm shadow-lg shadow-emerald-500/25 transition group cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>Mở Báo cáo &amp; Thống kê Chuyên sâu</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Decor background blur */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* ========================================================= */}
      {/* 2. 4 THẺ CHỈ SỐ NHANH TRONG NGÀY HÔM NAY (DATA THẬT)       */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Doanh thu hôm nay */}
        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Doanh thu hôm nay</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50">
            {formatVND(todayRevenue)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
            {growthPercent >= 0 ? (
              <span className="text-emerald-600 inline-flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+{growthPercent}%</span>
              </span>
            ) : (
              <span className="text-rose-600 inline-flex items-center gap-1">
                <TrendingDown className="w-3.5 h-3.5" />
                <span>{growthPercent}%</span>
              </span>
            )}
            <span className="text-zinc-400 font-normal">so với hôm qua ({formatVND(yesterdayRevenue)})</span>
          </div>
        </div>

        {/* Đơn hàng mới hôm nay */}
        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:border-blue-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Đơn hàng mới hôm nay</span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50">
            {todayOrders.length} <span className="text-xs font-normal text-zinc-400">đơn phát sinh</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-600 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Tổng cộng: {ordersCount} đơn đã ghi nhận</span>
          </div>
        </div>

        {/* Khách hàng mua hôm nay */}
        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:border-purple-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Khách mua hôm nay</span>
            <div className="w-8 h-8 rounded-xl bg-purple-100 dark:bg-purple-950/80 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-zinc-50">
            {newCustomersToday} <span className="text-xs font-normal text-zinc-400">khách hàng</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-purple-600 font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{todayOrders.length > 0 ? "Giao dịch thực" : "Chờ giao dịch mới"}</span>
          </div>
        </div>

        {/* Cảnh báo kho cần nhập ngay */}
        <div className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Cảnh báo tồn kho gấp</span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">
            {lowStockCount} <span className="text-xs font-normal text-zinc-400">vật tư &le; 5</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-amber-600 font-semibold">
            <button
              onClick={() => onNavigate?.("products")}
              className="hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Kiểm tra kho {productsCount} mặt hàng</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. NHỊP ĐỘ BÁN HÀNG THEO GIỜ & CÁC TÁC VỤ CẦN XỬ LÝ HÔM NAY */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biểu đồ nhịp độ 24h hôm nay (Chiếm 2 cột) */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600" />
                <span>Nhịp độ Doanh số Trong ngày (24 Giờ Thực Tế)</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Dòng tiền thu được theo từng khung giờ thực của các đơn hàng phát sinh hôm nay.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
              {todayOrders.length > 0 ? `${todayOrders.length} đơn hôm nay` : "Chưa có đơn hôm nay"}
            </span>
          </div>

          <div className="min-h-[260px] w-full">
            <Chart
              type="area"
              series={todayHourlyChart.series}
              options={todayHourlyChart.options}
              height={260}
            />
          </div>
        </div>

        {/* Tác vụ cần xử lý gấp hôm nay (Chiếm 1 cột) */}
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 mb-1">
              <Box className="w-5 h-5 text-amber-500" />
              <span>Việc cần xử lý hôm nay</span>
            </h2>
            <p className="text-xs text-zinc-400 mb-4">
              Nhiệm vụ vận hành kho và giao hàng thực tế theo trạng thái cơ sở dữ liệu.
            </p>

            <div className="space-y-3">
              <div
                onClick={() => onNavigate?.("orders")}
                className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-500/20 hover:border-amber-500/40 transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-xs">
                    {pendingPackingCount}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      Đơn chờ xác nhận &amp; đóng gói
                    </h3>
                    <p className="text-[11px] text-zinc-500">Cần chuẩn bị vật tư</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-400" />
              </div>

              <div
                onClick={() => onNavigate?.("orders")}
                className="p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-500/20 hover:border-blue-500/40 transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-500 text-white flex items-center justify-center font-bold text-xs">
                    {pendingShippingCount}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      Đơn đang vận chuyển
                    </h3>
                    <p className="text-[11px] text-zinc-500">Theo dõi lộ trình giao khách</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-400" />
              </div>

              <div
                onClick={() => onNavigate?.("products")}
                className="p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-500/20 hover:border-rose-500/40 transition cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold text-xs">
                    {lowStockCount}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      Vật tư tồn kho thấp (&le; 5)
                    </h3>
                    <p className="text-[11px] text-zinc-500">Cần lên kế hoạch nhập hàng</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-400" />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={() => onNavigate?.("analytics")}
              className="w-full py-2.5 text-center text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Xem phân tích đa ngày &amp; báo cáo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. DANH SÁCH ĐƠN HÀNG HÔM NAY (QUICK ORDERS TODAY - DATA THẬT) */}
      {/* ========================================================= */}
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {todayOrders.length > 0
                ? `Đơn hàng Phát sinh Hôm nay (${todayOrders.length})`
                : "Đơn hàng Gần nhất trên Hệ thống"}
            </h2>
            <p className="text-xs text-zinc-400">
              {todayOrders.length > 0
                ? "Các giao dịch thực tế được ghi nhận trong ngày hôm nay"
                : "Hôm nay chưa phát sinh đơn mới. Hiển thị các đơn đặt hàng gần đây nhất."}
            </p>
          </div>
          <button
            onClick={() => onNavigate?.("orders")}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Quản lý tất cả ({ordersCount} đơn)</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          {displayedOrders.length > 0 ? (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="pb-3 pl-2">Mã đơn</th>
                  <th className="pb-3">Khách hàng</th>
                  <th className="pb-3">Thời gian</th>
                  <th className="pb-3">Phương thức</th>
                  <th className="pb-3 text-right">Tổng tiền</th>
                  <th className="pb-3 text-center">Tình trạng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {displayedOrders.map((order) => {
                  const isPayOS = (order.paymentMethod || "").toLowerCase().includes("payos");
                  return (
                    <tr key={order.id} className="hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30 transition">
                      <td className="py-3 pl-2 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                        #{order.orderCode || order.id.slice(0, 8)}
                      </td>
                      <td className="py-3">
                        <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                          {order.customer || "Khách mua hàng"}
                        </div>
                        <div className="text-[10px] text-zinc-400 font-mono">{order.phone || "---"}</div>
                      </td>
                      <td className="py-3 text-[11px] text-zinc-500">
                        {order.createdAt ? new Date(order.createdAt).toLocaleString("vi-VN") : order.date}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-semibold text-[10px] ${
                            isPayOS
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300"
                              : "bg-amber-50 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300"
                          }`}
                        >
                          {isPayOS ? "payOS VietQR" : (order.paymentMethod || "COD Tiền mặt")}
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold text-zinc-900 dark:text-zinc-100">
                        {formatVND(order.total || 0)}
                      </td>
                      <td className="py-3 text-center">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                          {order.status || "Đã ghi nhận"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
              <Inbox className="w-10 h-10 text-zinc-300 dark:text-zinc-600" />
              <h3 className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Hệ thống chưa có đơn hàng nào</h3>
              <p className="text-xs text-zinc-400">Khi khách hàng đặt hàng, danh sách sẽ tự động xuất hiện tại đây.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
