"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Menu,
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShoppingBag,
  Package,
  ChevronDown,
  User,
  LogOut,
  Settings,
  ExternalLink,
  ShieldCheck,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  ArrowRight,
} from "lucide-react";
import api from "@/lib/api";
import { useAuthStore } from "@/stores/useAuthStore";
import { AdminTaskKey } from "./AdminSidebar";

interface AdminTopNavbarProps {
  pageTitle: string;
  pageSubtitle: string;
  onOpenMobileSidebar: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onSelectTask?: (task: AdminTaskKey) => void;
  activeTask?: AdminTaskKey;
}

interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  type: "order" | "stock" | "voucher" | "review";
  isRead: boolean;
  targetTask: AdminTaskKey;
  targetLabel: string;
  details: { label: string; value: string }[];
}

const SAMPLE_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "Đơn hàng mới #ORD-9912",
    desc: "Khách hàng Nguyễn Văn An đặt mua Combo Vườn Rau Ban Công (650.000₫)",
    time: "5 phút trước",
    type: "order",
    isRead: false,
    targetTask: "orders",
    targetLabel: "Quản lý đơn hàng",
    details: [
      { label: "Mã đơn hàng", value: "#ORD-9912" },
      { label: "Khách hàng", value: "Nguyễn Văn An" },
      { label: "Tổng tiền", value: "650.000₫" },
      { label: "Trạng thái", value: "Chờ xác nhận" },
    ],
  },
  {
    id: "n2",
    title: "Cảnh báo tồn kho",
    desc: "Hạt giống cà chua bi F1 Tochiotome chỉ còn dưới 10 gói trong kho",
    time: "24 phút trước",
    type: "stock",
    isRead: false,
    targetTask: "products",
    targetLabel: "Quản lý sản phẩm",
    details: [
      { label: "Sản phẩm", value: "Hạt giống cà chua bi F1 Tochiotome" },
      { label: "Tồn kho", value: "< 10 gói" },
      { label: "Mức độ", value: "Sắp hết hàng" },
    ],
  },
  {
    id: "n3",
    title: "Mã giảm giá được áp dụng",
    desc: "Khách hàng vừa sử dụng voucher GARDEN10 tiết kiệm 65.000₫",
    time: "1 giờ trước",
    type: "voucher",
    isRead: false,
    targetTask: "vouchers",
    targetLabel: "Khuyến mãi & Voucher",
    details: [
      { label: "Mã voucher", value: "GARDEN10" },
      { label: "Mức giảm", value: "65.000₫" },
      { label: "Trạng thái", value: "Đang hoạt động" },
    ],
  },
  {
    id: "n4",
    title: "Đánh giá 5 sao mới",
    desc: "Khách hàng đánh giá xuất sắc cho Đất sạch Namix 20dm³",
    time: "2 giờ trước",
    type: "review",
    isRead: true,
    targetTask: "products",
    targetLabel: "Quản lý sản phẩm",
    details: [
      { label: "Sản phẩm", value: "Đất sạch Namix 20dm³" },
      { label: "Số sao", value: "5 / 5 ★" },
    ],
  },
];

const formatVnd = (n: number) => `${Math.round(n || 0).toLocaleString("vi-VN")}₫`;

