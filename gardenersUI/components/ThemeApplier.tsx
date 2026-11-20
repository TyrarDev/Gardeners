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

/** Áp dụng theme (màu + sáng/tối) và cấu hình công khai toàn site từ localStorage và API. */
export default function ThemeApplier() {
  useEffect(() => {
    const stored = readStoredTheme();
    applyTheme(stored.color, stored.mode);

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

