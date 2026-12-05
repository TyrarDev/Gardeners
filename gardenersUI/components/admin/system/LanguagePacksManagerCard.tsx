"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Languages,
  Download,
  Upload,
  FileSpreadsheet,
  FileJson,
  Trash2,
  CheckCircle2,
  Sparkles,
  Loader2,
  Globe2,
} from "lucide-react";
import {
  LanguagePack,
  TOTAL_DICTIONARY_COUNT,
  downloadLanguageTemplate,
  parseUploadedLanguageFile,
} from "@/lib/i18n/masterDictionary";
import {
  safeParseLanguagePacks,
  useLanguageStore,
} from "@/stores/useLanguageStore";
import Select from "@/components/ui/Select";
import { toast } from "@/components/ui/Toast";
import api from "@/lib/api";

interface LanguagePacksManagerCardProps {
  settings: Record<string, string>;
  onChangeSetting: (key: string, value: string) => void;
  canManage: boolean;
  onPersisted?: () => void;
}

const FLAG_PRESETS: { code: string; name: string; flag: string }[] = [
  { code: "en", name: "English", flag: "🇺🇸" },
  { code: "ja", name: "日本語 (Tiếng Nhật)", flag: "🇯🇵" },
  { code: "ko", name: "한국어 (Tiếng Hàn)", flag: "🇰🇷" },
  { code: "zh", name: "中文 (Tiếng Trung)", flag: "🇨🇳" },
  { code: "fr", name: "Français (Tiếng Pháp)", flag: "🇫🇷" },
];

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all";

