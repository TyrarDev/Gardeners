"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sprout,
  LayoutDashboard,
  BarChart3,
  Package,
  ShoppingBag,
  FolderTree,
  TicketPercent,
  BookOpen,
  MessageSquareText,
  SlidersHorizontal,
  FileSpreadsheet,
  ScrollText,
  Code2,
  ExternalLink,
  LogOut,
  X,
  ShieldCheck,
  ChevronRight,
  User,
  Users,
  KeyRound,
} from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePublicSettingsQuery } from "@/hooks/useSettingsQuery";
import { canViewAdminTask } from "@/lib/permissions";

export type AdminTaskKey =
  | "dashboard"
  | "analytics"
  | "products"
  | "orders"
  | "users"
  | "roles"
  | "categories"
  | "vouchers"
  | "guides"
  | "conversations"
  | "settings"
  | "import-export"
  | "audit-logs"
  | "developer"
  | "profile";

export interface AdminTaskItem {
  key: AdminTaskKey;
  label: string;
  subtitle: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
  group?: "business" | "system";
}

export const ADMIN_TASKS: AdminTaskItem[] = [
  {
    key: "dashboard",
    label: "Tổng quan",
    subtitle: "Xem nhanh nhịp độ bán hàng, đơn mới & công việc hôm nay",
    icon: LayoutDashboard,
    badge: "Hôm nay",
    badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  },
  {
    key: "analytics",
    label: "Thống kê & Báo cáo",
    subtitle: "Phân tích doanh thu, bộ lọc thời gian tự chọn & biểu đồ chi tiết",
    icon: BarChart3,
    badge: "",
    badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  },
  {
    key: "products",
    label: "Quản lý sản phẩm",
    subtitle: "Quản lý kho 48 vật tư, giá bán, biến thể & tồn kho",
    icon: Package,
    badge: "48",
    badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  },
  {
    key: "orders",
    label: "Quản lý đơn hàng",
    subtitle: "Theo dõi tình trạng đơn đặt hàng, vận chuyển & thanh toán",
    icon: ShoppingBag,
    badge: "12",
    badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  {
    key: "users",
    label: "Quản lý người dùng",
    subtitle: "Hồ sơ thành viên, lịch sử chi tiêu, phân quyền & khóa tài khoản",
    icon: Users,
  },
  {
    key: "roles",
    label: "Phân quyền & Vai trò",
    subtitle: "Thiết lập vai trò nhân sự và kiểm soát quyền Xem / Thêm / Sửa / Xóa",
    icon: KeyRound,
    badge: "RBAC",
    badgeColor: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
  },
  {
    key: "categories",
    label: "Danh mục vật tư",
    subtitle: "Cấu hình cây phân loại danh mục chính và danh mục con",
    icon: FolderTree,
  },
  {
    key: "vouchers",
    label: "Khuyến mãi & Voucher",
    subtitle: "Thiết lập mã giảm giá, ưu đãi thành viên & quà tặng",
    icon: TicketPercent,
  },
  {
    key: "guides",
    label: "Tài liệu tri thức & Cẩm nang",
    subtitle: "Quản lý tài liệu tri thức AI (Knowledge Base) & bài viết cẩm nang",
    icon: BookOpen,
  },
  {
    key: "conversations",
    label: "Theo dõi hội thoại",
    subtitle: "Xem lịch sử phiên chat, câu hỏi khách hàng & phản hồi của Chatbot AI",
    icon: MessageSquareText,
  },
  {
    key: "settings",
    label: "Cấu hình hệ thống",
    subtitle: "Banner, rate limit, giao diện, API Google/PayOS & vận hành hệ thống",
    icon: SlidersHorizontal,
    group: "system",
  },
  {
    key: "import-export",
    label: "Nhập / Xuất dữ liệu",
    subtitle: "Nhập hoặc xuất dữ liệu sản phẩm, đơn hàng, danh mục bằng Excel",
    icon: FileSpreadsheet,
    group: "system",
  },
  {
    key: "audit-logs",
    label: "Nhật ký hệ thống",
    subtitle: "Lịch sử thêm, sửa, xóa dữ liệu (Audit Log)",
    icon: ScrollText,
    group: "system",
  },
  {
    key: "developer",
    label: "Nhà phát triển",
    subtitle: "Tài liệu Public API, tham số đầu vào, dữ liệu trả về & mã lỗi",
    icon: Code2,
    badge: "API",
    badgeColor: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
    group: "system",
  },
];

interface AdminSidebarProps {
  activeTask: AdminTaskKey;
  onSelectTask: (task: AdminTaskKey) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function AdminSidebar({
  activeTask,
  onSelectTask,
  isOpenMobile,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
}: AdminSidebarProps) {
  const { user, setLogoutModalOpen } = useAuthStore();
  const { data: publicSettings } = usePublicSettingsQuery();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const developerModeEnabled =
    (mounted && Boolean(publicSettings?.developerModeEnabled)) || activeTask === "developer";

  const handleTaskClick = (key: AdminTaskKey) => {
    onSelectTask(key);
    onCloseMobile();
  };

  const handleLogoutClick = () => {
    setLogoutModalOpen(true);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 border-r border-zinc-200/80 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 select-none">
      {/* ========================================================= */}
      {/* 1. Ở TRÊN: LOGO THƯƠNG HIỆU & NÚT THU GỌN / MỞ RỘNG       */}
      {/* ========================================================= */}
      <div
        className={`border-b border-zinc-100 dark:border-zinc-800/80 flex items-center transition-all duration-300 ${isCollapsed ? "p-3.5 flex-col gap-2 justify-center" : "p-5 justify-between"
          }`}
      >
        <Link
          href="/admin"
          className="flex items-center gap-3 group focus:outline-hidden"
          onClick={(e) => {
            e.preventDefault();
            handleTaskClick("dashboard");
          }}
          title="Gardeners Admin"
        >
          {/* Logo icon Sprout */}
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25 group-hover:scale-105 transition-all duration-300 shrink-0">
            <Sprout className="w-5.5 h-5.5 stroke-[2.3] transition-transform duration-300 group-hover:rotate-6" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
          </div>

          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-black tracking-tight text-zinc-900 dark:text-zinc-50 group-hover:text-emerald-600 transition-colors">
                  Gardeners
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50">
                  <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  Admin
                </span>
              </div>
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 -mt-0.5 tracking-tight">
                Hệ thống quản trị
              </span>
            </div>
          )}
        </Link>



        {/* Nút đóng sidebar trên màn hình mobile */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          aria-label="Đóng menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* ========================================================= */}
      {/* 2. Ở GIỮA: DANH SÁCH CÁC TÁC VỤ QUẢN TRỊ (NAVIGATION MENU) */}
      {/* ========================================================= */}
      <div
        className={`flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700 transition-all duration-300 ${isCollapsed ? "px-2 py-4 space-y-4" : "px-3.5 py-4 space-y-6"
          }`}
      >
        {[
          { id: "business", title: "Tác vụ quản lý" },
          { id: "system", title: "Hệ thống" },
        ].map((section) => {
          const sectionTasks = ADMIN_TASKS.filter(
            (t) =>
              (t.group ?? "business") === section.id &&
              (t.key !== "developer" || developerModeEnabled) &&
              canViewAdminTask(user, t.key)
          );
          if (sectionTasks.length === 0) return null;

          return (
          <div key={section.id}>
            {!isCollapsed ? (
              <p className="px-2.5 mb-2 text-[11px] font-bold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                {section.title}
              </p>
            ) : (
              <div className="w-8 mx-auto my-2 border-t border-zinc-200 dark:border-zinc-800" />
            )}

            <nav className="space-y-1">
              {sectionTasks.map((task) => {
                const Icon = task.icon;
                const isActive = activeTask === task.key;

                return (
                  <div key={task.key} className="relative group/tooltip">
                    <button
                      onClick={() => handleTaskClick(task.key)}
                      title={task.label}
                      className={`w-full flex items-center transition-all duration-200 cursor-pointer ${isCollapsed
                        ? "justify-center p-2.5 rounded-xl"
                        : "justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-left"
                        } ${isActive
                          ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25 dark:bg-emerald-600"
                          : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-800/60"
                        }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-5 h-5 shrink-0 transition-colors ${isActive
                            ? "text-white"
                            : "text-zinc-400 group-hover:text-emerald-600 dark:text-zinc-400 dark:group-hover:text-emerald-400"
                            }`}
                        />
                        {!isCollapsed && <span className="truncate">{task.label}</span>}
                      </div>

                      {!isCollapsed ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {task.badge && (
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive
                                ? "bg-white/20 text-white"
                                : task.badgeColor || "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                                }`}
                            >
                              {task.badge}
                            </span>
                          )}
                          {isActive && <ChevronRight className="w-4 h-4 text-emerald-100" />}
                        </div>
                      ) : (
                        task.badge && (
                          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-zinc-900" />
                        )
                      )}
                    </button>

                    {/* TOOLTIP HIỂN THỊ KHI THU NHỎ SIDEBAR VÀ HOVER VÀO ICON */}
                    {isCollapsed && (
                      <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-semibold rounded-xl shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover/tooltip:opacity-100 group-hover/tooltip:pointer-events-auto transition-all duration-150 z-50 flex items-center gap-2 border border-zinc-700/60 drop-shadow-lg">
                        <span>{task.label}</span>
                        {task.badge && (
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${task.badgeColor || "bg-emerald-500/20 text-emerald-300"
                              }`}
                          >
                            {task.badge}
                          </span>
                        )}
                        {/* Mũi tên tooltip chỉ về icon */}
                        <div className="absolute -left-1 top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-zinc-900 dark:border-r-zinc-800" />
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
          );
        })}

        {/* Lối tắt ra Website người dùng */}
        <div className={`pt-2 border-t border-zinc-100 dark:border-zinc-800/80 ${isCollapsed ? "flex justify-center" : ""}`}>
          {!isCollapsed ? (
            <>
              <p className="px-2.5 mb-2 text-[11px] font-bold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                Xem trước
              </p>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-600 hover:text-emerald-700 hover:bg-emerald-50/70 dark:text-zinc-300 dark:hover:text-emerald-300 dark:hover:bg-emerald-950/30 transition-all duration-200 group"
              >
                <div className="flex items-center gap-3">
                  <ExternalLink className="w-5 h-5 text-zinc-400 group-hover:text-emerald-600 dark:text-zinc-400 dark:group-hover:text-emerald-400" />
                  <span>Xem trang bán hàng</span>
                </div>
                <span className="text-[10px] text-zinc-400 group-hover:text-emerald-600 font-mono">
                  /home
                </span>
              </Link>
            </>
          ) : (
            <div className="relative group/tooltip">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
                title="Xem trang bán hàng (/home)"
              >
                <ExternalLink className="w-5 h-5" />
              </Link>

              {/* Tooltip khi hover */}
              <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-semibold rounded-xl shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover/tooltip:opacity-100 group-hover/tooltip:pointer-events-auto transition-all duration-150 z-50 flex items-center gap-2 border border-zinc-700/60 drop-shadow-lg">
                <span>Xem trang bán hàng (/home)</span>
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-zinc-900 dark:border-r-zinc-800" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. Ở DƯỚI CÙNG THANH BÊN TRÁI: THÔNG TIN & ĐĂNG XUẤT       */}
      {/* ========================================================= */}
      <div
        className={`border-t border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/60 flex flex-col gap-2 transition-all duration-300 ${isCollapsed ? "p-2 items-center" : "p-3.5"
          }`}
      >
        {!isCollapsed ? (
          <>
            {/* Thông tin nhanh admin đang đăng nhập */}
            <div
              onClick={() => handleTaskClick("profile")}
              className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 cursor-pointer transition-colors"
              title="Xem hồ sơ cá nhân quản trị"
            >
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0 border border-emerald-300/40">
                {user?.fullName ? user.fullName.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {user?.fullName || user?.email || "Quản trị viên"}
                </p>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {user?.role || "Super Admin"}
                </p>
              </div>
            </div>

            {/* Nút Đăng xuất đầy đủ */}
            <button
              onClick={handleLogoutClick}
              className="w-full flex items-center justify-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 bg-white dark:bg-zinc-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/40 shadow-xs hover:shadow-sm transition-all duration-200 cursor-pointer group"
            >
              <LogOut className="w-4.5 h-4.5 transition-transform group-hover:-translate-x-0.5 text-rose-500 dark:text-rose-400" />
              <span>Đăng xuất tài khoản</span>
            </button>
          </>
        ) : (
          <>
            {/* Avatar thu nhỏ với tooltip */}
            <div
              onClick={() => handleTaskClick("profile")}
              className="relative group/tooltip flex justify-center py-1 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-center shrink-0 border border-emerald-300/40 hover:ring-2 hover:ring-emerald-500/50 transition-all">
                {user?.fullName ? user.fullName.charAt(0).toUpperCase() : "A"}
              </div>

              {/* Tooltip hiển thị tên Quản trị viên */}
              <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-semibold rounded-xl shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover/tooltip:opacity-100 group-hover/tooltip:pointer-events-auto transition-all duration-150 z-50 flex flex-col border border-zinc-700/60 drop-shadow-lg">
                <span className="font-bold">{user?.fullName || user?.email || "Quản trị viên"}</span>
                <span className="text-[10px] text-zinc-400">{user?.role || "Super Admin"}</span>
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-zinc-900 dark:border-r-zinc-800" />
              </div>
            </div>

            {/* Nút đăng xuất thu nhỏ với tooltip */}
            <div className="relative group/tooltip flex justify-center w-full">
              <button
                onClick={handleLogoutClick}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/40 transition-colors cursor-pointer"
                title="Đăng xuất tài khoản"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>

              {/* Tooltip khi hover đăng xuất */}
              <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-900 dark:bg-zinc-800 text-rose-400 text-xs font-semibold rounded-xl shadow-xl whitespace-nowrap opacity-0 pointer-events-none group-hover/tooltip:opacity-100 group-hover/tooltip:pointer-events-auto transition-all duration-150 z-50 flex items-center gap-2 border border-zinc-700/60 drop-shadow-lg">
                <span>Đăng xuất tài khoản</span>
                <div className="absolute -left-1 top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-zinc-900 dark:border-r-zinc-800" />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (cố định bên trái, tự động co giãn w-20 hoặc w-72) */}
      <aside
        className={`hidden lg:flex lg:flex-col ${isCollapsed ? "lg:w-20" : "lg:w-72"
          } lg:shrink-0 lg:fixed lg:inset-y-0 lg:z-30 transition-all duration-300 ease-in-out`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar Drawer (luôn mở đầy đủ trên thiết bị di động) */}
      <aside
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] transform transition-transform duration-300 ease-in-out ${isOpenMobile ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
