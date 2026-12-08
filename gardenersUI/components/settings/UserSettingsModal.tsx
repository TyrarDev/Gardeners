"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Settings,
  X,
  Sun,
  Moon,
  Laptop,
  Palette,
  Volume2,
  VolumeX,
  Search,
  Trash2,
  ShoppingCart,
  History,
  RotateCcw,
  Sparkles,
  Check,
  ShieldCheck,
  ShoppingBag,
  Type,
  Coins,
  Eye,
  SlidersHorizontal,
  BookmarkCheck,
  ZapOff,
  Languages,
} from "lucide-react";
import { useSettingsModalStore } from "@/stores/useSettingsModalStore";
import { useCartStore } from "@/stores/useCartStore";
import { useSearchHistoryStore } from "@/stores/useSearchHistoryStore";
import { useCurrencyStore } from "@/stores/useCurrencyStore";
import { useLiveLanguage } from "@/stores/useLanguageStore";
import {
  saveAndApplyTheme,
  readStoredTheme,
  ThemeMode,
  ThemeColor,
  THEME_COLORS,
} from "@/lib/theme";
import { toast } from "@/components/ui/Toast";
import { Checkbox } from "@/components/ui/Checkbox";
import ConfirmActionModal from "@/components/modals/ConfirmActionModal";

type SettingSection = "all" | "appearance" | "shopping" | "interaction" | "storage";