export default function LanguagePacksManagerCard({
  settings,
  onChangeSetting,
  canManage,
  onPersisted,
}: LanguagePacksManagerCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const storePacks = useLanguageStore((s) => s.languagePacks);

  const [packs, setPacks] = useState<LanguagePack[]>(() => {
    const fromSettings = safeParseLanguagePacks(settings.LANGUAGE_PACKS_JSON);
    return fromSettings.length > 0 ? fromSettings : storePacks;
  });

  const [newCode, setNewCode] = useState<string>("en");
  const [newName, setNewName] = useState<string>("English");
  const [newFlag, setNewFlag] = useState<string>("🇺🇸");
  const [pendingDict, setPendingDict] = useState<{
    fileName: string;
    translations: Record<string, string>;
    translatedCount: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);

  useEffect(() => {
    if (settings.LANGUAGE_PACKS_JSON && settings.LANGUAGE_PACKS_JSON !== "[]") {
      const parsed = safeParseLanguagePacks(settings.LANGUAGE_PACKS_JSON);
      if (parsed.length > 0) setPacks(parsed);
    }
  }, [settings.LANGUAGE_PACKS_JSON]);

  const allowSwitcher =
    (settings.ALLOW_LANGUAGE_SWITCHER ?? "true").toLowerCase() !== "false";
  const defaultLang = (settings.DEFAULT_LANGUAGE || "vi").toLowerCase();

  const persistPacksEverywhere = async (
    nextPacks: LanguagePack[],
    nextDefault = defaultLang,
    nextAllow = allowSwitcher
  ) => {
    const jsonStr = JSON.stringify(nextPacks);
    setPacks(nextPacks);
    onChangeSetting("LANGUAGE_PACKS_JSON", jsonStr);
    onChangeSetting("DEFAULT_LANGUAGE", nextDefault);
    onChangeSetting("ALLOW_LANGUAGE_SWITCHER", String(nextAllow));

    // Đồng bộ ngay lập tức cho trình duyệt hiện tại (0ms)
    useLanguageStore
      .getState()
      .setLanguagePacksLocal(nextPacks, nextDefault, nextAllow);

    if (!canManage) return;
    try {
      await api.put("/api/admin/system/settings", {
        LANGUAGE_PACKS_JSON: jsonStr,
        DEFAULT_LANGUAGE: nextDefault,
        ALLOW_LANGUAGE_SWITCHER: String(nextAllow),
      });
      onPersisted?.();
    } catch {
      // Vẫn giữ được bản lưu cục bộ trên trình duyệt nếu Backend chưa restart
    }
  };

  const handleInspectFile = async (file?: File | null) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".xlsx") && !lower.endsWith(".xls") && !lower.endsWith(".json")) {
      toast.error(
        "Định dạng không hỗ trợ",
        "Vui lòng tải lên tệp ngôn ngữ định dạng Excel (.xlsx) hoặc JSON (.json)."
      );
      return;
    }

    setUploading(true);
    try {
      const result = await parseUploadedLanguageFile(file);
      if (result.translatedCount === 0) {
        toast.warning(
          "Chưa có từ được dịch",
          "Tệp tải lên chưa có dòng bản dịch nào được điền. Hãy điền cột 'Bản dịch ngôn ngữ mới' rồi thử lại."
        );
        return;
      }

      if (result.code) {
        setNewCode(result.code);
        const preset = FLAG_PRESETS.find((f) => f.code === result.code);
        if (result.name) setNewName(result.name);
        else if (preset) setNewName(preset.name);
        if (result.flag) setNewFlag(result.flag);
        else if (preset) setNewFlag(preset.flag);
      } else {
        if (result.name) setNewName(result.name);
        if (result.flag) setNewFlag(result.flag);
      }

      setPendingDict({
        fileName: file.name,
        translations: result.translations,
        translatedCount: result.translatedCount,
      });

      toast.success(
        "Đã đọc tệp ngôn ngữ",
        `Nhận diện thành công ${result.translatedCount}/${TOTAL_DICTIONARY_COUNT} cụm từ từ "${file.name}". Kiểm tra Mã/Tên rồi bấm Áp dụng ngôn ngữ!`
      );
    } catch {
      toast.error(
        "Không đọc được tệp",
        "Tệp bị lỗi cấu trúc. Vui lòng tải tệp mẫu từ hệ thống, điền bản dịch và tải lên lại."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleConfirmUpload = async () => {
    if (!pendingDict) return;
    const cleanCode = newCode.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    const cleanName = newName.trim();
    const cleanFlag = newFlag.trim() || "🌐";

    if (!cleanCode || cleanCode === "vi") {
      toast.warning(
        "Mã ngôn ngữ chưa hợp lệ",
        "Vui lòng nhập mã ngôn ngữ khác 'vi' (ví dụ: en, ja, ko, fr, zh)."
      );
      return;
    }
    if (!cleanName) {
      toast.warning("Thiếu tên ngôn ngữ", "Vui lòng nhập tên hiển thị cho ngôn ngữ mới.");
      return;
    }

    setUploading(true);
    try {
      const existingIdx = packs.findIndex((p) => p.code === cleanCode);
      let nextPacks: LanguagePack[];

      if (existingIdx >= 0) {
        const mergedTranslations = {
          ...packs[existingIdx].translations,
          ...pendingDict.translations,
        };
        const updatedPack: LanguagePack = {
          ...packs[existingIdx],
          name: cleanName,
          flag: cleanFlag,
          enabled: true,
          updatedAt: new Date().toISOString(),
          translations: mergedTranslations,
        };
        nextPacks = [...packs];
        nextPacks[existingIdx] = updatedPack;
      } else {
        const createdPack: LanguagePack = {
          code: cleanCode,
          name: cleanName,
          flag: cleanFlag,
          enabled: true,
          updatedAt: new Date().toISOString(),
          translations: pendingDict.translations,
        };
        nextPacks = [...packs, createdPack];
      }

      await persistPacksEverywhere(nextPacks);
      setPendingDict(null);

      toast.success(
        existingIdx >= 0 ? "Đã cập nhật gói ngôn ngữ" : "Đã thêm ngôn ngữ mới",
        `Ngôn ngữ ${cleanFlag} ${cleanName} (${cleanCode.toUpperCase()}) đã sẵn sàng để dịch toàn bộ Website!`
      );
    } finally {
      setUploading(false);
    }
  };

  const handleTogglePack = async (code: string) => {
    const nextPacks = packs.map((p) =>
      p.code === code ? { ...p, enabled: !p.enabled } : p
    );
    const nextDefault =
      defaultLang === code && !nextPacks.find((p) => p.code === code)?.enabled
        ? "vi"
        : defaultLang;
    await persistPacksEverywhere(nextPacks, nextDefault);
    toast.info("Đã cập nhật trạng thái", "Đã lưu trạng thái hiển thị của ngôn ngữ.");
  };

  const handleDeletePack = async (code: string, name: string) => {
    const nextPacks = packs.filter((p) => p.code !== code);
    const nextDefault = defaultLang === code ? "vi" : defaultLang;
    await persistPacksEverywhere(nextPacks, nextDefault);
    toast.success("Đã xóa ngôn ngữ", `Đã gỡ gói ngôn ngữ ${name} khỏi hệ thống.`);
  };

  const languageSelectOptions = [
    { value: "vi", label: "🇻🇳 Tiếng Việt (VI — Ngôn ngữ gốc mặc định)" },
    ...packs
      .filter((p) => p.enabled)
      .map((p) => ({
        value: p.code,
        label: `${p.flag} ${p.name} (${p.code.toUpperCase()} — ${Object.keys(p.translations).length} cụm từ)`,
      })),
  ];

  return (
    <div className="space-y-4 pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
          <Languages className="w-4 h-4 text-emerald-600" />
          <span>Đa ngôn ngữ &amp; Tệp từ điển dịch thuật toàn Website</span>
        </h4>
        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 rounded-full border border-emerald-200/70 dark:border-emerald-800/60">
          Bộ từ vựng gốc: {TOTAL_DICTIONARY_COUNT} cụm từ toàn trang
        </span>
      </div>

      {/* Bật/Tắt chuyển đổi ngôn ngữ & Ngôn ngữ mặc định */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Cho phép khách hàng chuyển đổi ngôn ngữ
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Hiển thị bộ chọn ngôn ngữ trên thanh Header và Cài đặt giao diện (đổi tức thì không cần F5).
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={allowSwitcher}
            disabled={!canManage}
            onClick={() =>
              persistPacksEverywhere(packs, defaultLang, !allowSwitcher)
            }
            className={`relative shrink-0 w-11 h-6 rounded-full transition-colors cursor-pointer disabled:opacity-50 ${
              allowSwitcher ? "bg-emerald-600" : "bg-zinc-300 dark:bg-zinc-700"
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                allowSwitcher ? "translate-x-5" : ""
              }`}
            />
          </button>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Ngôn ngữ hiển thị mặc định cho khách truy cập mới
          </span>
          <Select
            value={defaultLang}
            onChange={(val) => persistPacksEverywhere(packs, val, allowSwitcher)}
            options={languageSelectOptions}
          />
          <span className="block text-[11px] text-zinc-400 dark:text-zinc-500">
            Áp dụng khi khách mới mở Website lần đầu trước khi tự chọn ngôn ngữ riêng
          </span>
        </label>
      </div>

      {/* BƯỚC 1: Tải file mẫu chứa toàn bộ từ cần dịch */}
      <div className="p-4 sm:p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-black inline-flex items-center justify-center">
                1
              </span>
              <span>Nhận tệp từ vựng cần dịch của toàn bộ Website</span>
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Tải tệp mẫu chứa đầy đủ {TOTAL_DICTIONARY_COUNT} cụm từ gốc Tiếng Việt theo từng phân hệ (Header, Trang chủ, Sản phẩm, Giỏ hàng, Đơn hàng, Footer, Chatbot...), điền bản dịch tương ứng rồi tải lên ở Bước 2.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => downloadLanguageTemplate({ format: "xlsx", prefillSampleEn: false })}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Tải tệp mẫu cần dịch (.xlsx)</span>
          </button>

          <button
            type="button"
            onClick={() => downloadLanguageTemplate({ format: "json", prefillSampleEn: false })}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-emerald-500 text-zinc-700 dark:text-zinc-200 text-xs font-semibold transition-all cursor-pointer"
          >
            <FileJson className="w-4 h-4 text-amber-500" />
            <span>Tải tệp mẫu (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => downloadLanguageTemplate({ format: "xlsx", prefillSampleEn: true })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/80 dark:hover:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tải mẫu Tiếng Anh điền sẵn (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* BƯỚC 2: Điền thông tin & Upload lại file đã dịch */}
      {canManage && (
        <div className="p-4 sm:p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 space-y-4">
          <div>
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-black inline-flex items-center justify-center">
                2
              </span>
              <span>Tải lên tệp ngôn ngữ đã điền bản dịch</span>
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Chọn nhanh mẫu quốc gia hoặc tự nhập mã/tên ngôn ngữ, sau đó tải tệp <code className="px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">.xlsx</code> hoặc <code className="px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">.json</code> đã dịch lên hệ thống.
            </p>
          </div>

          {/* Chọn nhanh preset ngôn ngữ phổ biến */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-zinc-500 mr-1">
              Gợi ý nhanh:
            </span>
            {FLAG_PRESETS.map((preset) => (
              <button
                key={preset.code}
                type="button"
                onClick={() => {
                  setNewCode(preset.code);
                  setNewName(preset.name);
                  setNewFlag(preset.flag);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  newCode === preset.code
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-zinc-50 dark:bg-zinc-800/70 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-emerald-500"
                }`}
              >
                {preset.flag} {preset.code.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Mã ngôn ngữ (ISO)
              </span>
              <input
                type="text"
                maxLength={8}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toLowerCase())}
                placeholder="VD: en, ja, ko, fr"
                className={inputCls}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Tên ngôn ngữ hiển thị
              </span>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="VD: English, 日本語"
                className={inputCls}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Biểu tượng / Quốc kỳ
              </span>
              <input
                type="text"
                maxLength={6}
                value={newFlag}
                onChange={(e) => setNewFlag(e.target.value)}
                placeholder="VD: 🇺🇸"
                className={inputCls}
              />
            </label>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleInspectFile(f);
              e.target.value = "";
            }}
          />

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
              const f = e.dataTransfer.files?.[0];
              if (f) handleInspectFile(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
              isDragging
                ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30"
                : "border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 bg-zinc-50/50 dark:bg-zinc-800/30"
            }`}
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-2">
              {uploading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Upload className="w-5 h-5" />
              )}
            </div>
            <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
              Kéo thả tệp ngôn ngữ (.xlsx hoặc .json) đã dịch vào đây, hoặc bấm để chọn tệp
            </p>
            <p className="text-[11px] text-zinc-400 mt-1">
              Nếu mã ngôn ngữ đã có sẵn, hệ thống sẽ tự động gộp và cập nhật bản dịch mới nhất
            </p>
          </div>

          {pendingDict && (
            <div className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                    Tệp sẵn sàng: {pendingDict.fileName} → {newFlag} {newName} ({newCode.toUpperCase()})
                  </p>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                    Đã điền {pendingDict.translatedCount} cụm từ dịch thuật (đạt{" "}
                    {Math.min(
                      100,
                      Math.round((pendingDict.translatedCount / TOTAL_DICTIONARY_COUNT) * 100)
                    )}
                    % bộ từ điển chuẩn).
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPendingDict(null)}
                  className="px-3 py-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleConfirmUpload}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Áp dụng ngôn ngữ này</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BƯỚC 3: Danh sách các ngôn ngữ hiện có trên hệ thống */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
          <Globe2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Danh sách ngôn ngữ đang cài đặt ({packs.length + 1} ngôn ngữ)</span>
        </p>

        {/* Ngôn ngữ gốc Tiếng Việt */}
        <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-xl leading-none">🇻🇳</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  Tiếng Việt
                </span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">
                  VI • Ngôn ngữ gốc
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                100% nội dung gốc trên toàn bộ hệ thống ({TOTAL_DICTIONARY_COUNT} cụm từ chuẩn)
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Luôn bật
          </span>
        </div>

        {/* Các gói ngôn ngữ do Admin tải lên */}
        {packs.map((pack) => {
          const count = Object.keys(pack.translations).length;
          const pct = Math.min(100, Math.round((count / TOTAL_DICTIONARY_COUNT) * 100));
          return (
            <div
              key={pack.code}
              className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xl leading-none shrink-0">{pack.flag}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {pack.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px] font-black uppercase">
                      {pack.code}
                    </span>
                    {!pack.enabled && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                        Đang tạm ẩn
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Đã nạp <strong>{count}</strong> cụm từ dịch ({pct}% bộ từ điển) • Cập nhật{" "}
                    {new Date(pack.updatedAt).toLocaleDateString("vi-VN")}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    downloadLanguageTemplate({ format: "xlsx", existingPack: pack })
                  }
                  title="Tải tệp Excel của ngôn ngữ này về để bổ sung hoặc chỉnh sửa từ dịch"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Xuất .xlsx</span>
                </button>

                {canManage && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleTogglePack(pack.code)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        pack.enabled
                          ? "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                          : "border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                      }`}
                    >
                      {pack.enabled ? "Đang bật" : "Đã tắt"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeletePack(pack.code, pack.name)}
                      title="Xóa ngôn ngữ này"
                      className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
