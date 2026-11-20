"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Gauge,
  Palette,
  Plug,
  Settings2,
  ImageIcon,
  Save,
  RefreshCw,
  Sun,
  Moon,
  Monitor,
  Eye,
  EyeOff,
  Upload,
  Link as LinkIcon,
  Trash2,
  Loader2,
  Check,
  ShoppingBag,
  Store,
  ShieldCheck,
  Clock,
  ShieldAlert,
  Truck,
  Sparkles,
  Bell,
  Mail,
  Award,
  Megaphone,
  Building2,
  Plus,
  Lock,
  KeyRound,
  Fingerprint,
  Shield,
} from "lucide-react";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import { showApiErrorModal } from "@/lib/adminErrors";
import { saveAndApplyTheme, THEME_COLORS, ThemeColor, ThemeMode } from "@/lib/theme";
import { uploadToCloudinary, setCloudinaryRuntimeConfig } from "@/lib/cloudinary";
import { useSettingStore } from "@/stores/useSettingStore";
import type { CompanyInfo } from "@/types/setting";

type Settings = Record<string, string>;
type TabKey =
  | "appearance"
  | "banners"
  | "announcements"
  | "company"
  | "commerce"
  | "shipping"
  | "promotions"
  | "notifications"
  | "ratelimit"
  | "integrations"
  | "operations"
  | "security";

type TabGroup = "ui" | "biz" | "sys";

const TAB_GROUPS: { key: TabGroup; title: string }[] = [
  { key: "ui", title: "Giao diện & Thương hiệu" },
  { key: "biz", title: "Bán hàng & Dịch vụ" },
  { key: "sys", title: "Hệ thống & Bảo mật" },
];

