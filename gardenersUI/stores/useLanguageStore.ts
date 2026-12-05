import { useEffect, useState } from "react";
import { create } from "zustand";
import { LanguagePack } from "@/lib/i18n/masterDictionary";

const STORAGE_LANG_KEY = "gardeners_language";
const STORAGE_LANG_USER_CHOSEN_KEY = "gardeners_language_user_chosen";
const STORAGE_PACKS_KEY = "gardeners_language_packs";
const STORAGE_ALLOW_LANG_KEY = "gardeners_allow_language_switch";
export const LANGUAGE_SYNC_EVENT = "gardeners:language-sync";

export interface ServerLanguageConfig {
  defaultLanguage?: string;
  allowLanguageSwitcher?: boolean;
  languagePacksJson?: string;
}

export interface LanguageSyncDetail {
  language: string;
  defaultLanguage: string;
  allowLanguageSwitcher: boolean;
  languagePacks: LanguagePack[];
}

interface LanguageState extends LanguageSyncDetail {
  setLanguage: (code: string, fromUserAction?: boolean) => void;
  setLanguagePacksLocal: (packs: LanguagePack[], defaultLang?: string, allowSwitch?: boolean) => void;
  hydrateLanguage: () => void;
  syncFromServerConfig: (config: ServerLanguageConfig) => void;
}

export function safeParseLanguagePacks(raw: string | null | undefined): LanguagePack[] {
  if (!raw || typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p) => p && typeof p.code === "string" && p.code.trim() && p.code !== "vi")
      .map((p) => ({
        code: String(p.code).trim().toLowerCase(),
        name: String(p.name || p.code).trim(),
        flag: String(p.flag || "🌐").trim(),
        enabled: p.enabled !== false,
        updatedAt: String(p.updatedAt || new Date().toISOString()),
        translations:
          p.translations && typeof p.translations === "object" ? p.translations : {},
      }));
  } catch {
    return [];
  }
}

