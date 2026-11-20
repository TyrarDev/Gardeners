"use client";

import React, { useRef, useEffect } from "react";
import {
  User,
  Lock,
  Shield,
  Bell,
  Sparkles,
  MonitorSmartphone,
  Fingerprint,
  ShieldCheck,
} from "lucide-react";
import { AdminProfileTabId } from "./types";

export interface AdminProfileSidebarProps {
  activeTab: AdminProfileTabId;
  onSelectTab: (tab: AdminProfileTabId) => void;
}

export interface AdminProfileNavigationItem {
  id: AdminProfileTabId;
  label: string;
  iconName: "user" | "lock" | "login_methods" | "devices" | "shield" | "bell";
  badge?: string;
}

export interface AdminProfileNavigationGroup {
  groupTitle: string;
  items: AdminProfileNavigationItem[];
}

const NAVIGATION_GROUPS: AdminProfileNavigationGroup[] = [
  {
    groupTitle: "TÀI KHOẢN QUẢN TRỊ",
    items: [
      {
        id: "personal",
        label: "Thông tin cá nhân",
        iconName: "user",
      },
      {
        id: "security",
        label: "Mật khẩu & bảo mật",
        iconName: "lock",
      },
      {
        id: "login_methods",
        label: "Phương thức đăng nhập & MXH",
        iconName: "login_methods",
      },
      {
        id: "devices",
        label: "Quản lý thiết bị",
        iconName: "devices",
      },
      {
        id: "privacy",
        label: "Quyền riêng tư & Dữ liệu",
        iconName: "shield",
      },
    ],
  },
  {
    groupTitle: "THÔNG BÁO HỆ THỐNG",
    items: [
      {
        id: "notifications",
        label: "Cài đặt thông báo",
        iconName: "bell",
      },
    ],
  },
];

export default function AdminProfileSidebar({
  activeTab,
  onSelectTab,
}: AdminProfileSidebarProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollContainerRef.current) return;
    const activeEl = scrollContainerRef.current.querySelector<HTMLElement>(
      `[data-tab-id="${activeTab}"]`
    );
    if (activeEl) {
      activeEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeTab]);

  const renderIcon = (iconName: string, isActive: boolean, isMobile: boolean = false) => {
    const iconClass = `${isMobile ? "w-4 h-4" : "w-5 h-5"} shrink-0 transition-colors ${
      isActive
        ? "text-white dark:text-zinc-900"
        : "text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100"
    }`;

    switch (iconName) {
      case "user":
        return <User className={iconClass} />;
      case "lock":
        return <Lock className={iconClass} />;
      case "login_methods":
        return <Fingerprint className={iconClass} />;
      case "devices":
        return <MonitorSmartphone className={iconClass} />;
      case "shield":
        return <Shield className={iconClass} />;
      case "bell":
        return <Bell className={iconClass} />;
      default:
        return <Sparkles className={iconClass} />;
    }
  };

  return (
    <>
      {/* 1. GIAO DIỆN MOBILE / TABLET: THANH TAB THEO CHIỀU NGANG KÉO VUỐT */}
      <div className="w-full block lg:hidden mb-6 sticky top-0 z-30 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md pt-2 pb-1 border-b border-zinc-200/80 dark:border-zinc-800">
        <div className="flex items-center gap-3 mb-3.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
            <ShieldCheck className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              Tài khoản Quản trị viên
            </h2>
            <p className="text-[11px] text-zinc-400">Thiết lập tài khoản & bảo mật Admin</p>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 px-1"
        >
          {NAVIGATION_GROUPS.flatMap((g) => g.items).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                data-tab-id={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                    : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200/70"
                }`}
              >
                {renderIcon(item.iconName, isActive, true)}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. GIAO DIỆN DESKTOP: THANH ĐIỀU HƯỚNG CỐ ĐỊNH BÊN TRÁI */}
      <nav className="hidden lg:block w-72 shrink-0 select-none">
        <div className="sticky top-24 p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs space-y-6">
          {/* Header Profile Badge */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate">
                Cài đặt Quản trị
              </h4>
              <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                Super Admin Account
              </p>
            </div>
          </div>

          {/* Groups list */}
          <div className="space-y-6">
            {NAVIGATION_GROUPS.map((group) => (
              <div key={group.groupTitle} className="space-y-1.5">
                <h3 className="px-3 text-[11px] font-black uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  {group.groupTitle}
                </h3>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onSelectTab(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer group ${
                          isActive
                            ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                            : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/70"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {renderIcon(item.iconName, isActive)}
                          <span className="truncate">{item.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </nav>
    </>
  );
}

