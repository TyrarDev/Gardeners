"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sprout,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  User,
  LogIn,
  LogOut,
  ShoppingBag,
  Search,
  Menu,
  X,
  Sparkles,
  ShieldCheck,
  Truck,
  PhoneCall,
  Package,
  Heart,
  Loader2,
  Code2,
} from "lucide-react";
import TreeNavigator from "@/components/layouts/TreeNavigator";
import NotificationBell from "@/components/layouts/NotificationBell";
import UserAvatar from "@/components/ui/UserAvatar";
import { useCategoryStore } from "@/stores/useCategoryStore";
import { useSettingStore } from "@/stores/useSettingStore";
import { usePublicSettingsQuery } from "@/hooks/useSettingsQuery";
import { useAuthStore } from "@/stores/useAuthStore";
import { useCartStore } from "@/stores/useCartStore";
import { useSearchModalStore } from "@/stores/useSearchModalStore";
import { useLiveLanguage } from "@/stores/useLanguageStore";
export type { CategoryItem } from "@/types";

const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();

  // Cart reactive count
  const [mounted, setMounted] = useState<boolean>(false);
  const cartCount = useCartStore((s) => s.getTotalCount());
  const {
    language: activeLang,
    allowLanguageSwitcher,
    enabledPacks,
    setLanguage,
  } = useLiveLanguage();
  const [langMenuOpen, setLangMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const displayCartCount = mounted ? cartCount : 0;

  // Scroll detection to hide header and show botanical tree
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  // Connect to Zustand stores
  const { categories, fetchCategories, loading } = useCategoryStore();
  const { announcements: storeAnnouncements, fetchAnnouncements } = useSettingStore();
  const { data: publicSettings } = usePublicSettingsQuery();
  const announcementsEnabled = mounted ? (publicSettings?.announcementsEnabled ?? true) : true;
  const developerModeEnabled = mounted && Boolean(publicSettings?.developerModeEnabled);
  const { user: authUser, isAuthenticated, login: authLogin, logout: authLogout, initAuth, isUserNavOpen, setUserNavOpen, setLogoutModalOpen } = useAuthStore();

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  // Rotating announcements state (fetched from SystemSetting in DB via useSettingStore)
  const announcements = storeAnnouncements.length > 0 ? storeAnnouncements : [
    "Cửa hàng nông nghiệp xanh – Phân bón, hạt giống & cây cảnh chất lượng cao",
    "Miễn phí vận chuyển toàn quốc cho đơn hàng từ 300.000đ",
    "100% Nguồn gốc chính hãng – Cam kết hạt giống F1 nảy mầm khỏe",
    "Hotline tư vấn kỹ thuật gieo trồng 24/7: 1900 8888",
  ];
  const [currentAnnouncementIndex, setCurrentAnnouncementIndex] = useState<number>(0);
  const [isAnnouncementPaused, setIsAnnouncementPaused] = useState<boolean>(false);

  const nextAnnouncement = () => {
    setCurrentAnnouncementIndex((prev) => (prev + 1) % announcements.length);
  };

  const prevAnnouncement = () => {
    setCurrentAnnouncementIndex(
      (prev) => (prev - 1 + announcements.length) % announcements.length
    );
  };

  const getAnnouncementIcon = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes("vận chuyển") || lower.includes("ship")) {
      return <Truck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />;
    }
    if (lower.includes("chính hãng") || lower.includes("cam kết")) {
      return <ShieldCheck className="w-3.5 h-3.5 text-teal-300 shrink-0" />;
    }
    if (lower.includes("hotline") || lower.includes("tư vấn")) {
      return <PhoneCall className="w-3.5 h-3.5 text-emerald-200 shrink-0" />;
    }
    return <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
  };

  // Mobile menu & Login modal states
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState<boolean>(false);

  // Real authentication state from useAuthStore
  const isLoggedIn = isAuthenticated;
  const user = authUser
    ? {
        name: authUser.fullName,
        fullName: authUser.fullName,
        email: authUser.email,
        avatarUrl: authUser.avatarUrl,
      }
    : null;

  // Login form state
  const [loginEmail, setLoginEmail] = useState<string>("");
  const [loginPassword, setLoginPassword] = useState<string>("");
  const [loginLoading, setLoginLoading] = useState<boolean>(false);

  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize Auth & Fetch data from database via Stores
  useEffect(() => {
    initAuth();
    fetchCategories();
    fetchAnnouncements();

    const handleReconnected = () => {
      fetchCategories();
      fetchAnnouncements();
      initAuth();
    };

    window.addEventListener("app:reconnected", handleReconnected);
    window.addEventListener("online", handleReconnected);

    return () => {
      window.removeEventListener("app:reconnected", handleReconnected);
      window.removeEventListener("online", handleReconnected);
    };
  }, [initAuth, fetchCategories, fetchAnnouncements]);

  // Scroll detection to hide header and show botanical tree
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 90);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-rotate announcement every 3.8 seconds if not hovered
  useEffect(() => {
    if (announcements.length <= 1 || isAnnouncementPaused) return;
    const interval = setInterval(() => {
      nextAnnouncement();
    }, 3800);

    return () => clearInterval(interval);
  }, [announcements.length, isAnnouncementPaused]);

  // Handle Dropdown hover
  const handleMouseEnter = (catId: string) => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
    }
    setActiveDropdown(catId);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  // Login handler
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) return;
    setLoginLoading(true);
    try {
      const res = await authLogin({
        usernameOrEmail: loginEmail,
        password: loginPassword,
      });
      if (res.status === 200 && res.data.success) {
        setShowLoginModal(false);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setUserDropdownOpen(false);
    setLogoutModalOpen(true);
  };

  // Dedicated layout rule: Auth pages do not render header, tree navigator, or footer
  const isAuthPage =
    pathname === "/auth" ||
    pathname === "/login" ||
    pathname?.startsWith("/auth/") ||
    pathname?.startsWith("/login/");

  if (isAuthPage) {
    return null;
  }

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full backdrop-blur-md bg-white/95 dark:bg-zinc-950/95 border-b border-emerald-100 dark:border-emerald-950/50 shadow-xs transition-all duration-500 ease-in-out hidden lg:block ${
          isScrolled
            ? "-translate-y-full opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100"
        }`}
      >
        {/* Top announcement bar - Modern Minimalist Auto-Ticker */}
        {announcementsEnabled && (
        <div
          onMouseEnter={() => setIsAnnouncementPaused(true)}
          onMouseLeave={() => setIsAnnouncementPaused(false)}
          className="relative bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white text-xs py-2 px-4 sm:px-6 lg:px-10 xl:px-12 border-b border-emerald-900/50 select-none shadow-xs"
        >
          <div className="w-full flex items-center justify-center relative">
            {/* Center: Interactive Rotating Announcement */}
            <div
              onClick={nextAnnouncement}
              title="Nhấn để xem thông báo tiếp theo"
              className="relative h-6 w-full max-w-2xl overflow-hidden flex items-center justify-center cursor-pointer group"
            >
              {announcements.map((text, idx) => {
                const isActive = idx === currentAnnouncementIndex;
                const isPrev =
                  idx ===
                  (currentAnnouncementIndex - 1 + announcements.length) %
                    announcements.length;

                return (
                  <div
                    key={idx}
                    className={`absolute inset-0 flex items-center justify-center gap-2.5 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isActive
                        ? "opacity-100 translate-y-0 scale-100 blur-none pointer-events-auto"
                        : isPrev
                        ? "opacity-0 -translate-y-6 scale-95 blur-[1px] pointer-events-none"
                        : "opacity-0 translate-y-6 scale-95 blur-[1px] pointer-events-none"
                    }`}
                  >
                    {getAnnouncementIcon(text)}
                    <span className="font-medium text-xs sm:text-[13px] tracking-wide text-emerald-50 text-center truncate max-w-[70vw] sm:max-w-none group-hover:text-emerald-200 transition-colors">
                      {text}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Right: Modern Glassmorphism Capsule Counter & Micro Indicators */}
            <div className="absolute right-0 hidden sm:flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/20 backdrop-blur-md shadow-xs">
              <span className="font-mono text-[11px] font-semibold text-emerald-300 tracking-wider">
                0{currentAnnouncementIndex + 1}
              </span>
              <span className="text-[10px] text-emerald-600 font-light">/</span>
              <span className="font-mono text-[11px] text-emerald-400/60 tracking-wider">
                0{announcements.length}
              </span>

              {/* Minimalist segmented indicators */}
              <div className="flex items-center gap-1 pl-1.5 border-l border-emerald-800/60">
                {announcements.map((_, i) => (
                  <button
                    key={i}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentAnnouncementIndex(i);
                    }}
                    aria-label={`Chuyển đến thông báo ${i + 1}`}
                    className="group relative py-1 focus:outline-hidden cursor-pointer"
                  >
                    <div
                      className={`h-1 rounded-full transition-all duration-400 ${
                        i === currentAnnouncementIndex
                          ? "w-3.5 bg-emerald-300 shadow-xs shadow-emerald-400/40"
                          : "w-1.5 bg-emerald-800/80 hover:bg-emerald-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            {developerModeEnabled && (
              <Link
                href="/developers"
                className="absolute left-0 hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/30 text-[11px] font-semibold text-indigo-100 transition-colors"
                title="Cổng tài liệu Public API cho nhà phát triển"
              >
                <Code2 className="w-3 h-3 text-indigo-300" />
                <span>Public API</span>
              </Link>
            )}
          </div>
        </div>
        )}

        {/* Main Navbar - FULL WIDTH */}
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12">
          <div className="flex items-center justify-between h-18 gap-4">
            {/* ========================================================= */}
            {/* 1. BÊN TRÁI: TÊN CỬA HÀNG (STORE BRANDING / LOGO) */}
            {/* ========================================================= */}
            <div className="flex items-center shrink-0">
              <Link
                href="/"
                className="group flex items-center gap-3 focus:outline-hidden"
              >
                {/* Botanical Icon Badge */}
                <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-all duration-300">
                  <Sprout className="w-6 h-6 stroke-[2.2] transition-transform duration-300 group-hover:rotate-6" />
                  <span className="absolute -top-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
                  </span>
                </div>

                {/* Brand Name & Tagline */}
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-2xl font-black tracking-tight text-zinc-900 dark:text-zinc-50 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors whitespace-nowrap">
                      Gardeners
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Shop
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 -mt-1 tracking-wide whitespace-nowrap">
                    Nâng niu mầm xanh
                  </span>
                </div>
              </Link>
            </div>

            {/* ========================================================= */}
            {/* 2. Ở GIỮA: TRANG CHỦ & CÁC CATEGORIES TỪ DATABASE */}
            {/* ========================================================= */}
            <nav className="hidden lg:flex items-center justify-center gap-2 xl:gap-3 flex-1 px-4">
              {/* Trang chủ */}
              <Link
                href="/"
                className={`relative px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  pathname === "/"
                    ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/40 shadow-xs"
                    : "text-zinc-700 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50"
                }`}
              >
                <span>Trang chủ</span>
                {pathname === "/" && (
                  <span className="absolute bottom-0 left-3.5 right-3.5 h-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full" />
                )}
              </Link>

              {/* Cửa hàng / Sản phẩm */}
              <Link
                href="/products"
                className={`relative px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  pathname.startsWith("/products")
                    ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/40 shadow-xs"
                    : "text-zinc-700 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50"
                }`}
              >
                <span>Cửa hàng</span>
                {pathname.startsWith("/products") && (
                  <span className="absolute bottom-0 left-3.5 right-3.5 h-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full" />
                )}
              </Link>

              {/* Categories fetched from database */}
              {loading ? (
                // Skeleton loading state
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-8 w-24 rounded-lg bg-zinc-200 dark:bg-zinc-800 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                categories.map((category) => {
                  const hasSub =
                    category.subCategories && category.subCategories.length > 0;
                  const isHovered = activeDropdown === category.id;

                  return (
                    <div
                      key={category.id}
                      className="relative shrink-0"
                      onMouseEnter={() => handleMouseEnter(category.id)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <Link
                        href={`/category/${category.id}`}
                        className={`group px-3.5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap ${
                          isHovered
                            ? "text-emerald-700 dark:text-emerald-400 bg-emerald-50/80 dark:bg-emerald-950/40"
                            : "text-zinc-700 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50"
                        }`}
                      >
                        <span>{category.name}</span>
                        {hasSub && (
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-600 transition-transform duration-200 ${
                              isHovered ? "rotate-180" : ""
                            }`}
                          />
                        )}
                      </Link>

                      {/* Dropdown menu for subcategories */}
                      {hasSub && isHovered && (
                        <div className="absolute left-0 top-full pt-2 w-56 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                          <div className="rounded-xl bg-white dark:bg-zinc-900 shadow-xl border border-zinc-100 dark:border-zinc-800 p-2 overflow-hidden">
                            <div className="text-[11px] font-bold text-zinc-400 dark:text-zinc-500 uppercase px-3 py-1.5 tracking-wider">
                              Phân loại {category.name}
                            </div>
                            <div className="space-y-0.5">
                              {category.subCategories?.map((sub) => (
                                <Link
                                  key={sub.id}
                                  href={`/category/${sub.id}`}
                                  className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                                >
                                  <span>{sub.name}</span>
                                  <span className="text-[10px] text-zinc-400">→</span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </nav>

            {/* ========================================================= */}
            {/* 3. BÊN PHẢI: CHỖ ĐỂ ĐĂNG NHẬP / TÀI KHOẢN KHÁCH HÀNG */}
            {/* ========================================================= */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Quick actions: Search & Cart */}
              <button
                type="button"
                onClick={() => useSearchModalStore.getState().openSearch()}
                aria-label="Tìm kiếm (Ctrl + K)"
                title="Tìm kiếm sản phẩm, hạt giống, phân bón (Ctrl + K)"
                className="p-2 rounded-full text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <Search className="w-5 h-5" />
              </button>

              {mounted && allowLanguageSwitcher && enabledPacks.length > 0 && (
                <div data-no-i18n="true" className="relative">
                  <button
                    type="button"
                    onClick={() => setLangMenuOpen((v) => !v)}
                    title="Đổi ngôn ngữ hiển thị"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900 hover:border-emerald-500 text-xs font-bold text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <span>
                      {activeLang === "vi"
                        ? "🇻🇳"
                        : enabledPacks.find((p) => p.code === activeLang)?.flag || "🌐"}
                    </span>
                    <span className="uppercase">{activeLang}</span>
                    <ChevronDown className="w-3 h-3 text-zinc-400" />
                  </button>

                  {langMenuOpen && (
                    <div
                      onMouseLeave={() => setLangMenuOpen(false)}
                      className="absolute right-0 mt-2 w-44 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl p-1.5 z-50 space-y-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setLanguage("vi", true);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                          activeLang === "vi"
                            ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                            : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>🇻🇳</span>
                          <span>Tiếng Việt</span>
                        </span>
                        <span className="text-[10px] uppercase opacity-70">VI</span>
                      </button>

                      {enabledPacks.map((pack) => (
                        <button
                          key={pack.code}
                          type="button"
                          onClick={() => {
                            setLanguage(pack.code, true);
                            setLangMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                            activeLang === pack.code
                              ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                              : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span>{pack.flag}</span>
                            <span className="truncate">{pack.name}</span>
                          </span>
                          <span className="text-[10px] uppercase opacity-70">{pack.code}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <NotificationBell />

              <Link
                href="/cart"
                aria-label={`Giỏ hàng (${displayCartCount} sản phẩm)`}
                className="relative p-2 rounded-full text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer group"
              >
                <ShoppingBag className="w-5 h-5 transition-transform group-hover:scale-110" />
                <span
                  key={displayCartCount}
                  className={`absolute top-1 right-1 flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-emerald-600 text-[10px] font-bold text-white transition-all duration-300 ${
                    displayCartCount > 0 ? "scale-100 shadow-xs" : "opacity-90"
                  }`}
                >
                  {displayCartCount > 99 ? "99+" : displayCartCount}
                </span>
              </Link>

              <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800 mx-1 hidden sm:block" />

              {/* Login / User Status Area */}
              {!isLoggedIn ? (
                // Trạng thái: Chưa đăng nhập
                <div className="flex items-center gap-2">
                  <Link
                    href="/auth"
                    className="relative group flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-600/20 hover:shadow-emerald-600/30 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    <span>Đăng nhập</span>
                  </Link>
                </div>
              ) : (
                // Trạng thái: Đã đăng nhập (Avatar kích hoạt Right Nav Drawer 250-300px)
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserNavOpen(!isUserNavOpen)}
                    className="flex items-center gap-2 p-1.5 pr-3 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors border border-emerald-200/60 dark:border-emerald-900/60 cursor-pointer group"
                    title="Mở menu tài khoản cá nhân"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold shadow-xs group-hover:scale-105 transition-transform overflow-hidden ring-1 ring-emerald-500/30 shrink-0">
                      <UserAvatar src={user?.avatarUrl} name={user?.name} />
                    </div>
                    <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-100 max-w-[100px] truncate hidden sm:inline">
                      {user?.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-600 transition-colors" />
                  </button>
                </div>
              )}

              {/* Mobile menu toggle button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                aria-label="Menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* MOBILE DRAWER / MENU */}
        {/* ========================================================= */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-zinc-100 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 px-4 pt-3 pb-6 space-y-3">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-semibold ${
                pathname === "/"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                  : "text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50"
              }`}
            >
              Trang chủ
            </Link>

            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <p className="px-3 text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Danh mục sản phẩm (Database)
              </p>
              <div className="space-y-1">
                {loading ? (
                  <div className="p-3 text-xs text-zinc-400 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                    Đang tải danh mục...
                  </div>
                ) : (
                  categories.map((cat) => (
                    <div key={cat.id} className="space-y-1">
                      <Link
                        href={`/category/${cat.id}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg"
                      >
                        <span>{cat.name}</span>
                        {cat.subCategories && cat.subCategories.length > 0 && (
                          <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                            {cat.subCategories.length}
                          </span>
                        )}
                      </Link>

                      {/* Sub-items in mobile */}
                      {cat.subCategories && (
                        <div className="pl-6 space-y-1">
                          {cat.subCategories.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/category/${sub.id}`}
                              onClick={() => setMobileMenuOpen(false)}
                              className="block px-3 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:text-emerald-600"
                            >
                              • {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Mobile login action */}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
              {!isLoggedIn ? (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setShowLoginModal(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 shadow-md"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Đăng nhập tài khoản</span>
                </button>
              ) : (
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold overflow-hidden ring-1 ring-emerald-500/30 shrink-0">
                      <UserAvatar src={user?.avatarUrl} name={user?.name} />
                    </div>
                    <div>
                      <p className="text-xs font-bold">{user?.name}</p>
                      <p className="text-[10px] text-zinc-400">{user?.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-xs text-red-600 font-medium px-2 py-1"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ========================================================= */}
      {/* MODAL ĐĂNG NHẬP (QUICK LOGIN POPUP) */}
      {/* ========================================================= */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-2xl p-6 sm:p-8">
            {/* Close button */}
            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="mx-auto flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 mb-3">
                <Sprout className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
                Chào mừng bạn đến với Gardeners
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                Đăng nhập để theo dõi đơn hàng và ưu đãi dành riêng cho bạn
              </p>
            </div>

            {/* Login form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Email / Số điện thoại
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="gardener@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Mật khẩu
                  </label>
                  <a
                    href="#"
                    className="text-[11px] text-emerald-600 hover:underline"
                  >
                    Quên mật khẩu?
                  </a>
                </div>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full py-3 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-600/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {loginLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang đăng nhập...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Đăng nhập ngay</span>
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <span className="text-xs text-zinc-500">
                  Chưa có tài khoản?{" "}
                  <a
                    href="#"
                    className="font-semibold text-emerald-600 hover:underline"
                  >
                    Đăng ký miễn phí
                  </a>
                </span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Botanical Tree Navigator - Expands branches on scroll in bottom-left corner */}
      <TreeNavigator
        categories={categories}
        onOpenLogin={() => router.push("/auth")}
        onOpenUserNav={() => setUserNavOpen(true)}
        isLoggedIn={isLoggedIn}
        user={user}
      />
    </>
  );
};

export default Header;