export default function UserSettingsModal() {
  const { isOpen, closeSettings } = useSettingsModalStore();
  const { items: cartItems, clearCart } = useCartStore();
  const { searches, clearSearches } = useSearchHistoryStore();

  const [activeSection, setActiveSection] = useState<SettingSection>("all");
  const [isResetModalOpen, setIsResetModalOpen] = useState<boolean>(false);

  // 1. Theme & Appearance
  const [themeMode, setThemeMode] = useState<ThemeMode>("system");
  const [themeColor, setThemeColor] = useState<ThemeColor>("emerald");
  const [fontSize, setFontSize] = useState<"normal" | "large">("normal");
  const [reduceMotion, setReduceMotion] = useState<boolean>(false);

  // 2. Shopping Preferences
  const [autoApplyVoucher, setAutoApplyVoucher] = useState<boolean>(true);
  const [rememberCheckoutInfo, setRememberCheckoutInfo] = useState<boolean>(true);
  const [saveRecentlyViewed, setSaveRecentlyViewed] = useState<boolean>(true);
  const {
    currency,
    usdExchangeRate,
    allowCurrencySwitcher,
    setCurrency,
    hydrateCurrency,
  } = useCurrencyStore();
  const {
    language,
    allowLanguageSwitcher,
    enabledPacks,
    setLanguage,
    hydrateLanguage,
  } = useLiveLanguage();

  // 3. Search & Interaction
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [autosuggestEnabled, setAutosuggestEnabled] = useState<boolean>(true);
  const [saveSearchHistory, setSaveSearchHistory] = useState<boolean>(true);

  // Storage item counts
  const [recentlyViewedCount, setRecentlyViewedCount] = useState<number>(0);
  const [compareCount, setCompareCount] = useState<number>(0);

  // Đọc cài đặt khi modal mở
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Theme
    const currentTheme = readStoredTheme();
    setThemeMode(currentTheme.mode);
    setThemeColor(currentTheme.color);

    // Font size
    const storedFontSize = localStorage.getItem("gardeners_font_size");
    if (storedFontSize === "large" || storedFontSize === "normal") {
      setFontSize(storedFontSize);
    }

    // Reduce motion
    const motion = localStorage.getItem("gardeners_reduce_motion");
    if (motion !== null) setReduceMotion(motion === "true");

    // Shopping preferences
    const autoVoucher = localStorage.getItem("gardeners_auto_apply_voucher");
    if (autoVoucher !== null) setAutoApplyVoucher(autoVoucher === "true");

    const rememberCheckout = localStorage.getItem("gardeners_remember_checkout_info");
    if (rememberCheckout !== null) setRememberCheckoutInfo(rememberCheckout === "true");

    const saveViewed = localStorage.getItem("gardeners_save_recently_viewed");
    if (saveViewed !== null) setSaveRecentlyViewed(saveViewed === "true");

    hydrateCurrency();
    hydrateLanguage();

    // Interaction
    const sound = localStorage.getItem("gardeners_sound_enabled");
    if (sound !== null) setSoundEnabled(sound === "true");

    const autosuggest = localStorage.getItem("gardeners_autosuggest_enabled");
    if (autosuggest !== null) setAutosuggestEnabled(autosuggest === "true");

    const saveSearch = localStorage.getItem("gardeners_save_search_history");
    if (saveSearch !== null) setSaveSearchHistory(saveSearch === "true");

    // Local storage counts
    try {
      const viewedRaw = localStorage.getItem("gardeners_recently_viewed");
      if (viewedRaw) {
        const parsed = JSON.parse(viewedRaw);
        if (Array.isArray(parsed)) setRecentlyViewedCount(parsed.length);
      } else {
        setRecentlyViewedCount(0);
      }
    } catch {
      setRecentlyViewedCount(0);
    }

    try {
      const compRaw = localStorage.getItem("gardeners_compare_products");
      if (compRaw) {
        const parsed = JSON.parse(compRaw);
        if (Array.isArray(parsed)) setCompareCount(parsed.length);
      } else {
        setCompareCount(0);
      }
    } catch {
      setCompareCount(0);
    }
  }, [isOpen]);

  // Handle ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeSettings();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeSettings]);

  // Đổi giao diện Sáng / Tối
  const handleModeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    saveAndApplyTheme(themeColor, mode);
    toast.success(
      "Giao diện đã cập nhật",
      `Đã chuyển sang chế độ ${mode === "dark" ? "Giao diện tối (Dark)" : mode === "light" ? "Giao diện sáng (Light)" : "Tự động theo thiết bị"
      }`
    );
  };

  // Đổi màu chủ đạo
  const handleColorChange = (color: ThemeColor) => {
    setThemeColor(color);
    saveAndApplyTheme(color, themeMode);
    toast.success("Màu sắc đã cập nhật", "Đã thay đổi phong cách màu chủ đạo.");
  };

  // Đổi cỡ chữ
  const handleFontSizeChange = (size: "normal" | "large") => {
    setFontSize(size);
    localStorage.setItem("gardeners_font_size", size);
    if (size === "large") {
      document.documentElement.style.fontSize = "17.5px";
    } else {
      document.documentElement.style.fontSize = "";
    }
    toast.success(
      "Cỡ chữ hiển thị",
      size === "large" ? "Đã bật cỡ chữ lớn (115%) dễ đọc" : "Đã đặt về cỡ chữ tiêu chuẩn (100%)"
    );
  };

  // Bật/tắt giảm chuyển động
  const handleToggleReduceMotion = (enabled: boolean) => {
    setReduceMotion(enabled);
    localStorage.setItem("gardeners_reduce_motion", String(enabled));
    if (enabled) {
      document.documentElement.setAttribute("data-reduce-motion", "true");
    } else {
      document.documentElement.removeAttribute("data-reduce-motion");
    }
    toast.info("Trợ năng", enabled ? "Đã giảm bớt hoạt ảnh chuyển động" : "Đã bật đầy đủ hiệu ứng chuyển động");
  };

  // Đổi loại tiền tệ hiển thị
  const handleCurrencyChange = (cur: "vnd" | "usd") => {
    setCurrency(cur, true);
    toast.success(
      "Tiền tệ hiển thị",
      cur === "vnd"
        ? "Đã chuyển tức thì về hiển thị giá chuẩn Việt Nam Đồng (₫)"
        : `Đã chuyển tức thì sang USD ($ • 1 USD ≈ ${Math.round(usdExchangeRate).toLocaleString("vi-VN")}₫)`
    );
  };

  // Đổi ngôn ngữ giao diện Website tức thì
  const handleLanguageChange = (code: string, label: string) => {
    setLanguage(code, true);
    toast.success(
      "Ngôn ngữ hiển thị",
      code === "vi"
        ? "Đã chuyển giao diện về Tiếng Việt (mặc định)"
        : `Đã chuyển tức thì ngôn ngữ Website sang ${label}`
    );
  };

  // Toggle Auto-Apply Voucher
  const handleToggleAutoApplyVoucher = (enabled: boolean) => {
    setAutoApplyVoucher(enabled);
    localStorage.setItem("gardeners_auto_apply_voucher", String(enabled));
    toast.info("Mua sắm", enabled ? "Tự động tìm & áp dụng mã giảm giá tốt nhất khi vào giỏ hàng" : "Đã tắt tự động áp dụng mã giảm giá");
  };

  // Toggle Remember Checkout Info
  const handleToggleRememberCheckout = (enabled: boolean) => {
    setRememberCheckoutInfo(enabled);
    localStorage.setItem("gardeners_remember_checkout_info", String(enabled));
    toast.info("Thanh toán", enabled ? "Ghi nhớ địa chỉ & số điện thoại cho các lần mua sau" : "Đã tắt ghi nhớ thông tin đặt hàng");
  };

  // Toggle Save Recently Viewed
  const handleToggleSaveRecentlyViewed = (enabled: boolean) => {
    setSaveRecentlyViewed(enabled);
    localStorage.setItem("gardeners_save_recently_viewed", String(enabled));
    toast.info("Cài đặt", enabled ? "Đã bật ghi nhớ vật tư & cây cảnh đã xem gần đây" : "Đã tắt ghi nhớ sản phẩm đã xem");
  };

  // Toggle Sound
  const handleToggleSound = (enabled: boolean) => {
    setSoundEnabled(enabled);
    localStorage.setItem("gardeners_sound_enabled", String(enabled));
    toast.info("Cài đặt", enabled ? "Đã bật hiệu ứng âm thanh" : "Đã tắt hiệu ứng âm thanh");
  };

  // Toggle Autosuggest
  const handleToggleAutosuggest = (enabled: boolean) => {
    setAutosuggestEnabled(enabled);
    localStorage.setItem("gardeners_autosuggest_enabled", String(enabled));
    toast.info("Cài đặt", enabled ? "Đã bật tự động gợi ý tìm kiếm" : "Đã tắt tự động gợi ý tìm kiếm");
  };

  // Toggle Save Search History
  const handleToggleSaveSearch = (enabled: boolean) => {
    setSaveSearchHistory(enabled);
    localStorage.setItem("gardeners_save_search_history", String(enabled));
    toast.info("Cài đặt", enabled ? "Đã bật tự động lưu lịch sử tìm kiếm" : "Đã tắt tự động lưu lịch sử tìm kiếm");
  };

  // Xóa giỏ hàng trên trình duyệt
  const handleClearCart = () => {
    clearCart();
    localStorage.removeItem("gardeners_cart");
    toast.success("Đã xóa giỏ hàng", "Toàn bộ vật tư trong giỏ hàng lưu trên trình duyệt này đã được làm sạch.");
  };

  // Xóa lịch sử tìm kiếm
  const handleClearSearchHistory = () => {
    clearSearches();
    localStorage.removeItem("gardeners_recent_searches");
    toast.success("Đã xóa lịch sử tìm kiếm", "Đã dọn dẹp toàn bộ danh sách từ khóa tìm kiếm gần đây.");
  };

  // Xóa lịch sử sản phẩm đã xem
  const handleClearRecentlyViewed = () => {
    localStorage.removeItem("gardeners_recently_viewed");
    setRecentlyViewedCount(0);
    toast.success("Đã dọn dẹp", "Đã xóa toàn bộ danh sách sản phẩm & cây cảnh đã xem gần đây.");
  };

  // Xóa danh sách so sánh sản phẩm
  const handleClearCompare = () => {
    localStorage.removeItem("gardeners_compare_products");
    setCompareCount(0);
    toast.success("Đã dọn dẹp", "Đã xóa toàn bộ danh sách sản phẩm đang lưu trong bảng so sánh.");
  };

  // Đặt lại toàn bộ dữ liệu web
  const handleResetAllData = () => {
    setIsResetModalOpen(true);
  };

  const confirmResetAllData = () => {
    clearCart();
    clearSearches();
    localStorage.removeItem("gardeners_cart");
    localStorage.removeItem("gardeners_recent_searches");
    localStorage.removeItem("gardeners_recently_viewed");
    localStorage.removeItem("gardeners_compare_products");
    localStorage.removeItem("gardeners_sound_enabled");
    localStorage.removeItem("gardeners_autosuggest_enabled");
    localStorage.removeItem("gardeners_save_search_history");
    localStorage.removeItem("gardeners_auto_apply_voucher");
    localStorage.removeItem("gardeners_remember_checkout_info");
    localStorage.removeItem("gardeners_save_recently_viewed");
    localStorage.removeItem("gardeners_font_size");
    localStorage.removeItem("gardeners_reduce_motion");
    localStorage.removeItem("gardeners_currency");
    localStorage.removeItem("gardeners_currency_user_chosen");
    localStorage.removeItem("gardeners_language");
    localStorage.removeItem("gardeners_language_user_chosen");

    document.documentElement.style.fontSize = "";
    document.documentElement.removeAttribute("data-reduce-motion");
    saveAndApplyTheme("emerald", "system");

    setThemeMode("system");
    setThemeColor("emerald");
    setFontSize("normal");
    setReduceMotion(false);
    setCurrency("vnd");
    setLanguage("vi", false);
    setAutoApplyVoucher(true);
    setRememberCheckoutInfo(true);
    setSaveRecentlyViewed(true);
    setSoundEnabled(true);
    setAutosuggestEnabled(true);
    setSaveSearchHistory(true);
    setRecentlyViewedCount(0);
    setCompareCount(0);
    setIsResetModalOpen(false);

    toast.success("Đã đặt lại dữ liệu", "Hệ thống đã dọn sạch toàn bộ bộ nhớ tạm trên trình duyệt.");
    setTimeout(() => {
      closeSettings();
    }, 500);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div
            key="user-settings-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/55 backdrop-blur-sm cursor-pointer"
              onClick={closeSettings}
              aria-hidden="true"
            />

            {/* Popup Modal Box Ở Giữa */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl shadow-2xl z-10 flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-zinc-100 dark:border-zinc-800 shrink-0 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Settings className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                        Cài đặt ứng dụng & Tiện ích
                      </h3>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Tùy chỉnh chế độ hiển thị, trợ năng, mua sắm thông minh và dọn dẹp bộ nhớ tạm
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeSettings}
                    className="p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    aria-label="Đóng cài đặt"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Segmented Filter Pills */}
                <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setActiveSection("all")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${activeSection === "all"
                      ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-xs"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                  >
                    Tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("appearance")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${activeSection === "appearance"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>Giao diện & Trợ năng</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("shopping")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${activeSection === "shopping"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Mua sắm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("interaction")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${activeSection === "interaction"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Tìm kiếm & Tương tác</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection("storage")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${activeSection === "storage"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                      }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Bộ nhớ & Dữ liệu</span>
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto thin-scrollbar p-6 space-y-6">
                {/* 1. GIAO DIỆN & TRỢ NĂNG */}
                {(activeSection === "all" || activeSection === "appearance") && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Palette className="w-4 h-4 text-emerald-600" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Giao diện & Trợ năng quan sát
                      </h4>
                    </div>

                    {/* Sáng / Tối */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleModeChange("light")}
                        className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${themeMode === "light"
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-xs"
                          : "bg-slate-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-emerald-300"
                          }`}
                      >
                        <Sun className="w-5 h-5 mb-1.5 text-amber-500" />
                        <span>Giao diện sáng</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleModeChange("dark")}
                        className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${themeMode === "dark"
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-xs"
                          : "bg-slate-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-emerald-300"
                          }`}
                      >
                        <Moon className="w-5 h-5 mb-1.5 text-indigo-400" />
                        <span>Giao diện tối</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleModeChange("system")}
                        className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${themeMode === "system"
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-400 shadow-xs"
                          : "bg-slate-50 dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-emerald-300"
                          }`}
                      >
                        <Laptop className="w-5 h-5 mb-1.5 text-teal-500" />
                        <span>Theo thiết bị</span>
                      </button>
                    </div>

                    {/* Bảng màu chủ đạo */}
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                      <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100 mb-2">
                        Phong cách màu thực vật chủ đạo:
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {THEME_COLORS.map((c) => {
                          const isSelected = themeColor === c.key;
                          return (
                            <button
                              key={c.key}
                              type="button"
                              onClick={() => handleColorChange(c.key)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${isSelected
                                ? "border-emerald-500 bg-white dark:bg-zinc-900 text-emerald-800 dark:text-emerald-200 shadow-xs font-bold"
                                : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400"
                                }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full shrink-0 ring-1 ring-black/10"
                                style={{ backgroundColor: c.swatch }}
                              />
                              <span>{c.label.split(" ")[0]}</span>
                              {isSelected && <Check className="w-3 h-3 text-emerald-600 ml-0.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Cỡ chữ hiển thị */}
                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                          <Type className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                            Kích thước chữ hiển thị
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            Tăng kích thước chữ giúp người lớn tuổi dễ đọc thông tin hướng dẫn nông nghiệp
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 bg-zinc-200/70 dark:bg-zinc-700/60 p-1 rounded-xl shrink-0">
                        <button
                          type="button"
                          onClick={() => handleFontSizeChange("normal")}
                          className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${fontSize === "normal"
                            ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                            : "text-zinc-600 dark:text-zinc-300"
                            }`}
                        >
                          Tiêu chuẩn
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFontSizeChange("large")}
                          className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${fontSize === "large"
                            ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                            : "text-zinc-600 dark:text-zinc-300"
                            }`}
                        >
                          Chữ lớn
                        </button>
                      </div>
                    </div>

                    {/* Giảm chuyển động (Reduce motion) */}
                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                          <ZapOff className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                            Giảm hiệu ứng động (Reduce Motion)
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            Hạn chế hoạt ảnh xoay, lướt để tăng tốc và tránh mỏi mắt
                          </p>
                        </div>
                      </div>
                      <Checkbox
                        size="md"
                        checked={reduceMotion}
                        onChange={(e) => handleToggleReduceMotion(e.target.checked)}
                        containerClassName="shrink-0"
                        aria-label="Giảm hiệu ứng động"
                      />
                    </div>

                    {/* Ngôn ngữ hiển thị Website */}
                    {allowLanguageSwitcher && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                            <Languages className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Ngôn ngữ hiển thị
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {enabledPacks.length > 0
                                ? "Chuyển đổi ngôn ngữ tức thì trên toàn bộ Website"
                                : "Tiếng Việt (Quản trị viên có thể nạp thêm ngôn ngữ trong Cài đặt hệ thống)"}
                            </p>
                          </div>
                        </div>
                        <div
                          data-no-i18n="true"
                          className="flex flex-wrap items-center gap-1.5 bg-zinc-200/70 dark:bg-zinc-700/60 p-1 rounded-xl shrink-0"
                        >
                          <button
                            type="button"
                            onClick={() => handleLanguageChange("vi", "Tiếng Việt")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${language === "vi"
                              ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                              : "text-zinc-600 dark:text-zinc-300"
                              }`}
                          >
                            🇻🇳 Tiếng Việt
                          </button>
                          {enabledPacks.map((pack) => (
                            <button
                              key={pack.code}
                              type="button"
                              onClick={() =>
                                handleLanguageChange(pack.code, `${pack.flag} ${pack.name}`)
                              }
                              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${language === pack.code
                                ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                                : "text-zinc-600 dark:text-zinc-300"
                                }`}
                            >
                              {pack.flag} {pack.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. MUA SẮM & THANH TOÁN */}
                {(activeSection === "all" || activeSection === "shopping") && (
                  <div className="space-y-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-emerald-600" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Tiện ích mua sắm thông minh
                      </h4>
                    </div>

                    {/* Tự động áp dụng voucher tốt nhất */}
                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                            Tự động gợi ý & áp dụng mã giảm giá tốt nhất
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            Tự động điền voucher có mức giảm cao nhất khi bạn chuyển tới trang thanh toán
                          </p>
                        </div>
                      </div>
                      <Checkbox
                        size="md"
                        checked={autoApplyVoucher}
                        onChange={(e) => handleToggleAutoApplyVoucher(e.target.checked)}
                        containerClassName="shrink-0"
                        aria-label="Tự động gợi ý và áp dụng mã giảm giá tốt nhất"
                      />
                    </div>

                    {/* Ghi nhớ thông tin giao hàng */}
                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                          <BookmarkCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                            Ghi nhớ địa chỉ & thông tin nhận hàng
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            Tự động điền sẵn họ tên, điện thoại và địa chỉ giao hàng đã dùng gần nhất
                          </p>
                        </div>
                      </div>
                      <Checkbox
                        size="md"
                        checked={rememberCheckoutInfo}
                        onChange={(e) => handleToggleRememberCheckout(e.target.checked)}
                        containerClassName="shrink-0"
                        aria-label="Ghi nhớ địa chỉ và thông tin nhận hàng"
                      />
                    </div>

                    {/* Lưu danh sách sản phẩm đã xem */}
                    <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                          <Eye className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                            Lưu danh sách cây cảnh & vật tư đã xem
                          </p>
                          <p className="text-[11px] text-zinc-400">
                            Hiển thị mục &quot;Sản phẩm bạn đã xem gần đây&quot; để dễ dàng tìm lại khi cần
                          </p>
                        </div>
                      </div>
                      <Checkbox
                        size="md"
                        checked={saveRecentlyViewed}
                        onChange={(e) => handleToggleSaveRecentlyViewed(e.target.checked)}
                        containerClassName="shrink-0"
                        aria-label="Lưu danh sách cây cảnh và vật tư đã xem"
                      />
                    </div>

                    {/* Đơn vị tiền tệ hiển thị */}
                    {allowCurrencySwitcher && (
                      <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                            <Coins className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Đơn vị tiền tệ tham khảo
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              1 USD ≈ {Math.round(usdExchangeRate).toLocaleString("vi-VN")}₫ • Đổi tức thì không cần tải lại trang
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 bg-zinc-200/70 dark:bg-zinc-700/60 p-1 rounded-xl shrink-0">
                          <button
                            type="button"
                            onClick={() => handleCurrencyChange("vnd")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${currency === "vnd"
                              ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                              : "text-zinc-600 dark:text-zinc-300"
                              }`}
                          >
                            VNĐ (₫)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCurrencyChange("usd")}
                            className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${currency === "usd"
                              ? "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs"
                              : "text-zinc-600 dark:text-zinc-300"
                              }`}
                          >
                            USD ($)
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. TÌM KIẾM & TƯƠNG TÁC */}
                {(activeSection === "all" || activeSection === "interaction") && (
                  <div className="space-y-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Tìm kiếm & Phản hồi tương tác
                      </h4>
                    </div>

                    <div className="space-y-2.5">
                      {/* Âm thanh phản hồi */}
                      <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Hiệu ứng âm thanh khi thao tác
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Phát âm thanh nhẹ khi thêm vào giỏ hàng hoặc gửi đơn thành công
                            </p>
                          </div>
                        </div>
                        <Checkbox
                          size="md"
                          checked={soundEnabled}
                          onChange={(e) => handleToggleSound(e.target.checked)}
                          containerClassName="shrink-0"
                          aria-label="Hiệu ứng âm thanh khi thao tác"
                        />
                      </div>

                      {/* Tự động gợi ý từ khóa khi tìm kiếm */}
                      <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                            <Search className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Tự động gợi ý từ khóa khi gõ tìm kiếm
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Hiển thị danh sách sản phẩm khớp nhanh khi nhập vào ô tìm kiếm
                            </p>
                          </div>
                        </div>
                        <Checkbox
                          size="md"
                          checked={autosuggestEnabled}
                          onChange={(e) => handleToggleAutosuggest(e.target.checked)}
                          containerClassName="shrink-0"
                          aria-label="Tự động gợi ý từ khóa khi gõ tìm kiếm"
                        />
                      </div>

                      {/* Tự động lưu lịch sử tìm kiếm gần đây */}
                      <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                            <History className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Lưu lịch sử tìm kiếm gần đây
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Ghi nhớ các từ khóa bạn đã tra cứu trên máy này để tái sử dụng
                            </p>
                          </div>
                        </div>
                        <Checkbox
                          size="md"
                          checked={saveSearchHistory}
                          onChange={(e) => handleToggleSaveSearch(e.target.checked)}
                          containerClassName="shrink-0"
                          aria-label="Lưu lịch sử tìm kiếm gần đây"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. XÓA DỮ LIỆU & LÀM SẠCH BỘ NHỚ */}
                {(activeSection === "all" || activeSection === "storage") && (
                  <div className="space-y-3 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                      <Trash2 className="w-4 h-4 text-rose-600" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        Dọn dẹp bộ nhớ đệm & Dữ liệu web
                      </h4>
                    </div>

                    <div className="space-y-2.5">
                      {/* Xóa giỏ hàng */}
                      <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                            <ShoppingCart className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Giỏ hàng trên máy này ({cartItems.length} mặt hàng)
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Xóa trắng toàn bộ vật tư cây cảnh đang lưu trong giỏ hàng tạm thời
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleClearCart}
                          disabled={cartItems.length === 0}
                          className="px-3 py-1.5 rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-bold whitespace-nowrap shrink-0 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Xóa giỏ hàng
                        </button>
                      </div>

                      {/* Xóa lịch sử tìm kiếm */}
                      <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                            <History className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Lịch sử tìm kiếm gần đây ({searches.length} từ khóa)
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Xóa các từ khóa tìm kiếm đã lưu trên máy tính này
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleClearSearchHistory}
                          disabled={searches.length === 0}
                          className="px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-bold whitespace-nowrap shrink-0 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Xóa lịch sử
                        </button>
                      </div>

                      {/* Xóa sản phẩm đã xem gần đây */}
                      <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                            <Eye className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Sản phẩm đã xem gần đây ({recentlyViewedCount} sản phẩm)
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Làm sạch danh sách cây trồng và giá thể bạn đã mở xem
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleClearRecentlyViewed}
                          disabled={recentlyViewedCount === 0}
                          className="px-3 py-1.5 rounded-xl border border-teal-300 dark:border-teal-900/60 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 text-xs font-bold whitespace-nowrap shrink-0 hover:bg-teal-100 dark:hover:bg-teal-900/60 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Xóa cache xem
                        </button>
                      </div>

                      {/* Xóa bảng so sánh sản phẩm */}
                      <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                            <SlidersHorizontal className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                              Danh sách so sánh sản phẩm ({compareCount} vật tư)
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Dọn dẹp danh mục nông sản đang đặt lên bảng so sánh
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleClearCompare}
                          disabled={compareCount === 0}
                          className="px-3 py-1.5 rounded-xl border border-purple-300 dark:border-purple-900/60 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 text-xs font-bold whitespace-nowrap shrink-0 hover:bg-purple-100 dark:hover:bg-purple-900/60 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Xóa so sánh
                        </button>
                      </div>

                      {/* Đặt lại toàn bộ */}
                      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-[11px] text-zinc-400">
                          Khôi phục thiết lập mặc định & xóa sạch mọi cache trình duyệt
                        </span>
                        <button
                          type="button"
                          onClick={handleResetAllData}
                          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold transition-all cursor-pointer self-start sm:self-auto"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Đặt lại tất cả dữ liệu web</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Cài đặt được lưu tự động trên thiết bị của bạn
                </span>
                <button
                  type="button"
                  onClick={closeSettings}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  Hoàn tất & Đóng
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmActionModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={confirmResetAllData}
        title="Đặt lại toàn bộ dữ liệu web?"
        description="Toàn bộ dữ liệu tạm trên trình duyệt (giỏ hàng, lịch sử tìm kiếm, sản phẩm đã xem, bảng so sánh) sẽ được xóa và giao diện trở về mặc định."
        confirmText="Đặt lại ngay"
        cancelText="Hủy bỏ"
      />
    </>
  );
}
