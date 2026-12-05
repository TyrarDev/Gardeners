"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import AdminSidebar, { AdminTaskKey, ADMIN_TASKS } from "./AdminSidebar";
import AdminTopNavbar from "./AdminTopNavbar";
import LogoutConfirmModal from "@/components/modals/LogoutConfirmModal";
import SystemAlertModal from "@/components/modals/SystemAlertModal";

interface AdminLayoutProps {
  children?: React.ReactNode;
  activeTask: AdminTaskKey;
  onSelectTask: (task: AdminTaskKey) => void;
}

export default function AdminLayout({
  children,
  activeTask,
  onSelectTask,
}: AdminLayoutProps) {
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [bannerUrl, setBannerUrl] = useState("");

  // Khôi phục trạng thái thu nhỏ từ localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("admin_sidebar_collapsed");
      if (saved !== null) {
        setIsCollapsed(saved === "true");
      }
    } catch {}
  }, []);

  const handleToggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("admin_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    api
      .get("/api/system-settings/public")
      .then((res) => {
        if (res.status === 200) setBannerUrl(res.data?.adminBannerUrl || "");
      })
      .catch(() => {});
  }, [activeTask]);

  // Lấy thông tin tiêu đề và phụ đề từ tác vụ hiện tại
  const currentTaskInfo =
    activeTask === "profile"
      ? {
          key: "profile" as AdminTaskKey,
          label: "Hồ sơ cá nhân",
          subtitle: "Thông tin cá nhân, bảo mật tài khoản & quyền riêng tư",
        }
      : ADMIN_TASKS.find((t) => t.key === activeTask) || ADMIN_TASKS[0];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col antialiased">
      {/* 1. THANH BÊN TRÁI (LEFT SIDEBAR): Có thể thu nhỏ chỉ để lại icon */}
      <AdminSidebar
        activeTask={activeTask}
        onSelectTask={onSelectTask}
        isOpenMobile={isOpenMobile}
        onCloseMobile={() => setIsOpenMobile(false)}
        isCollapsed={isCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* 2. KHU VỰC NỘI DUNG CHÍNH (MAIN WRAPPER): Tự động mở rộng khi sidebar thu nhỏ */}
      <div
        className={`flex flex-col flex-1 min-w-0 transition-all duration-300 ease-in-out ${
          isCollapsed ? "lg:pl-20" : "lg:pl-72"
        }`}
      >
        {/* 2.1 THANH NGANG Ở TRÊN (TOP NAVBAR) */}
        <AdminTopNavbar
          activeTask={activeTask}
          pageTitle={currentTaskInfo.label}
          pageSubtitle={currentTaskInfo.subtitle}
          onOpenMobileSidebar={() => setIsOpenMobile(true)}
          isCollapsed={isCollapsed}
          onToggleCollapse={handleToggleCollapse}
          onSelectTask={onSelectTask}
        />

        {/* 2.2 NỘI DUNG TÁC VỤ HIỆN TẠI (MAIN CONTENT VIEW): Kéo dài toàn bộ diện tích màn hình */}
        <main className="flex-1 flex flex-col p-4 sm:p-6 lg:p-8 w-full min-w-0">
          {bannerUrl && activeTask === "dashboard" && (
            <div className="mb-6 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 h-36 sm:h-44 w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bannerUrl} alt="Banner quản trị" className="w-full h-full object-cover" />
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Modal xác nhận đăng xuất chuẩn xác */}
      <LogoutConfirmModal />
      <SystemAlertModal />
    </div>
  );
}

