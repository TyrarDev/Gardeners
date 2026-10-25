"use client";

import React, { useRef, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  User,
  Lock,
  Shield,
  Sprout,
  Receipt,
  Bell,
  Sparkles,
  MonitorSmartphone,
  Fingerprint,
} from "lucide-react";
import { ProfileTabId, ProfileNavigationGroup } from "./types";

interface ProfileSidebarProps {
  activeTab: ProfileTabId;
  onSelectTab: (tab: ProfileTabId) => void;
}

const NAVIGATION_GROUPS: ProfileNavigationGroup[] = [
  {
    groupTitle: "TÀI KHOẢN",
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
        label: "Quyền riêng tư",
        iconName: "shield",
      },
      {
        id: "my_garden",
        label: "Khu vườn của tôi",
        iconName: "sprout",
      },
    ],
  },
  {
    groupTitle: "MUA HÀNG",
    items: [
      {
        id: "billing",
        label: "Lịch sử thanh toán",
        iconName: "receipt",
      },
    ],
  },
  {
    groupTitle: "TUỲ CHỌN",
    items: [
      {
        id: "notifications",
        label: "Thông báo",
        iconName: "bell",
      },
    ],
  },
];

const ALL_NAV_ITEMS = NAVIGATION_GROUPS.flatMap((group) => group.items);

export default function ProfileSidebar({
  activeTab,
  onSelectTab,
}: ProfileSidebarProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto scroll active pill into view on mobile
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
      case "fingerprint":
      case "login_methods":
        return <Fingerprint className={iconClass} />;
      case "devices":
        return <MonitorSmartphone className={iconClass} />;
      case "shield":
        return <Shield className={iconClass} />;
      case "sprout":
        return <Sprout className={iconClass} />;
      case "receipt":
        return <Receipt className={iconClass} />;
      case "bell":
        return <Bell className={iconClass} />;
      default:
        return <Sparkles className={iconClass} />;
    }
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. GIAO DIỆN MOBILE: THANH TAB THEO CHIỀU NGANG KÉO VUỐT ĐƯỢC (LG:HIDDEN) */}
      {/* ========================================================================= */}
      <div className="w-full block lg:hidden mb-6 sticky top-0 z-30 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md pt-2 pb-1 border-b border-zinc-100 dark:border-zinc-800">
        {/* Mobile Header Title */}
        <div className="flex items-center gap-3 mb-3.5">
          <Link href="/" className="shrink-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 ring-2 ring-emerald-500/20">
              <Sprout className="w-5 h-5 stroke-[2.2]" />
            </div>
          </Link>
          <div>
            <h2 className="text-lg font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
              Cài đặt tài khoản
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Kéo ngang để chọn mục quản lý
            </p>
          </div>
        </div>

        {/* Horizontal Scrollable Tabs Strip */}
        <div className="relative -mx-4 px-4 sm:-mx-6 sm:px-6">
          <div
            ref={scrollContainerRef}
            className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar scroll-smooth touch-pan-x"
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {ALL_NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  data-tab-id={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs whitespace-nowrap font-medium transition-all cursor-pointer shrink-0 group ${
                    isActive
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm font-semibold scale-100"
                      : "bg-zinc-100 dark:bg-zinc-800/90 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  }`}
                >
                  {renderIcon(item.iconName, isActive, true)}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. GIAO DIỆN DESKTOP: SIDEBAR DỌC TRUYỀN THỐNG (HIDDEN LG:BLOCK)          */}
      {/* ========================================================================= */}
      <aside
        className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-28 xl:top-32 self-start max-h-[calc(100vh-140px)] overflow-y-auto no-scrollbar"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {/* Top Header Section with Gardeners Brand Logo */}
        <div className="mb-6">
          <Link href="/" className="inline-block group mb-3.5">
            <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25 ring-4 ring-emerald-500/15 group-hover:scale-105 transition-transform duration-300">
              <Sprout className="w-7 h-7 stroke-[2.2] group-hover:rotate-6 transition-transform duration-300" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
              </span>
            </div>
          </Link>

          <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight">
            Cài đặt tài khoản
          </h2>
          <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
            Quản lý hồ sơ, đơn hàng và bảo mật.
          </p>
        </div>

        {/* Navigation Groups */}
        <div className="space-y-6">
          {NAVIGATION_GROUPS.map((group) => (
            <div key={group.groupTitle}>
              <p className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 tracking-wider uppercase px-2 mb-2 select-none">
                {group.groupTitle}
              </p>

              <nav className="space-y-1">
                {group.items.map((item) => {
                  const isActive = activeTab === item.id;

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelectTab(item.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs sm:text-[13px] font-medium transition-all group cursor-pointer text-left ${
                        isActive
                          ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm font-semibold"
                          : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-100"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {renderIcon(item.iconName, isActive, false)}
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            isActive
                              ? "bg-white/20 text-white dark:bg-zinc-900/10 dark:text-zinc-900"
                              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