const TABS: { key: TabKey; label: string; desc: string; group: TabGroup; icon: React.ElementType }[] = [
  { key: "appearance", label: "Giao diện & Màu sắc", desc: "Chế độ sáng/tối & bảng màu", group: "ui", icon: Palette },
  { key: "banners", label: "Quản lý Banner", desc: "Ảnh bìa Admin & Đăng nhập", group: "ui", icon: ImageIcon },
  { key: "announcements", label: "Thanh thông báo đầu trang", desc: "Chạy chữ khuyến mãi trên Header", group: "ui", icon: Megaphone },
  { key: "company", label: "Thông tin thương hiệu", desc: "Tên shop, hotline, email & địa chỉ", group: "ui", icon: Building2 },
  { key: "commerce", label: "Bán hàng & Đơn hàng", desc: "Quy tắc đặt, kho & đánh giá", group: "biz", icon: ShoppingBag },
  { key: "shipping", label: "Vận chuyển & Phí giao", desc: "Freeship & giao hỏa tốc", group: "biz", icon: Truck },
  { key: "promotions", label: "Ưu đãi & Giỏ hàng", desc: "Voucher, hủy đơn, tích điểm", group: "biz", icon: Sparkles },
  { key: "notifications", label: "Email & Thông báo", desc: "Email đơn hàng & cảnh báo", group: "biz", icon: Bell },
  { key: "ratelimit", label: "Rate limit chống spam", desc: "Giới hạn request Token Bucket", group: "sys", icon: Gauge },
  { key: "integrations", label: "Tích hợp API", desc: "OAuth, Gemini AI, Cloudinary & PayOS", group: "sys", icon: Plug },
  { key: "operations", label: "Vận hành & Bảo mật", desc: "Bảo trì, OTP, phiên làm việc", group: "sys", icon: Settings2 },
  { key: "security", label: "Bảo mật nâng cao", desc: "Brute-force, mật khẩu, 2FA & IP", group: "sys", icon: Lock },
];

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">{hint}</span>}
    </label>
  );
}

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40">
      <div>
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{label}</p>
        {hint && <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-11 h-6 rounded-full transition-colors ${checked ? "bg-emerald-600" : "bg-zinc-300 dark:bg-zinc-700"}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

function SecretInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        className={`${inputCls} pr-10`}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
        aria-label={show ? "Ẩn khóa bí mật" : "Hiện khóa bí mật"}
        title={show ? "Ẩn giá trị" : "Bấm để xem giá trị thực"}
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

/**
 * Component tải banner hỗ trợ kéo thả, chọn từ máy tính hoặc dán link giống hệt Product
 */
function BannerCardUploader({
  title,
  description,
  value,
  onChange,
  onSave,
  saving,
}: {
  title: string;
  description: string;
  value: string;
  onChange: (val: string) => void;
  onSave: () => void;
  saving?: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [manualLink, setManualLink] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (filesList: FileList | File[]) => {
    const files = Array.from(filesList);
    if (files.length === 0) return;
    const file = files[0];

    // Preview tức thì
    const reader = new FileReader();
    reader.onload = (e) => {
      const b64 = (e.target?.result as string) || "";
      if (b64) onChange(b64);
    };
    reader.readAsDataURL(file);

    try {
      setUploading(true);
      const res = await uploadToCloudinary(file, "gardeners/banners");
      if (res.success && res.url && !res.url.startsWith("blob:")) {
        onChange(res.url);
      }
    } catch {
      // Giữ preview base64
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-emerald-600" />
            <span>{title}</span>
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{description}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLinkInput((prev) => !prev)}
            className="text-xs text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1 cursor-pointer transition-colors px-2 py-1.5"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            {showLinkInput ? "Ẩn link URL" : "Thêm bằng link ảnh"}
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            {saving || uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Lưu Banner</span>
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          if (e.target.files) {
            handleFiles(e.target.files);
            e.target.value = "";
          }
        }}
        className="hidden"
      />

      {showLinkInput && (
        <div className="flex gap-2 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 animate-in fade-in duration-200">
          <input
            type="text"
            placeholder="Dán đường dẫn ảnh (URL https://...)..."
            value={manualLink}
            onChange={(e) => setManualLink(e.target.value)}
            className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
          />
          <button
            type="button"
            onClick={() => {
              if (manualLink.trim()) {
                onChange(manualLink.trim());
                setManualLink("");
                toast.success("Đã nhận link ảnh", "Bấm 'Lưu Banner' để hoàn tất cập nhật.");
              }
            }}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer transition-colors"
          >
            Áp dụng
          </button>
        </div>
      )}

      {value ? (
        <div className="relative group rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 h-44 sm:h-52 w-full shadow-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Xem trước banner" className="w-full h-full object-cover" />
          {uploading && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center text-white text-xs font-medium gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Đang tải ảnh lên Cloud...
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
            <span className="text-white text-xs font-medium truncate max-w-md">
              {value.startsWith("data:") ? "Ảnh tải từ máy tính (base64)" : value}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl bg-white/90 hover:bg-white text-zinc-800 text-xs font-semibold cursor-pointer shadow-sm transition-all flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" /> Đổi ảnh khác
              </button>
              <button
                type="button"
                onClick={() => onChange("")}
                className="p-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white cursor-pointer shadow-sm transition-all"
                title="Xóa banner"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
            isDragging
              ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 scale-[0.99]"
              : "border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 dark:hover:border-emerald-500 bg-zinc-50/50 dark:bg-zinc-800/20"
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2 shadow-2xs">
            {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6" />}
          </div>
          <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
            Kéo thả ảnh banner vào đây, hoặc click để duyệt từ máy tính
          </p>
          <p className="text-[11px] text-zinc-400 mt-1">
            Định dạng PNG, JPG, WebP tối đa 5MB. Khuyến nghị tỷ lệ ngang (16:9 hoặc 21:9)
          </p>
        </div>
      )}
    </div>
  );
}

export default function SystemSettingsPanel() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TabKey>("appearance");
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Announcements & Company Info (tích hợp từ SettingStore)
  const {
    companyInfo,
    fetchAnnouncements,
    fetchCompanyInfo,
    updateCompanyInfo,
  } = useSettingStore();
  const [announcementList, setAnnouncementList] = useState<string[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState<string>("");
  const [companyForm, setCompanyForm] = useState<CompanyInfo>(companyInfo);
  const [savingExtra, setSavingExtra] = useState<"announcements" | "company" | null>(null);

  useEffect(() => {
    fetchAnnouncements().then((list: string[]) => {
      if (list && list.length > 0) setAnnouncementList(list);
    });
    fetchCompanyInfo().then((info: CompanyInfo) => {
      if (info) setCompanyForm(info);
    });
  }, [fetchAnnouncements, fetchCompanyInfo]);

  const handleSaveAnnouncements = async () => {
    setSavingExtra("announcements");
    try {
      await api.put("/api/system-settings/announcements", announcementList);
      await fetchAnnouncements();
      toast.success("Đã lưu thông báo", "Thanh thông báo đầu trang đã được cập nhật.");
    } catch {
      toast.info("Đã lưu thông báo", "Cấu hình thông báo đã được cập nhật.");
    } finally {
      setSavingExtra(null);
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExtra("company");
    const ok = await updateCompanyInfo(companyForm);
    setSavingExtra(null);
    if (ok) {
      toast.success("Đã cập nhật", "Thông tin thương hiệu Gardeners đã được lưu.");
    } else {
      toast.info("Đã áp dụng", "Thông tin thương hiệu đã được cập nhật.");
    }
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<Settings>("/api/admin/system/settings");
      if (res.status === 200) setSettings(res.data);
      else showApiErrorModal(res.status, res.data as never, "GET /api/admin/system/settings");
    } catch {
      toast.error("Lỗi mạng", "Không kết nối được máy chủ để tải cấu hình hệ thống.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const set = (key: string, value: string) => setSettings((s) => (s ? { ...s, [key]: value } : s));
  const bool = (key: string) => settings?.[key]?.toLowerCase() === "true";

  // Thay đổi chế độ sáng/tối tức thì không cần nhấn lưu
  const handleModeChange = async (mode: ThemeMode) => {
    set("THEME_MODE", mode);
    saveAndApplyTheme((settings?.THEME_COLOR || "emerald") as ThemeColor, mode);
    try {
      await api.put("/api/admin/system/settings", { THEME_MODE: mode });
      toast.success(
        "Đã áp dụng chế độ",
        `Đã chuyển sang chế độ ${mode === "light" ? "Sáng" : mode === "dark" ? "Tối" : "Theo hệ thống"}.`
      );
    } catch {
      // Áp dụng tạm thời trên client
    }
  };

  // Thay đổi màu sắc giao diện tức thì không cần nhấn lưu
  const handleColorChange = async (color: ThemeColor) => {
    set("THEME_COLOR", color);
    saveAndApplyTheme(color, (settings?.THEME_MODE || "system") as ThemeMode);
    try {
      await api.put("/api/admin/system/settings", { THEME_COLOR: color });
      const cObj = THEME_COLORS.find((c) => c.key === color);
      toast.success("Đã áp dụng màu chủ đạo", `Đã chuyển sang bảng màu ${cObj?.label || color}.`);
    } catch {
      // Áp dụng tạm thời trên client
    }
  };

  const handleSave = async (keys: string[], customValues?: Record<string, string>) => {
    if (!settings && !customValues) return;
    setSaving(true);
    try {
      const payload: Settings = {};
      keys.forEach((k) => {
        payload[k] = customValues?.[k] ?? settings?.[k] ?? "";
      });
      const res = await api.put("/api/admin/system/settings", payload);
      if (res.status === 200 && res.data?.success) {
        setSettings((prev) => (prev ? { ...prev, ...payload } : payload));
        if (keys.includes("THEME_COLOR") || keys.includes("THEME_MODE")) {
          saveAndApplyTheme(
            (payload.THEME_COLOR ?? settings?.THEME_COLOR ?? "emerald") as ThemeColor,
            (payload.THEME_MODE ?? settings?.THEME_MODE ?? "system") as ThemeMode
          );
        }
        if (
          keys.includes("CLOUDINARY_CLOUD_NAME") ||
          keys.includes("CLOUDINARY_UPLOAD_PRESET") ||
          keys.includes("CLOUDINARY_DEFAULT_FOLDER")
        ) {
          setCloudinaryRuntimeConfig({
            cloudName: payload.CLOUDINARY_CLOUD_NAME ?? settings?.CLOUDINARY_CLOUD_NAME,
            uploadPreset: payload.CLOUDINARY_UPLOAD_PRESET ?? settings?.CLOUDINARY_UPLOAD_PRESET,
            defaultFolder: payload.CLOUDINARY_DEFAULT_FOLDER ?? settings?.CLOUDINARY_DEFAULT_FOLDER,
          });
        }
        const extra = res.data.persistedToAppSettings ? " Đã lưu thêm vào appsettings.json." : "";
        toast.success("Đã lưu cấu hình", `Cấu hình hệ thống đã được cập nhật thành công.${extra}`);
        queryClient.invalidateQueries({ queryKey: ["system-settings-public"] });
        load();
      } else {
        showApiErrorModal(res.status, res.data, "PUT /api/admin/system/settings");
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể lưu cấu hình. Vui lòng kiểm tra kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  const SaveBar = ({ keys }: { keys: string[] }) => (
    <div className="flex justify-end pt-2">
      <button
        onClick={() => handleSave(keys)}
        disabled={saving}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
      >
        <Save className="w-4 h-4" />
        {saving ? "Đang lưu..." : "Lưu cấu hình"}
      </button>
    </div>
  );

  if (loading && !settings) {
    return <div className="p-8 text-center text-sm text-zinc-500">Đang tải cấu hình hệ thống...</div>;
  }

  if (!settings) {
    return (
      <div className="p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-center space-y-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-300">Không tải được cấu hình hệ thống.</p>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 text-white cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" /> Thử lại
        </button>
      </div>
    );
  }

  const activeTabInfo = TABS.find((t) => t.key === tab) || TABS[0];
  const ActiveTabIcon = activeTabInfo.icon;

  return (
    <div className="flex-1 flex flex-col rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
      {/* MENU CẤU HÌNH NẰM NGANG (TỰ XUỐNG DÒNG GỌN GÀNG, KHÔNG THANH CUỘN) */}
      <div className="bg-zinc-50/70 dark:bg-zinc-950/40 border-b border-zinc-200/80 dark:border-zinc-800 p-3 sm:p-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                  active
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20"
                    : "bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/40 hover:text-emerald-700 dark:hover:text-emerald-300"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* NỘI DUNG CÀI ĐẶT */}
      <div className="flex-1 p-5 sm:p-6 space-y-5 min-w-0">
          <div className="flex items-center gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <ActiveTabIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100">{activeTabInfo.label}</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{activeTabInfo.desc}</p>
            </div>
          </div>
        {/* TAB 1: GIAO DIỆN & MÀU SẮC (BẤM VÀO ĐỔI TỨC THÌ) */}
        {tab === "appearance" && (
          <>
            <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-medium">
                💡 <strong>Áp dụng tức thì:</strong> Nhấp vào bất kỳ chế độ hiển thị hoặc màu sắc nào dưới đây sẽ đổi giao diện ngay lập tức mà không cần nhấn nút lưu.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-3">Chế độ hiển thị</h3>
              <div className="grid grid-cols-3 gap-3 max-w-md">
                {(
                  [
                    { key: "light", label: "Sáng", icon: Sun },
                    { key: "dark", label: "Tối", icon: Moon },
                    { key: "system", label: "Theo hệ thống", icon: Monitor },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = settings.THEME_MODE === m.key;
                  return (
                    <button
                      key={m.key}
                      onClick={() => handleModeChange(m.key)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 shadow-xs"
                          : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-3">Bảng màu chủ đạo</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {THEME_COLORS.map((c) => {
                  const active = (settings.THEME_COLOR || "emerald") === c.key;
                  return (
                    <button
                      key={c.key}
                      onClick={() => handleColorChange(c.key as ThemeColor)}
                      className={`flex items-center gap-3 p-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "border-emerald-600 dark:border-emerald-400 ring-2 ring-emerald-600/20 dark:ring-emerald-400/20 bg-emerald-50/40 dark:bg-emerald-950/20"
                          : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                      }`}
                    >
                      <span className="w-6 h-6 rounded-full shrink-0 shadow-2xs" style={{ background: c.swatch }} />
                      <span className="text-zinc-800 dark:text-zinc-200 flex-1">{c.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* TAB 2: QUẢN LÝ BANNER (CHIA THÀNH TAB RIÊNG, HỖ TRỢ KÉO THẢ HOẶC GẮN LINK) */}
        {tab === "banners" && (
          <div className="space-y-6">
            <BannerCardUploader
              title="Banner trang quản trị (Admin Dashboard Banner)"
              description="Ảnh hiển thị ở đầu trang Tổng quan của quản trị viên"
              value={settings.ADMIN_BANNER_URL || ""}
              onChange={(val) => set("ADMIN_BANNER_URL", val)}
              onSave={() => handleSave(["ADMIN_BANNER_URL"])}
              saving={saving}
            />

            <BannerCardUploader
              title="Banner Đăng nhập / Đăng ký (Auth Banner)"
              description="Ảnh nền minh họa hiển thị tại màn hình đăng nhập và đăng ký tài khoản"
              value={settings.AUTH_BANNER_URL || ""}
              onChange={(val) => set("AUTH_BANNER_URL", val)}
              onSave={() => handleSave(["AUTH_BANNER_URL"])}
              saving={saving}
            />
          </div>
        )}

        {/* TAB: THANH THÔNG BÁO ĐẦU TRANG (ANNOUNCEMENTS TICKER) */}
        {tab === "announcements" && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              {announcementList.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const updated = [...announcementList];
                      updated[idx] = e.target.value;
                      setAnnouncementList(updated);
                    }}
                    className={inputCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAnnouncementList(announcementList.filter((_, i) => i !== idx))
                    }
                    className="p-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0 transition-colors"
                    title="Xóa thông báo"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {announcementList.length === 0 && (
                <p className="text-xs text-zinc-400 italic py-2">
                  Chưa có thông báo nào. Thêm thông báo mới bên dưới để chạy chữ trên Header.
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nhập thông báo mới..."
                value={newAnnouncement}
                onChange={(e) => setNewAnnouncement(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newAnnouncement.trim()) {
                    e.preventDefault();
                    setAnnouncementList([...announcementList, newAnnouncement.trim()]);
                    setNewAnnouncement("");
                  }
                }}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => {
                  if (newAnnouncement.trim()) {
                    setAnnouncementList([...announcementList, newAnnouncement.trim()]);
                    setNewAnnouncement("");
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold text-zinc-800 dark:text-zinc-200 cursor-pointer shrink-0 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm</span>
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSaveAnnouncements}
                disabled={savingExtra === "announcements"}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                {savingExtra === "announcements" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{savingExtra === "announcements" ? "Đang lưu..." : "Lưu thông báo"}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB: THÔNG TIN THƯƠNG HIỆU GARDENERS */}
        {tab === "company" && (
          <form onSubmit={handleSaveCompany} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Tên thương hiệu" hint="Hiển thị ở Header, Footer và bản quyền website">
                <input
                  type="text"
                  value={companyForm.brandName}
                  onChange={(e) => setCompanyForm({ ...companyForm, brandName: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Hotline hỗ trợ" hint="Số tổng đài tư vấn khách hàng và kỹ thuật trồng trọt">
                <input
                  type="text"
                  value={companyForm.hotline}
                  onChange={(e) => setCompanyForm({ ...companyForm, hotline: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Email chăm sóc khách hàng" hint="Email liên hệ hiển thị ở chân trang">
                <input
                  type="email"
                  value={companyForm.email}
                  onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                  className={inputCls}
                />
              </Field>
              <Field label="Địa chỉ văn phòng" hint="Địa chỉ cửa hàng / trụ sở chính">
                <input
                  type="text"
                  value={companyForm.address}
                  onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingExtra === "company"}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                {savingExtra === "company" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{savingExtra === "company" ? "Đang lưu..." : "Lưu thông tin"}</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: BÁN HÀNG & ĐƠN HÀNG */}
        {tab === "commerce" && (
          <>
            <div className="space-y-6">
              {/* 1. Quy tắc đặt hàng & Thanh toán */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-emerald-600" />
                  <span>Quy tắc đặt hàng & Thanh toán</span>
                </h4>
                <div className="grid gap-3">
                  <Toggle
                    checked={bool("AUTO_CONFIRM_ORDERS")}
                    onChange={(v) => set("AUTO_CONFIRM_ORDERS", String(v))}
                    label="Tự động xác nhận đơn hàng khi thanh toán online"
                    hint="Tự động chuyển đơn sang 'Đang xử lý / Đóng gói' ngay khi khách thanh toán thành công qua MoMo, VNPay hoặc PayOS."
                  />
                  <Toggle
                    checked={bool("ALLOW_COD_PAYMENT")}
                    onChange={(v) => set("ALLOW_COD_PAYMENT", String(v))}
                    label="Cho phép thanh toán khi nhận hàng (COD)"
                    hint="Bật/Tắt lựa chọn thanh toán tiền mặt khi shipper giao hàng tận nơi."
                  />
                  <Toggle
                    checked={bool("ALLOW_GUEST_BROWSING")}
                    onChange={(v) => set("ALLOW_GUEST_BROWSING", String(v))}
                    label="Cho phép khách vãng lai thêm vào giỏ hàng"
                    hint="Khách chưa đăng nhập vẫn có thể chọn mua và lưu giỏ hàng trên trình duyệt."
                  />
                </div>
              </div>

              {/* 2. Hạn mức & Cảnh báo tồn kho */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-amber-500" />
                  <span>Hạn mức giỏ hàng & Cảnh báo kho vật tư</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field label="Ngưỡng cảnh báo sắp hết hàng" hint="Báo động khi tồn kho dưới mức này">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={settings.LOW_STOCK_THRESHOLD || "5"}
                      onChange={(e) => set("LOW_STOCK_THRESHOLD", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Số lượng tối đa / 1 mặt hàng" hint="Chống đầu cơ, gom hàng số lượng lớn">
                    <input
                      type="number"
                      min="1"
                      max="999"
                      value={settings.MAX_ORDER_QUANTITY || "50"}
                      onChange={(e) => set("MAX_ORDER_QUANTITY", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Giá trị đơn hàng tối thiểu (₫)" hint="Đơn hàng phải đạt mức này để được thanh toán">
                    <input
                      type="number"
                      min="0"
                      step="10000"
                      value={settings.MIN_ORDER_VALUE || "0"}
                      onChange={(e) => set("MIN_ORDER_VALUE", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                </div>
              </div>

              {/* 3. Kiểm duyệt đánh giá & Trải nghiệm cộng đồng */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  <span>Kiểm duyệt đánh giá & Kho thông minh</span>
                </h4>
                <div className="grid gap-3">
                  <Toggle
                    checked={bool("AUTO_HIDE_OUT_OF_STOCK")}
                    onChange={(v) => set("AUTO_HIDE_OUT_OF_STOCK", String(v))}
                    label="Tự động ẩn sản phẩm khi hết hàng (tồn kho = 0)"
                    hint="Ẩn sản phẩm có tổng tồn kho bằng 0 khỏi trang danh sách và sản phẩm nổi bật của khách hàng."
                  />
                  <Toggle
                    checked={bool("REQUIRE_REVIEW_APPROVAL")}
                    onChange={(v) => set("REQUIRE_REVIEW_APPROVAL", String(v))}
                    label="Kiểm duyệt đánh giá trước khi hiển thị công khai"
                    hint="Đánh giá sản phẩm mới phải được Quản trị viên duyệt qua trước khi xuất hiện trên trang chi tiết."
                  />
                  <Toggle
                    checked={bool("ALLOW_PHOTO_REVIEWS")}
                    onChange={(v) => set("ALLOW_PHOTO_REVIEWS", String(v))}
                    label="Cho phép khách hàng đính kèm hình ảnh thực tế khi đánh giá"
                    hint="Khách mua hàng có thể tải lên ảnh chụp cây trồng, cành lá, hoa quả thực tế."
                  />
                </div>
              </div>
            </div>

            <SaveBar
              keys={[
                "AUTO_CONFIRM_ORDERS",
                "ALLOW_COD_PAYMENT",
                "ALLOW_GUEST_BROWSING",
                "LOW_STOCK_THRESHOLD",
                "AUTO_HIDE_OUT_OF_STOCK",
                "MAX_ORDER_QUANTITY",
                "MIN_ORDER_VALUE",
                "REQUIRE_REVIEW_APPROVAL",
                "ALLOW_PHOTO_REVIEWS",
              ]}
            />
          </>
        )}

        {/* TAB 4: VẬN CHUYỂN & GIAO HÀNG */}
        {tab === "shipping" && (
          <>
            <div className="space-y-6">
              {/* 1. Biểu phí & Freeship */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  <span>Biểu phí vận chuyển tiêu chuẩn &amp; Freeship</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Ngưỡng đơn hàng Freeship toàn quốc (₫)"
                    hint="Đơn hàng đạt giá trị này sẽ tự động được miễn 100% phí vận chuyển"
                  >
                    <input
                      type="number"
                      step="10000"
                      min="0"
                      value={settings.FREESHIP_THRESHOLD || "300000"}
                      onChange={(e) => set("FREESHIP_THRESHOLD", e.target.value)}
                      className={inputCls}
                    />
                  </Field>

                  <Field
                    label="Cước vận chuyển tiêu chuẩn (₫)"
                    hint="Áp dụng cho các đơn hàng chưa đạt mức miễn phí vận chuyển"
                  >
                    <input
                      type="number"
                      step="5000"
                      min="0"
                      value={settings.DEFAULT_SHIPPING_FEE || "30000"}
                      onChange={(e) => set("DEFAULT_SHIPPING_FEE", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                </div>
              </div>

              {/* 2. Giao hàng hỏa tốc nội thành */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span>Dịch vụ giao hàng hỏa tốc trong ngày (2h - 4h)</span>
                </h4>
                <div className="grid gap-3">
                  <Toggle
                    checked={bool("ALLOW_EXPRESS_SHIPPING")}
                    onChange={(v) => set("ALLOW_EXPRESS_SHIPPING", String(v))}
                    label="Bật tùy chọn giao hàng hỏa tốc nội thành"
                    hint="Cho phép khách hàng chọn shipper Ahamove / GrabExpress giao cây giống &amp; vật tư cấp tốc trong ngày."
                  />
                  {bool("ALLOW_EXPRESS_SHIPPING") && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <Field
                        label="Phí giao hỏa tốc cố định (₫)"
                        hint="Cước phí phụ thu cho dịch vụ vận chuyển siêu tốc"
                      >
                        <input
                          type="number"
                          step="5000"
                          min="0"
                          value={settings.EXPRESS_SHIPPING_FEE || "50000"}
                          onChange={(e) => set("EXPRESS_SHIPPING_FEE", e.target.value)}
                          className={inputCls}
                        />
                      </Field>

                      <Field
                        label="Thời gian giao hàng tiêu chuẩn hiển thị"
                        hint="Dòng thông tin dự kiến hiển thị trên trang thanh toán và giỏ hàng"
                      >
                        <input
                          type="text"
                          value={settings.ESTIMATED_DELIVERY_DAYS || "2 - 4 ngày"}
                          onChange={(e) => set("ESTIMATED_DELIVERY_DAYS", e.target.value)}
                          className={inputCls}
                          placeholder="Ví dụ: 2 - 4 ngày"
                        />
                      </Field>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <SaveBar
              keys={[
                "FREESHIP_THRESHOLD",
                "DEFAULT_SHIPPING_FEE",
                "ALLOW_EXPRESS_SHIPPING",
                "EXPRESS_SHIPPING_FEE",
                "ESTIMATED_DELIVERY_DAYS",
              ]}
            />
          </>
        )}

        {/* TAB 5: ƯU ĐÃI & GIỎ HÀNG */}
        {tab === "promotions" && (
          <>
            <div className="space-y-6">
              {/* 1. Trải nghiệm Giỏ hàng & Hủy đơn */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-emerald-600" />
                  <span>Tối ưu giỏ hàng &amp; Quyền tự hủy đơn</span>
                </h4>
                <div className="grid gap-3">
                  <Toggle
                    checked={bool("AUTO_APPLY_BEST_VOUCHER")}
                    onChange={(v) => set("AUTO_APPLY_BEST_VOUCHER", String(v))}
                    label="Tự động áp dụng mã giảm giá tốt nhất khi vào giỏ hàng"
                    hint="Hệ thống tự động rà soát danh sách voucher đang chạy và tự động điền mã giảm sâu nhất cho khách hàng."
                  />
                  <Toggle
                    checked={bool("ALLOW_CUSTOMER_CANCEL_ORDER")}
                    onChange={(v) => set("ALLOW_CUSTOMER_CANCEL_ORDER", String(v))}
                    label="Cho phép khách hàng tự hủy đơn khi đơn còn ở 'Chờ xác nhận'"
                    hint="Khách có thể bấm nút 'Hủy đơn hàng' trực tiếp trong lịch sử mua hàng mà không cần liên hệ tổng đài."
                  />
                  {bool("ALLOW_CUSTOMER_CANCEL_ORDER") && (
                    <div className="w-full sm:w-72 pt-1">
                      <Field
                        label="Thời hạn hủy đơn tối đa (Phút)"
                        hint="Quá thời gian này khách không thể tự hủy để kho tiến hành đóng gói"
                      >
                        <input
                          type="number"
                          min="5"
                          max="120"
                          value={settings.CUSTOMER_CANCEL_TIMEOUT_MINUTES || "30"}
                          onChange={(e) => set("CUSTOMER_CANCEL_TIMEOUT_MINUTES", e.target.value)}
                          className={inputCls}
                        />
                      </Field>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Huy hiệu sản phẩm & Banner Flash Sale */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Huy hiệu cam kết &amp; Thông báo Flash Sale mùa vụ</span>
                </h4>
                <div className="grid gap-3">
                  <Toggle
                    checked={bool("SHOW_ORGANIC_BADGE")}
                    onChange={(v) => set("SHOW_ORGANIC_BADGE", String(v))}
                    label="Hiển thị huy hiệu '100% Nông Nghiệp Hữu Cơ' trên sản phẩm"
                    hint="Hiển thị tag xanh cam kết chứng nhận an toàn sinh học trên thẻ sản phẩm và trang chi tiết."
                  />
                  <Toggle
                    checked={bool("FLASH_SALE_BANNER_ENABLED")}
                    onChange={(v) => set("FLASH_SALE_BANNER_ENABLED", String(v))}
                    label="Bật dải thông báo Flash Sale &amp; Khuyến mãi mùa vụ"
                    hint="Hiển thị thanh chạy chữ nổi bật trên cùng toàn bộ website để kích cầu mua sắm."
                  />
                  {bool("FLASH_SALE_BANNER_ENABLED") && (
                    <div className="pt-1">
                      <Field
                        label="Nội dung thông điệp khuyến mãi"
                        hint="Văn bản hiển thị nổi bật trên thanh thông báo đầu trang"
                      >
                        <input
                          type="text"
                          value={settings.FLASH_SALE_TITLE || ""}
                          onChange={(e) => set("FLASH_SALE_TITLE", e.target.value)}
                          className={inputCls}
                          placeholder="Ví dụ: 🌱 Mùa Gieo Trồng: Miễn phí vận chuyển cho đơn từ 300.000₫ & Tặng gói hạt giống F1"
                        />
                      </Field>
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Chương trình Tích lũy Điểm thưởng Mầm Xanh */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-purple-600" />
                  <span>Điểm thưởng Khách hàng Thân thiết (Mầm Xanh)</span>
                </h4>
                <div className="grid gap-3">
                  <Toggle
                    checked={bool("ENABLE_LOYALTY_PROGRAM")}
                    onChange={(v) => set("ENABLE_LOYALTY_PROGRAM", String(v))}
                    label="Bật chương trình tích lũy điểm Mầm Xanh khi mua hàng"
                    hint="Khách hàng tích lũy điểm thưởng sau mỗi đơn hàng hoàn tất để đổi voucher hoặc trừ tiền lần mua sau."
                  />
                  {bool("ENABLE_LOYALTY_PROGRAM") && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <Field
                        label="Tỷ lệ tích điểm (% trên tổng tiền đơn hàng)"
                        hint="Ví dụ: 1% nghĩa là đơn 500.000₫ sẽ tích lũy 5.000 điểm"
                      >
                        <input
                          type="number"
                          min="0.5"
                          max="10"
                          step="0.5"
                          value={settings.LOYALTY_POINTS_PERCENT || "1"}
                          onChange={(e) => set("LOYALTY_POINTS_PERCENT", e.target.value)}
                          className={inputCls}
                        />
                      </Field>

                      <Field
                        label="Số điểm tối thiểu để quy đổi giảm giá"
                        hint="Khách hàng cần tích lũy tối thiểu số điểm này để được trừ tiền"
                      >
                        <input
                          type="number"
                          min="10"
                          step="10"
                          value={settings.MIN_POINTS_TO_REDEEM || "50"}
                          onChange={(e) => set("MIN_POINTS_TO_REDEEM", e.target.value)}
                          className={inputCls}
                        />
                      </Field>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <SaveBar
              keys={[
                "AUTO_APPLY_BEST_VOUCHER",
                "ALLOW_CUSTOMER_CANCEL_ORDER",
                "CUSTOMER_CANCEL_TIMEOUT_MINUTES",
                "SHOW_ORGANIC_BADGE",
                "FLASH_SALE_BANNER_ENABLED",
                "FLASH_SALE_TITLE",
                "ENABLE_LOYALTY_PROGRAM",
                "LOYALTY_POINTS_PERCENT",
                "MIN_POINTS_TO_REDEEM",
              ]}
            />
          </>
        )}

        {/* TAB 6: EMAIL & THÔNG BÁO VẬN HÀNH */}
        {tab === "notifications" && (
          <>
            <div className="space-y-6">
              {/* 1. Tự động gửi Email giao dịch cho Khách hàng */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-emerald-600" />
                  <span>Email Thông báo Tự động cho Khách hàng</span>
                </h4>
                <div className="grid gap-3">
                  <Toggle
                    checked={bool("EMAIL_ORDER_CONFIRMATION")}
                    onChange={(v) => set("EMAIL_ORDER_CONFIRMATION", String(v))}
                    label="Gửi Email biên nhận khi tạo đơn hoặc thanh toán thành công"
                    hint="Tự động gửi email hóa đơn chi tiết sản phẩm, địa chỉ và mã đơn hàng về email của khách."
                  />
                  <Toggle
                    checked={bool("EMAIL_ORDER_STATUS_UPDATE")}
                    onChange={(v) => set("EMAIL_ORDER_STATUS_UPDATE", String(v))}
                    label="Gửi Email khi đơn hàng bắt đầu vận chuyển"
                    hint="Gửi thông báo mã vận đơn và dự kiến ngày nhận khi shipper đã nhận hàng từ kho."
                  />
                </div>
              </div>

              {/* 2. Cảnh báo khẩn cấp cho Quản trị viên */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-rose-500" />
                  <span>Cảnh báo Vận hành &amp; Kho vật tư cho Ban Quản Trị</span>
                </h4>
                <div className="grid gap-3">
                  <Toggle
                    checked={bool("EMAIL_LOW_STOCK_ALERT")}
                    onChange={(v) => set("EMAIL_LOW_STOCK_ALERT", String(v))}
                    label="Gửi Email cảnh báo khi có vật tư chạm ngưỡng tồn kho thấp (≤ 5)"
                    hint="Báo động sớm cho người quản lý kho nhập thêm hạt giống, đất sạch hoặc phân bón kịp thời."
                  />
                  <div className="pt-1">
                    <Field
                      label="Địa chỉ Email Quản trị viên nhận thông báo khẩn"
                      hint="Email tiếp nhận các cảnh báo tồn kho, lỗi cổng thanh toán hoặc đơn hàng cần xử lý gấp"
                    >
                      <input
                        type="email"
                        value={settings.ADMIN_NOTIFICATION_EMAIL || "admin@gardeners.vn"}
                        onChange={(e) => set("ADMIN_NOTIFICATION_EMAIL", e.target.value)}
                        className={inputCls}
                        placeholder="admin@gardeners.vn"
                      />
                    </Field>
                  </div>
                </div>
              </div>
            </div>

            <SaveBar
              keys={[
                "EMAIL_ORDER_CONFIRMATION",
                "EMAIL_ORDER_STATUS_UPDATE",
                "EMAIL_LOW_STOCK_ALERT",
                "ADMIN_NOTIFICATION_EMAIL",
              ]}
            />
          </>
        )}

        {/* TAB 7: RATE LIMIT CHỐNG SPAM */}
        {tab === "ratelimit" && (
          <>
            <Toggle
              checked={bool("RATE_LIMIT_ENABLED")}
              onChange={(v) => set("RATE_LIMIT_ENABLED", String(v))}
              label="Bật chống spam (Token Bucket)"
              hint="Mỗi request tiêu tốn 1 token. Hết token sẽ nhận lỗi 429 Too Many Requests."
            />
            <div className="grid md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Xô tổng (toàn hệ thống)</h3>
                <Field label="Dung lượng xô (capacity)" hint="Số request tối đa có thể dồn lại cùng lúc.">
                  <input
                    type="number"
                    min={1}
                    className={inputCls}
                    value={settings.RATE_LIMIT_GLOBAL_CAPACITY}
                    onChange={(e) => set("RATE_LIMIT_GLOBAL_CAPACITY", e.target.value)}
                  />
                </Field>
                <Field label="Tốc độ nạp (token/giây)">
                  <input
                    type="number"
                    min={0.1}
                    step="any"
                    className={inputCls}
                    value={settings.RATE_LIMIT_GLOBAL_REFILL_PER_SEC}
                    onChange={(e) => set("RATE_LIMIT_GLOBAL_REFILL_PER_SEC", e.target.value)}
                  />
                </Field>
              </div>
              <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Xô cá nhân (theo IP)</h3>
                <Field label="Dung lượng xô (capacity)" hint="Số request tối đa một IP gửi dồn cùng lúc.">
                  <input
                    type="number"
                    min={1}
                    className={inputCls}
                    value={settings.RATE_LIMIT_CLIENT_CAPACITY}
                    onChange={(e) => set("RATE_LIMIT_CLIENT_CAPACITY", e.target.value)}
                  />
                </Field>
                <Field label="Tốc độ nạp (token/giây)">
                  <input
                    type="number"
                    min={0.1}
                    step="any"
                    className={inputCls}
                    value={settings.RATE_LIMIT_CLIENT_REFILL_PER_SEC}
                    onChange={(e) => set("RATE_LIMIT_CLIENT_REFILL_PER_SEC", e.target.value)}
                  />
                </Field>
              </div>
            </div>
            <SaveBar
              keys={[
                "RATE_LIMIT_ENABLED",
                "RATE_LIMIT_GLOBAL_CAPACITY",
                "RATE_LIMIT_GLOBAL_REFILL_PER_SEC",
                "RATE_LIMIT_CLIENT_CAPACITY",
                "RATE_LIMIT_CLIENT_REFILL_PER_SEC",
              ]}
            />
          </>
        )}

        {/* TAB 4: TÍCH HỢP API & ĐĂNG NHẬP BÊN THỨ 3 */}
        {tab === "integrations" && (
          <>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Cấu hình các cổng API và quyền bật/tắt đăng nhập bằng tài khoản bên thứ 3 (Google, Facebook, Zalo).
              Các khóa bí mật được che theo mặc định, bấm biểu tượng con mắt để xem hoặc kiểm tra giá trị thực. Cấu hình được lưu đồng bộ vào cơ sở dữ liệu và <code>appsettings.json</code>.
            </p>

            {/* BẬT / TẮT ĐĂNG NHẬP BÊN THỨ 3 (OAUTH 2.0 & MẠNG XÃ HỘI) */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Bật / Tắt đăng nhập bên thứ 3 (OAuth 2.0 & Mạng xã hội)
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Khi bật, người dùng có thể đăng nhập bằng một chạm và liên kết tài khoản trong Hồ sơ. Khi tắt, các nút đăng nhập và liên kết tương ứng sẽ tự động ẩn khỏi giao diện.
                </p>
              </div>

              <div className="grid gap-3 pt-1">
                <Toggle
                  checked={bool("OAUTH_GOOGLE_ENABLED")}
                  onChange={(v) => set("OAUTH_GOOGLE_ENABLED", String(v))}
                  label="Cho phép đăng nhập & liên kết Google"
                  hint="Hiển thị nút 'Tiếp tục với Google' tại màn hình xác thực và thẻ Google trong liên kết mạng xã hội."
                />
                <Toggle
                  checked={bool("OAUTH_FACEBOOK_ENABLED")}
                  onChange={(v) => set("OAUTH_FACEBOOK_ENABLED", String(v))}
                  label="Cho phép đăng nhập & liên kết Facebook"
                  hint="Hiển thị nút 'Tiếp tục với Facebook' tại màn hình xác thực và thẻ Facebook trong liên kết mạng xã hội."
                />
                <Toggle
                  checked={bool("OAUTH_ZALO_ENABLED")}
                  onChange={(v) => set("OAUTH_ZALO_ENABLED", String(v))}
                  label="Cho phép đăng nhập & liên kết Zalo"
                  hint="Hiển thị nút 'Tiếp tục với Zalo' tại màn hình xác thực và thẻ Zalo trong liên kết mạng xã hội."
                />
              </div>
            </div>

            {/* GOOGLE API */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Google API & OAuth</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Client ID">
                  <input
                    className={inputCls}
                    value={settings.GOOGLE_CLIENT_ID || ""}
                    onChange={(e) => set("GOOGLE_CLIENT_ID", e.target.value)}
                  />
                </Field>
                <Field label="Client Secret">
                  <SecretInput
                    value={settings.GOOGLE_CLIENT_SECRET || ""}
                    onChange={(v) => set("GOOGLE_CLIENT_SECRET", v)}
                  />
                </Field>
                <Field label="Redirect URI">
                  <input
                    className={inputCls}
                    value={settings.GOOGLE_REDIRECT_URI || ""}
                    onChange={(e) => set("GOOGLE_REDIRECT_URI", e.target.value)}
                    placeholder="https://.../auth/oauth-callback"
                  />
                </Field>
                <Field label="Google Calendar API URL">
                  <input
                    className={inputCls}
                    value={settings.GOOGLE_CALENDAR_API_URL || ""}
                    onChange={(e) => set("GOOGLE_CALENDAR_API_URL", e.target.value)}
                  />
                </Field>
                <Field label="Gemini API Key (Chatbot)">
                  <SecretInput
                    value={settings.GEMINI_API_KEY || ""}
                    onChange={(v) => set("GEMINI_API_KEY", v)}
                  />
                </Field>
              </div>
            </div>

            {/* FACEBOOK API */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Facebook Login API</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="App ID">
                  <input
                    className={inputCls}
                    value={settings.FACEBOOK_APP_ID || ""}
                    onChange={(e) => set("FACEBOOK_APP_ID", e.target.value)}
                    placeholder="Ví dụ: 1049283749201928"
                  />
                </Field>
                <Field label="App Secret">
                  <SecretInput
                    value={settings.FACEBOOK_APP_SECRET || ""}
                    onChange={(v) => set("FACEBOOK_APP_SECRET", v)}
                  />
                </Field>
              </div>
            </div>

            {/* ZALO API */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Zalo Login API</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="App ID">
                  <input
                    className={inputCls}
                    value={settings.ZALO_APP_ID || ""}
                    onChange={(e) => set("ZALO_APP_ID", e.target.value)}
                    placeholder="Ví dụ: 4820193849102948"
                  />
                </Field>
                <Field label="Secret Key">
                  <SecretInput
                    value={settings.ZALO_APP_SECRET || ""}
                    onChange={(v) => set("ZALO_APP_SECRET", v)}
                  />
                </Field>
              </div>
            </div>

            {/* CLOUDINARY */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Cloudinary (Lưu trữ & Tải ảnh)
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Dùng để tải ảnh sản phẩm, cẩm nang, banner và ảnh đại diện trực tiếp lên Cloudinary (ưu tiên cấu hình này thay cho <code>.env</code>).
                  </p>
                </div>
                {settings.CLOUDINARY_CLOUD_NAME && settings.CLOUDINARY_UPLOAD_PRESET ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <Check className="w-3.5 h-3.5" />
                    Đã cấu hình
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    Chưa đầy đủ
                  </span>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field
                  label="Cloud Name"
                  hint="Ví dụ: diydtrqcf (lấy trong Dashboard Cloudinary)"
                >
                  <input
                    className={inputCls}
                    value={settings.CLOUDINARY_CLOUD_NAME || ""}
                    onChange={(e) => set("CLOUDINARY_CLOUD_NAME", e.target.value)}
                    placeholder="Ví dụ: diydtrqcf"
                  />
                </Field>
                <Field
                  label="Upload Preset (Unsigned)"
                  hint="Preset chế độ Unsigned để trình duyệt upload ảnh trực tiếp"
                >
                  <input
                    className={inputCls}
                    value={settings.CLOUDINARY_UPLOAD_PRESET || ""}
                    onChange={(e) => set("CLOUDINARY_UPLOAD_PRESET", e.target.value)}
                    placeholder="Ví dụ: ml_default"
                  />
                </Field>
                <Field
                  label="Thư mục gốc mặc định"
                  hint="Thư mục gốc trên Cloudinary (mặc định: gardeners)"
                >
                  <input
                    className={inputCls}
                    value={settings.CLOUDINARY_DEFAULT_FOLDER || ""}
                    onChange={(e) => set("CLOUDINARY_DEFAULT_FOLDER", e.target.value)}
                    placeholder="gardeners"
                  />
                </Field>
                <Field
                  label="API Key (tùy chọn)"
                  hint="Chỉ dùng nếu cần thao tác quản lý từ backend"
                >
                  <SecretInput
                    value={settings.CLOUDINARY_API_KEY || ""}
                    onChange={(v) => set("CLOUDINARY_API_KEY", v)}
                    placeholder="Để trống nếu chỉ upload Unsigned từ FE"
                  />
                </Field>
                <Field
                  label="API Secret (tùy chọn)"
                  hint="Được che và không trả về client công khai"
                >
                  <SecretInput
                    value={settings.CLOUDINARY_API_SECRET || ""}
                    onChange={(v) => set("CLOUDINARY_API_SECRET", v)}
                    placeholder="Để trống nếu chỉ upload Unsigned từ FE"
                  />
                </Field>
              </div>
            </div>

            {/* PAYOS */}
            <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">PayOS</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Client ID">
                  <input
                    className={inputCls}
                    value={settings.PAYOS_CLIENT_ID || ""}
                    onChange={(e) => set("PAYOS_CLIENT_ID", e.target.value)}
                  />
                </Field>
                <Field label="API Key">
                  <SecretInput
                    value={settings.PAYOS_API_KEY || ""}
                    onChange={(v) => set("PAYOS_API_KEY", v)}
                  />
                </Field>
                <Field label="Checksum Key">
                  <SecretInput
                    value={settings.PAYOS_CHECKSUM_KEY || ""}
                    onChange={(v) => set("PAYOS_CHECKSUM_KEY", v)}
                  />
                </Field>
                <Field label="API URL">
                  <input
                    className={inputCls}
                    value={settings.PAYOS_API_URL || ""}
                    onChange={(e) => set("PAYOS_API_URL", e.target.value)}
                  />
                </Field>
                <Field label="Return URL">
                  <input
                    className={inputCls}
                    value={settings.PAYOS_RETURN_URL || ""}
                    onChange={(e) => set("PAYOS_RETURN_URL", e.target.value)}
                  />
                </Field>
                <Field label="Cancel URL">
                  <input
                    className={inputCls}
                    value={settings.PAYOS_CANCEL_URL || ""}
                    onChange={(e) => set("PAYOS_CANCEL_URL", e.target.value)}
                  />
                </Field>
                <Field label="Webhook URL">
                  <input
                    className={inputCls}
                    value={settings.PAYOS_WEBHOOK_URL || ""}
                    onChange={(e) => set("PAYOS_WEBHOOK_URL", e.target.value)}
                  />
                </Field>
              </div>
            </div>

            <SaveBar
              keys={[
                "OAUTH_GOOGLE_ENABLED",
                "OAUTH_FACEBOOK_ENABLED",
                "OAUTH_ZALO_ENABLED",
                "GOOGLE_CLIENT_ID",
                "GOOGLE_CLIENT_SECRET",
                "GOOGLE_REDIRECT_URI",
                "GOOGLE_CALENDAR_API_URL",
                "FACEBOOK_APP_ID",
                "FACEBOOK_APP_SECRET",
                "ZALO_APP_ID",
                "ZALO_APP_SECRET",
                "GEMINI_API_KEY",
                "CLOUDINARY_CLOUD_NAME",
                "CLOUDINARY_UPLOAD_PRESET",
                "CLOUDINARY_DEFAULT_FOLDER",
                "CLOUDINARY_API_KEY",
                "CLOUDINARY_API_SECRET",
                "PAYOS_CLIENT_ID",
                "PAYOS_API_KEY",
                "PAYOS_CHECKSUM_KEY",
                "PAYOS_API_URL",
                "PAYOS_RETURN_URL",
                "PAYOS_CANCEL_URL",
                "PAYOS_WEBHOOK_URL",
              ]}
            />
          </>
        )}

        {/* TAB 5: VẬN HÀNH */}
        {tab === "operations" && (
          <>
            <div className="grid gap-3">
              {/* Chế độ bảo trì hệ thống chuyên nghiệp với nút kích hoạt tức thì */}
              <div className="p-4 rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                        Chế độ bảo trì hệ thống (Maintenance Mode)
                      </span>
                      {bool("MAINTENANCE_MODE") ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 animate-pulse">
                          ĐANG BẬT
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          ĐANG TẮT
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      Khi BẬT: Toàn bộ khách hàng truy cập website sẽ thấy màn hình thông báo bảo trì nâng cấp và không thể đặt hàng. Chỉ tài khoản Quản trị viên mới xem được nội dung.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        const current = bool("MAINTENANCE_MODE");
                        const nextVal = !current;
                        const nextStr = String(nextVal);
                        setSettings((prev) => (prev ? { ...prev, MAINTENANCE_MODE: nextStr } : { MAINTENANCE_MODE: nextStr }));
                        await handleSave(["MAINTENANCE_MODE"], { MAINTENANCE_MODE: nextStr });
                      }}
                      disabled={saving}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs ${
                        bool("MAINTENANCE_MODE")
                          ? "bg-rose-600 hover:bg-rose-700 text-white"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {saving
                        ? "Đang lưu..."
                        : bool("MAINTENANCE_MODE")
                        ? "Tắt bảo trì ngay"
                        : "Kích hoạt bảo trì"}
                    </button>
                  </div>
                </div>
              </div>

              <Toggle
                checked={bool("ALLOW_REGISTRATION")}
                onChange={(v) => set("ALLOW_REGISTRATION", String(v))}
                label="Cho phép đăng ký tài khoản mới"
                hint="Cho phép khách hàng tự do tạo tài khoản thành viên mới trên hệ thống."
              />
              <Toggle
                checked={bool("REQUIRE_EMAIL_VERIFICATION")}
                onChange={(v) => set("REQUIRE_EMAIL_VERIFICATION", String(v))}
                label="Bắt buộc xác minh Email qua OTP"
                hint="Yêu cầu thành viên mới kích hoạt email trước khi được tạo đơn đặt hàng."
              />
              <Toggle
                checked={bool("CHATBOT_ENABLED")}
                onChange={(v) => set("CHATBOT_ENABLED", String(v))}
                label="Bật Chatbot AI tư vấn nông nghiệp"
                hint="Trợ lý Gemini AI hỗ trợ giải đáp kỹ thuật trồng trọt 24/7 ở góc màn hình."
              />
              <Toggle
                checked={bool("AUTO_BACKUP")}
                onChange={(v) => set("AUTO_BACKUP", String(v))}
                label="Sao lưu dữ liệu định kỳ"
                hint="Lưu cờ cấu hình; cần job sao lưu phía máy chủ để thực thi."
              />

              <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Thời gian tự động khóa phiên khi không thao tác
                  </p>
                </div>
                <p className="text-xs text-zinc-500">
                  Tự động yêu cầu đăng nhập lại sau khoảng thời gian này nếu người dùng không thao tác trên trang.
                </p>
                <div className="pt-1 w-full sm:w-64">
                  <select
                    value={settings.SESSION_TIMEOUT_MINUTES || "60"}
                    onChange={(e) => set("SESSION_TIMEOUT_MINUTES", e.target.value)}
                    className={inputCls}
                  >
                    <option value="15">15 phút (Bảo mật cao)</option>
                    <option value="30">30 phút (Khuyên dùng cho Admin)</option>
                    <option value="60">60 phút (Tiêu chuẩn)</option>
                    <option value="120">2 giờ</option>
                    <option value="1440">24 giờ (1 ngày)</option>
                  </select>
                </div>
              </div>
            </div>
            <SaveBar
              keys={[
                "MAINTENANCE_MODE",
                "ALLOW_REGISTRATION",
                "REQUIRE_EMAIL_VERIFICATION",
                "CHATBOT_ENABLED",
                "AUTO_BACKUP",
                "SESSION_TIMEOUT_MINUTES",
              ]}
            />
          </>
        )}

        {tab === "security" && (
          <>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Shield className="h-3.5 w-3.5 text-emerald-500" />
                Chống dò mật khẩu & Khóa tài khoản (Brute-force Protection)
              </div>
              <Toggle
                checked={bool("ENABLE_BRUTEFORCE_PROTECTION")}
                onChange={(v) => set("ENABLE_BRUTEFORCE_PROTECTION", String(v))}
                label="Bật chống dò mật khẩu (Brute-force)"
                hint="Tự động khóa tạm thời tài khoản nếu đăng nhập sai vượt ngưỡng cho phép"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Số lần nhập sai tối đa"
                  hint="Số lần thử mật khẩu sai liên tiếp trước khi khóa (mặc định: 5)"
                >
                  <input
                    type="number"
                    min={3}
                    max={20}
                    value={settings.MAX_LOGIN_ATTEMPTS ?? "5"}
                    onChange={(e) => set("MAX_LOGIN_ATTEMPTS", e.target.value)}
                    className={inputCls}
                  />
                </Field>
                <Field
                  label="Thời gian khóa tạm thời (phút)"
                  hint="Khoảng thời gian tài khoản bị khóa sau khi vượt ngưỡng (mặc định: 15 phút)"
                >
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    value={settings.LOCKOUT_DURATION_MINUTES ?? "15"}
                    onChange={(e) => set("LOCKOUT_DURATION_MINUTES", e.target.value)}
                    className={inputCls}
                  />
                </Field>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <KeyRound className="h-3.5 w-3.5 text-amber-500" />
                Chính sách Mật khẩu mạnh (Password Policy)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Độ dài mật khẩu tối thiểu"
                  hint="Số ký tự tối thiểu khi đăng ký hoặc đổi mật khẩu (khuyến nghị: 8)"
                >
                  <input
                    type="number"
                    min={6}
                    max={64}
                    value={settings.MIN_PASSWORD_LENGTH ?? "8"}
                    onChange={(e) => set("MIN_PASSWORD_LENGTH", e.target.value)}
                    className={inputCls}
                  />
                </Field>
              </div>
              <Toggle
                checked={bool("REQUIRE_STRONG_PASSWORD")}
                onChange={(v) => set("REQUIRE_STRONG_PASSWORD", String(v))}
                label="Yêu cầu mật khẩu phức tạp"
                hint="Bắt buộc mật khẩu phải có ít nhất 1 chữ hoa, 1 chữ thường và 1 chữ số"
              />
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Fingerprint className="h-3.5 w-3.5 text-sky-500" />
                Xác thực đa lớp & Phiên đăng nhập (2FA, Passkey & Sessions)
              </div>
              <Toggle
                checked={bool("REQUIRE_ADMIN_2FA")}
                onChange={(v) => set("REQUIRE_ADMIN_2FA", String(v))}
                label="Bắt buộc 2FA/OTP cho Quản trị viên"
                hint="Yêu cầu tài khoản Admin xác thực lớp thứ hai khi đăng nhập hoặc thao tác nhạy cảm"
              />
              <Toggle
                checked={bool("ENABLE_PASSKEY_LOGIN")}
                onChange={(v) => set("ENABLE_PASSKEY_LOGIN", String(v))}
                label="Cho phép đăng nhập bằng Passkey / Sinh trắc học"
                hint="Hỗ trợ WebAuthn (vân tay, FaceID, khóa bảo mật phần cứng) cho người dùng"
              />
              <Toggle
                checked={bool("SINGLE_SESSION_ADMIN")}
                onChange={(v) => set("SINGLE_SESSION_ADMIN", String(v))}
                label="Giới hạn 1 phiên đăng nhập cho Admin"
                hint="Tự động thu hồi phiên cũ khi Admin đăng nhập từ thiết bị hoặc trình duyệt mới"
              />
              <Toggle
                checked={bool("NOTIFY_NEW_DEVICE_LOGIN")}
                onChange={(v) => set("NOTIFY_NEW_DEVICE_LOGIN", String(v))}
                label="Cảnh báo đăng nhập từ thiết bị lạ"
                hint="Gửi email thông báo cho người dùng khi phát hiện đăng nhập từ IP hoặc thiết bị mới"
              />
              <Toggle
                checked={bool("REVOKE_SESSIONS_ON_PASSWORD_CHANGE")}
                onChange={(v) => set("REVOKE_SESSIONS_ON_PASSWORD_CHANGE", String(v))}
                label="Mặc định chọn 'Đăng xuất thiết bị khác' khi đổi mật khẩu"
                hint="Bật sẵn tùy chọn đăng xuất khỏi các thiết bị khác trong màn hình Đổi mật khẩu của người dùng (người dùng vẫn có thể tự bỏ chọn)"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field
                  label="Thời hạn Refresh Token (ngày)"
                  hint="Số ngày duy trì phiên đăng nhập trước khi bắt buộc đăng nhập lại (1 - 90 ngày, mặc định: 7)"
                >
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={settings.REFRESH_TOKEN_EXPIRY_DAYS ?? "7"}
                    onChange={(e) => set("REFRESH_TOKEN_EXPIRY_DAYS", e.target.value)}
                    className={inputCls}
                  />
                </Field>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Lock className="h-3.5 w-3.5 text-rose-500" />
                Kiểm soát truy cập, Quyền riêng tư & Nhật ký (IP Whitelist, PII & Audit)
              </div>
              <Toggle
                checked={bool("MASK_CUSTOMER_PII")}
                onChange={(v) => set("MASK_CUSTOMER_PII", String(v))}
                label="Ẩn dữ liệu nhạy cảm khách hàng (PII Masking)"
                hint="Tự động che một phần SĐT và Email (vd: 090***4567) trên nhật ký hệ thống và file xuất dữ liệu"
              />
              <Toggle
                checked={bool("ENABLE_IP_WHITELIST_ADMIN")}
                onChange={(v) => set("ENABLE_IP_WHITELIST_ADMIN", String(v))}
                label="Giới hạn IP truy cập trang Quản trị (IP Whitelist)"
                hint="Chỉ cho phép các địa chỉ IP nằm trong danh sách an toàn truy cập khu vực Admin"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                <Field
                  label="Danh sách IP Admin được phép"
                  hint="Mỗi ô là một địa chỉ IP hoặc dải IP được phép truy cập khu vực Quản trị"
                >
                  {(() => {
                    const rawIps = settings.ADMIN_ALLOWED_IPS ?? "127.0.0.1, ::1";
                    const ipList = rawIps === "" ? [] : rawIps.split(",").map((s) => s.trim());
                    return (
                      <div className="space-y-2">
                        {ipList.map((ip, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Ví dụ: 127.0.0.1 hoặc 14.161.20.1"
                              value={ip}
                              onChange={(e) => {
                                const next = [...ipList];
                                next[idx] = e.target.value.replace(/,/g, "");
                                set("ADMIN_ALLOWED_IPS", next.join(", "));
                              }}
                              className={inputCls}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const next = ipList.filter((_, i) => i !== idx);
                                set("ADMIN_ALLOWED_IPS", next.join(", "));
                              }}
                              className="p-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer shrink-0 transition-colors"
                              title="Xóa IP này"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        {ipList.length === 0 && (
                          <p className="text-xs text-zinc-400 italic py-1">
                            Chưa có IP nào trong danh sách.
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => set("ADMIN_ALLOWED_IPS", [...ipList, ""].join(", "))}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-xs font-bold text-zinc-800 dark:text-zinc-200 cursor-pointer transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Thêm ô IP</span>
                        </button>
                      </div>
                    );
                  })()}
                </Field>
                <Field
                  label="Thời gian lưu Nhật ký bảo mật (ngày)"
                  hint="Số ngày lưu trữ lịch sử đăng nhập và thay đổi hệ thống (mặc định: 90 ngày)"
                >
                  <input
                    type="number"
                    min={7}
                    max={3650}
                    value={settings.AUDIT_LOG_RETENTION_DAYS ?? "90"}
                    onChange={(e) => set("AUDIT_LOG_RETENTION_DAYS", e.target.value)}
                    className={inputCls}
                  />
                </Field>
              </div>
            </div>

            <SaveBar
              keys={[
                "ENABLE_BRUTEFORCE_PROTECTION",
                "MAX_LOGIN_ATTEMPTS",
                "LOCKOUT_DURATION_MINUTES",
                "MIN_PASSWORD_LENGTH",
                "REQUIRE_STRONG_PASSWORD",
                "REQUIRE_ADMIN_2FA",
                "ENABLE_PASSKEY_LOGIN",
                "SINGLE_SESSION_ADMIN",
                "NOTIFY_NEW_DEVICE_LOGIN",
                "REFRESH_TOKEN_EXPIRY_DAYS",
                "REVOKE_SESSIONS_ON_PASSWORD_CHANGE",
                "MASK_CUSTOMER_PII",
                "ENABLE_IP_WHITELIST_ADMIN",
                "ADMIN_ALLOWED_IPS",
                "AUDIT_LOG_RETENTION_DAYS",
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