function broadcastLanguageSync(detail: LanguageSyncDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<LanguageSyncDetail>(LANGUAGE_SYNC_EVENT, { detail }));
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: "vi",
  defaultLanguage: "vi",
  allowLanguageSwitcher: true,
  languagePacks: [],

  setLanguage: (code, fromUserAction = true) => {
    const cleanCode = (code || "vi").trim().toLowerCase();
    const packs = get().languagePacks;
    const isValid =
      cleanCode === "vi" || packs.some((p) => p.code === cleanCode && p.enabled);
    const nextLang = isValid ? cleanCode : "vi";

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_LANG_KEY, nextLang);
      if (fromUserAction) {
        localStorage.setItem(STORAGE_LANG_USER_CHOSEN_KEY, "1");
      }
    }

    set({ language: nextLang });
    const s = get();
    broadcastLanguageSync({
      language: nextLang,
      defaultLanguage: s.defaultLanguage,
      allowLanguageSwitcher: s.allowLanguageSwitcher,
      languagePacks: s.languagePacks,
    });
  },

  setLanguagePacksLocal: (packs, defaultLang, allowSwitch) => {
    const prev = get();
    const nextDefault = (defaultLang ?? prev.defaultLanguage ?? "vi").toLowerCase();
    const nextAllow = allowSwitch !== undefined ? allowSwitch : prev.allowLanguageSwitcher;

    let nextActive = prev.language;
    if (!nextAllow) {
      nextActive = nextDefault === "vi" || packs.some((p) => p.code === nextDefault && p.enabled)
        ? nextDefault
        : "vi";
    } else if (
      nextActive !== "vi" &&
      !packs.some((p) => p.code === nextActive && p.enabled)
    ) {
      nextActive = "vi";
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_PACKS_KEY, JSON.stringify(packs));
      localStorage.setItem(STORAGE_ALLOW_LANG_KEY, String(nextAllow));
      localStorage.setItem(STORAGE_LANG_KEY, nextActive);
    }

    set({
      languagePacks: packs,
      defaultLanguage: nextDefault,
      allowLanguageSwitcher: nextAllow,
      language: nextActive,
    });

    broadcastLanguageSync({
      language: nextActive,
      defaultLanguage: nextDefault,
      allowLanguageSwitcher: nextAllow,
      languagePacks: packs,
    });
  },

  hydrateLanguage: () => {
    if (typeof window === "undefined") return;
    const storedPacksRaw = localStorage.getItem(STORAGE_PACKS_KEY);
    const storedLang = localStorage.getItem(STORAGE_LANG_KEY);
    const storedAllow = localStorage.getItem(STORAGE_ALLOW_LANG_KEY);

    const packs = storedPacksRaw ? safeParseLanguagePacks(storedPacksRaw) : get().languagePacks;
    const allow = storedAllow !== null ? storedAllow !== "false" : get().allowLanguageSwitcher;
    const candidate = (storedLang || get().defaultLanguage || "vi").toLowerCase();
    const validLang =
      !allow
        ? get().defaultLanguage
        : candidate === "vi" || packs.some((p) => p.code === candidate && p.enabled)
        ? candidate
        : "vi";

    set({
      languagePacks: packs,
      allowLanguageSwitcher: allow,
      language: validLang,
    });

    broadcastLanguageSync({
      language: validLang,
      defaultLanguage: get().defaultLanguage,
      allowLanguageSwitcher: allow,
      languagePacks: packs,
    });
  },

  syncFromServerConfig: (config) => {
    const prev = get();
    const serverHasPacksField = typeof config.languagePacksJson === "string";
    const parsedServerPacks = serverHasPacksField
      ? safeParseLanguagePacks(config.languagePacksJson)
      : prev.languagePacks;

    // Nếu Backend chưa restart (chưa trả về languagePacksJson), giữ lại gói đã lưu ở trình duyệt
    const nextPacks = serverHasPacksField ? parsedServerPacks : prev.languagePacks;
    const nextDefault = (config.defaultLanguage || prev.defaultLanguage || "vi").toLowerCase();
    const nextAllow =
      config.allowLanguageSwitcher !== undefined
        ? Boolean(config.allowLanguageSwitcher)
        : prev.allowLanguageSwitcher;

    let nextLang = prev.language;
    if (typeof window !== "undefined") {
      if (serverHasPacksField) {
        localStorage.setItem(STORAGE_PACKS_KEY, JSON.stringify(nextPacks));
      }
      localStorage.setItem(STORAGE_ALLOW_LANG_KEY, String(nextAllow));

      const userChosen = localStorage.getItem(STORAGE_LANG_USER_CHOSEN_KEY) === "1";
      const storedLang = (localStorage.getItem(STORAGE_LANG_KEY) || "").toLowerCase();

      const isSupported = (c: string) =>
        c === "vi" || nextPacks.some((p) => p.code === c && p.enabled);

      if (!nextAllow) {
        nextLang = isSupported(nextDefault) ? nextDefault : "vi";
      } else if (userChosen && storedLang && isSupported(storedLang)) {
        nextLang = storedLang;
      } else {
        nextLang = isSupported(nextDefault) ? nextDefault : "vi";
        localStorage.setItem(STORAGE_LANG_KEY, nextLang);
      }
    }

    set({
      language: nextLang,
      defaultLanguage: nextDefault,
      allowLanguageSwitcher: nextAllow,
      languagePacks: nextPacks,
    });

    broadcastLanguageSync({
      language: nextLang,
      defaultLanguage: nextDefault,
      allowLanguageSwitcher: nextAllow,
      languagePacks: nextPacks,
    });
  },
}));

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (
      e.key === STORAGE_LANG_KEY ||
      e.key === STORAGE_PACKS_KEY ||
      e.key === STORAGE_ALLOW_LANG_KEY
    ) {
      useLanguageStore.getState().hydrateLanguage();
    }
  });
}

/** Hook phản hồi tức thì danh sách ngôn ngữ & ngôn ngữ hiện hành (Zero-F5). */
export function useLiveLanguage() {
  const storeState = useLanguageStore();
  const [snap, setSnap] = useState<LanguageSyncDetail | null>(null);

  useEffect(() => {
    const onSync = (evt: Event) => {
      const detail = (evt as CustomEvent<LanguageSyncDetail>).detail;
      if (detail) setSnap(detail);
    };
    window.addEventListener(LANGUAGE_SYNC_EVENT, onSync);
    return () => window.removeEventListener(LANGUAGE_SYNC_EVENT, onSync);
  }, []);

  useEffect(() => {
    setSnap(null);
  }, [
    storeState.language,
    storeState.defaultLanguage,
    storeState.allowLanguageSwitcher,
    storeState.languagePacks,
  ]);

  const activeLang = snap?.language ?? storeState.language;
  const packs = snap?.languagePacks ?? storeState.languagePacks;
  const allowSwitcher = snap?.allowLanguageSwitcher ?? storeState.allowLanguageSwitcher;
  const enabledPacks = packs.filter((p) => p.enabled);

  return {
    language: activeLang,
    allowLanguageSwitcher: allowSwitcher,
    languagePacks: packs,
    enabledPacks,
    setLanguage: storeState.setLanguage,
    hydrateLanguage: storeState.hydrateLanguage,
  };
}