const formatRelativeTime = (iso?: string) => {
  if (!iso) return "Gần đây";
  const diffMin = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} giờ trước`;
  return `${Math.floor(diffHr / 24)} ngày trước`;
};

export default function AdminTopNavbar({
  pageTitle,
  pageSubtitle,
  onOpenMobileSidebar,
  isCollapsed = false,
  onToggleCollapse,
  onSelectTask,
  activeTask,
}: AdminTopNavbarProps) {
  const { user, setLogoutModalOpen } = useAuthStore();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SAMPLE_NOTIFICATIONS);
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Tải thông báo thực tế từ máy chủ (đơn hàng mới, tồn kho thấp, voucher)
  useEffect(() => {
    let active = true;
    const loadNotifications = async () => {
      try {
        const [ordersRes, productsRes, vouchersRes, pubRes] = await Promise.allSettled([
          api.get("/api/orders"),
          api.get("/api/products"),
          api.get("/api/vouchers"),
          api.get("/api/system-settings/public"),
        ]);

        if (!active) return;

        const threshold =
          pubRes.status === "fulfilled" && typeof pubRes.value.data?.lowStockThreshold === "number"
            ? pubRes.value.data.lowStockThreshold
            : 10;

        let readIds: string[] = [];
        try {
          readIds = JSON.parse(localStorage.getItem("admin_read_notifs") || "[]");
        } catch {
          readIds = [];
        }

        const live: NotificationItem[] = [];

        if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value.data)) {
          const recentOrders = (ordersRes.value.data as Array<Record<string, any>>).slice(0, 2);
          for (const o of recentOrders) {
            const id = `order-${o.id ?? o.orderCode}`;
            live.push({
              id,
              title: `Đơn hàng #${o.orderCode || String(o.id).slice(0, 8)}`,
              desc: `Khách hàng ${o.customerName || o.recipientName || "Khách"} đặt đơn trị giá ${formatVnd(o.totalAmount ?? o.finalAmount)}`,
              time: formatRelativeTime(o.orderDate || o.createdAt),
              type: "order",
              isRead: readIds.includes(id),
              targetTask: "orders",
              targetLabel: "Mở Quản lý đơn hàng",
              details: [
                { label: "Mã đơn", value: `#${o.orderCode || String(o.id).slice(0, 8)}` },
                { label: "Khách hàng", value: o.customerName || o.recipientName || "Khách hàng" },
                { label: "Số điện thoại", value: o.customerPhone || o.phoneNumber || "—" },
                { label: "Tổng tiền", value: formatVnd(o.totalAmount ?? o.finalAmount) },
                { label: "Thanh toán", value: o.paymentMethod || "COD" },
                { label: "Trạng thái", value: String(o.status ?? "Đang xử lý") },
              ],
            });
          }
        }

        if (productsRes.status === "fulfilled" && Array.isArray(productsRes.value.data)) {
          const lowStock = (productsRes.value.data as Array<Record<string, any>>)
            .filter((p) => Number(p.totalStock ?? 0) <= threshold)
            .slice(0, 2);
          for (const p of lowStock) {
            const id = `stock-${p.id}`;
            live.push({
              id,
              title: "Cảnh báo tồn kho thấp",
              desc: `${p.name} chỉ còn ${p.totalStock ?? 0} sản phẩm trong kho (ngưỡng <= ${threshold})`,
              time: "Hiện tại",
              type: "stock",
              isRead: readIds.includes(id),
              targetTask: "products",
              targetLabel: "Mở Quản lý sản phẩm",
              details: [
                { label: "Sản phẩm", value: p.name },
                { label: "Danh mục", value: p.categoryName || "—" },
                { label: "Tồn kho hiện tại", value: `${p.totalStock ?? 0}` },
                { label: "Ngưỡng cảnh báo", value: `<= ${threshold}` },
                { label: "Giá bán", value: formatVnd(p.price) },
              ],
            });
          }
        }

        if (vouchersRes.status === "fulfilled") {
          const vData = Array.isArray(vouchersRes.value.data)
            ? vouchersRes.value.data
            : vouchersRes.value.data?.data;
          if (Array.isArray(vData) && vData.length > 0) {
            const v = vData[0] as Record<string, any>;
            const id = `voucher-${v.id ?? v.code}`;
            live.push({
              id,
              title: `Voucher đang chạy: ${v.code}`,
              desc: `${v.description || "Mã giảm giá khuyến mãi"} • Đã dùng ${v.usedCount ?? 0} lượt`,
              time: "Đang hiệu lực",
              type: "voucher",
              isRead: readIds.includes(id),
              targetTask: "vouchers",
              targetLabel: "Mở Khuyến mãi & Voucher",
              details: [
                { label: "Mã voucher", value: v.code },
                { label: "Mô tả", value: v.description || "—" },
                { label: "Lượt đã dùng", value: `${v.usedCount ?? 0}${v.usageLimit ? ` / ${v.usageLimit}` : ""}` },
                { label: "Đơn tối thiểu", value: formatVnd(v.minOrderAmount ?? 0) },
              ],
            });
          }
        }

        if (live.length > 0) {
          setNotifications(live);
        }
      } catch {
        // Giữ thông báo mẫu nếu API chưa sẵn sàng
      }
    };
    loadNotifications();
    return () => {
      active = false;
    };
  }, []);

  // Xử lý click ra ngoài để đóng dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(e.target as Node)
      ) {
        setIsNotificationsOpen(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const persistReadIds = (ids: string[]) => {
    try {
      localStorage.setItem("admin_read_notifs", JSON.stringify(ids));
    } catch {}
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, isRead: true }));
      persistReadIds(next.map((n) => n.id));
      return next;
    });
  };

  const handleOpenNotification = (item: NotificationItem) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n));
      persistReadIds(next.filter((n) => n.isRead).map((n) => n.id));
      return next;
    });
    setIsNotificationsOpen(false);
    setSelectedNotification({ ...item, isRead: true });
  };

  const getNotificationIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "order":
        return <ShoppingBag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case "stock":
        return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case "voucher":
        return <Package className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />;
    }
  };

  return (
    <>
    <header className="sticky top-0 z-20 w-full h-18 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200/80 dark:border-zinc-800 transition-colors select-none">
      <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* ========================================================= */}
        {/* BÊN TRÁI THANH NGANG: TÊN TRANG & SUB TITLE TRANG HIỆN TẠI */}
        {/* ========================================================= */}
        <div className="flex items-center gap-3 min-w-0">
          {/* Nút Hamburger bật/tắt Sidebar trên Mobile/Tablet */}
          <button
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-xl text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800 focus:outline-hidden transition-colors cursor-pointer"
            aria-label="Mở menu quản trị"
          >
            <Menu className="w-5.5 h-5.5" />
          </button>

          {/* Nút Thu nhỏ / Mở rộng Sidebar trên Desktop */}
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="hidden lg:flex p-2 rounded-xl text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              title={isCollapsed ? "Mở rộng thanh menu" : "Thu nhỏ thanh menu"}
              aria-label={isCollapsed ? "Mở rộng thanh menu" : "Thu nhỏ thanh menu"}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Tiêu đề trang & Subtitle trang hiện tại */}
          <div className="flex flex-col min-w-0">
            <h1 className="text-base sm:text-lg lg:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
              {pageTitle}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium truncate -mt-0.5">
              {pageSubtitle}
            </p>
          </div>
        </div>

        {/* ========================================================= */}
        {/* BÊN PHẢI THANH NGANG: ICON BELL, AVATAR & TÊN ĐĂNG NHẬP    */}
        {/* ========================================================= */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Trạng thái server mini */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100/80 dark:bg-zinc-800/60 border border-zinc-200/50 dark:border-zinc-700/50 text-xs text-zinc-600 dark:text-zinc-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Hệ thống: Trực tuyến</span>
          </div>

          {/* ICON BELL (THÔNG BÁO) CÓ BADGE VÀ DROPDOWN */}
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => {
                setIsNotificationsOpen((prev) => !prev);
                setIsUserMenuOpen(false);
              }}
              className="relative p-2.5 rounded-xl text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800 focus:outline-hidden transition-colors cursor-pointer"
              aria-label="Thông báo hệ thống"
            >
              <Bell className="w-5 h-5" />

              {/* Badge số thông báo chưa đọc */}
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4.5 min-w-[18px] px-1 items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold shadow-xs shadow-rose-500/40 animate-in fade-in zoom-in-75">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown danh sách thông báo */}
            {isNotificationsOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-900/10 dark:shadow-black/40 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-2.5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      Thông báo
                    </span>
                    {unreadCount > 0 && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {unreadCount} mới
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Đọc tất cả
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto thin-scrollbar divide-y divide-zinc-100 dark:divide-zinc-800/80">
                  {notifications.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => handleOpenNotification(item)}
                      className={`w-full text-left p-3.5 flex items-start gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer group ${
                        !item.isRead ? "bg-emerald-50/40 dark:bg-emerald-950/20" : ""
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 shrink-0 mt-0.5">
                        {getNotificationIcon(item.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {item.title}
                          </p>
                          <span className="text-[10px] text-zinc-400 shrink-0">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
                          {item.desc}
                        </p>
                        <span className="inline-flex items-center gap-1 mt-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          Bấm để xem nhanh <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="px-4 py-2 border-t border-zinc-100 dark:border-zinc-800 text-center">
                  <span className="text-[11px] text-zinc-400">
                    Cập nhật thời gian thực từ máy chủ
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Dải phân cách mỏng */}
          <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800 mx-0.5" />

          {/* AVATAR + TÊN TÀI KHOẢN ĐĂNG NHẬP + DROPDOWN */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => {
                setIsUserMenuOpen((prev) => !prev);
                setIsNotificationsOpen(false);
              }}
              className="flex items-center gap-2.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors focus:outline-hidden cursor-pointer group"
              aria-label="Tài khoản quản trị viên"
            >
              {/* Avatar người dùng */}
              {user?.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.fullName || "Avatar"}
                  className="w-9 h-9 rounded-full object-cover border-2 border-emerald-500/30"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                  {user?.fullName ? user.fullName.charAt(0).toUpperCase() : "A"}
                </div>
              )}

              {/* Tên tài khoản & chức danh */}
              <div className="hidden md:flex flex-col text-left">
                <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate max-w-[140px]">
                  {user?.fullName || user?.email || "Quản trị viên"}
                </span>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 -mt-0.5 truncate">
                  {user?.role || "Quản trị viên cấp cao"}
                </span>
              </div>

              <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200 transition-transform duration-200" />
            </button>

            {/* Dropdown Menu tài khoản */}
            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl shadow-zinc-900/10 dark:shadow-black/40 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                {/* Header tài khoản trong popup */}
                <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                  <p className="text-xs text-zinc-400 font-medium">Đang đăng nhập với tư cách</p>
                  <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {user?.fullName || "Quản trị viên"}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {user?.email || "admin@gardeners.vn"}
                  </p>
                </div>

                <div className="py-1.5 px-1.5 space-y-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      onSelectTask?.("profile");
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left ${
                      activeTask === "profile"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold"
                        : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <User className={`w-4 h-4 ${activeTask === "profile" ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-400"}`} />
                      <span>Hồ sơ cá nhân</span>
                    </div>
                    {activeTask === "profile" && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    )}
                  </button>

                  <Link
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-zinc-400" />
                    <span>Xem trang bán hàng</span>
                  </Link>
                </div>

                {/* Nút đăng xuất trong dropdown menu */}
                <div className="pt-1.5 px-1.5 border-t border-zinc-100 dark:border-zinc-800">
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      setLogoutModalOpen(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                    <span>Đăng xuất tài khoản</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>

    {/* MODAL XEM NHANH THÔNG BÁO */}
    {selectedNotification && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
        onClick={() => setSelectedNotification(null)}
      >
        <div
          className="w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 shrink-0">
                {getNotificationIcon(selectedNotification.type)}
              </div>
              <div className="min-w-0">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Xem nhanh thông báo • {selectedNotification.time}
                </span>
                <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {selectedNotification.title}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNotification(null)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {selectedNotification.desc}
            </p>

            {selectedNotification.details.length > 0 && (
              <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/40 divide-y divide-zinc-200/70 dark:divide-zinc-800">
                {selectedNotification.details.map((d, idx) => (
                  <div key={idx} className="px-3.5 py-2.5 flex items-center justify-between gap-4 text-xs">
                    <span className="text-zinc-500 dark:text-zinc-400">{d.label}</span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-right">{d.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/40 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSelectedNotification(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 cursor-pointer transition-colors"
            >
              Đóng
            </button>
            {onSelectTask && (
              <button
                type="button"
                onClick={() => {
                  const target = selectedNotification.targetTask;
                  setSelectedNotification(null);
                  onSelectTask(target);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer transition-colors"
              >
                <span>{selectedNotification.targetLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    )}
    </>
  );
}

