"use client";

import { useEffect } from "react";
import api from "@/lib/api";
import {
  applyTheme,
  readStoredTheme,
  saveAndApplyTheme,
  ThemeColor,
  ThemeMode,
} from "@/lib/theme";
import { setCloudinaryRuntimeConfig } from "@/lib/cloudinary";
import { useCurrencyStore } from "@/stores/useCurrencyStore";
import { useLanguageStore } from "@/stores/useLanguageStore";

/** Áp dụng theme (màu + sáng/tối) và cấu hình công khai toàn site từ localStorage và API. */
export default function ThemeApplier() {
  useEffect(() => {
    const stored = readStoredTheme();
    applyTheme(stored.color, stored.mode);
    useCurrencyStore.getState().hydrateCurrency();
    useLanguageStore.getState().hydrateLanguage();

    // Khôi phục cỡ chữ và tùy chọn giảm chuyển động đã lưu của khách hàng
    const storedFontSize = localStorage.getItem("gardeners_font_size");
    if (storedFontSize === "large") {
      document.documentElement.style.fontSize = "17.5px";
    }
    if (localStorage.getItem("gardeners_reduce_motion") === "true") {
      document.documentElement.setAttribute("data-reduce-motion", "true");
    }

    let cancelled = false;
    api
      .get("/api/system-settings/public")
      .then((res) => {
        if (cancelled || res.status !== 200 || !res.data) return;
        const color = (res.data.themeColor || "emerald") as ThemeColor;
        const mode = (res.data.themeMode || "system") as ThemeMode;
        saveAndApplyTheme(color, mode);
        setCloudinaryRuntimeConfig({
          cloudName: res.data.cloudinaryCloudName,
          uploadPreset: res.data.cloudinaryUploadPreset,
          defaultFolder: res.data.cloudinaryDefaultFolder,
        });
        useCurrencyStore.getState().syncFromServerConfig({
          usdExchangeRate: res.data.usdExchangeRate,
          defaultDisplayCurrency: res.data.defaultDisplayCurrency,
          storeCountryCode: res.data.storeCountryCode,
          storeTimezone: res.data.storeTimezone,
          allowCurrencySwitcher: res.data.allowCurrencySwitcher,
        });
        useLanguageStore.getState().syncFromServerConfig({
          defaultLanguage: res.data.defaultLanguage,
          allowLanguageSwitcher: res.data.allowLanguageSwitcher,
          languagePacksJson: res.data.languagePacksJson,
        });
      })
      .catch(() => {
        /* backend chưa chạy: giữ theme đã lưu */
      });

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const t = readStoredTheme();
      if (t.mode === "system") applyTheme(t.color, t.mode);
    };
    media.addEventListener("change", onChange);

    return () => {
      cancelled = true;
      media.removeEventListener("change", onChange);
    };
  }, []);

  return null;
}

