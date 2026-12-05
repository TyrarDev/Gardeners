"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { setCloudinaryRuntimeConfig } from "@/lib/cloudinary";
import { useCurrencyStore } from "@/stores/useCurrencyStore";
import { useLanguageStore } from "@/stores/useLanguageStore";
import { CompanyInfo } from "@/types";

export function useAnnouncementsQuery() {
  return useQuery({
    queryKey: ["announcements"],
    queryFn: async (): Promise<string[]> => {
      const res = await api.get<string[]>("/api/system-settings/announcements");
      return Array.isArray(res.data) ? res.data : [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export interface PublicSystemSettings {
  themeColor: string;
  themeMode: string;
  adminBannerUrl: string;
  authBannerUrl?: string;
  maintenanceMode: boolean;
  allowRegistration: boolean;
  chatbotEnabled: boolean;
  developerModeEnabled?: boolean;
  announcementsEnabled?: boolean;
  oauthGoogleEnabled: boolean;
  oauthFacebookEnabled: boolean;
  oauthZaloEnabled: boolean;
  allowCodPayment?: boolean;
  allowGuestBrowsing?: boolean;
  allowPhotoReviews?: boolean;
  lowStockThreshold?: number;
  minOrderValue?: number;
  maxOrderQuantity?: number;
  minPasswordLength?: number;
  requireStrongPassword?: boolean;
  revokeSessionsOnPasswordChange?: boolean;
  cloudinaryCloudName?: string;
  cloudinaryUploadPreset?: string;
  cloudinaryDefaultFolder?: string;
  storeCountryCode?: string;
  storeTimezone?: string;
  defaultDisplayCurrency?: string;
  allowCurrencySwitcher?: boolean;
  usdExchangeRate?: number;
  defaultLanguage?: string;
  allowLanguageSwitcher?: boolean;
  languagePacksJson?: string;
}

export function usePublicSettingsQuery() {
  return useQuery({
    queryKey: ["system-settings-public"],
    queryFn: async (): Promise<PublicSystemSettings> => {
      const res = await api.get<PublicSystemSettings>("/api/system-settings/public");
      if (res.data) {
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
      }
      return (
        res.data ?? {
          themeColor: "emerald",
          themeMode: "system",
          adminBannerUrl: "",
          authBannerUrl: "",
          maintenanceMode: false,
          allowRegistration: true,
          chatbotEnabled: true,
          oauthGoogleEnabled: true,
          oauthFacebookEnabled: true,
          oauthZaloEnabled: true,
          minPasswordLength: 8,
          requireStrongPassword: true,
        }
      );
    },
    staleTime: 1000 * 5, // 5s để cập nhật cờ bảo trì nhanh chóng
    refetchInterval: 1000 * 15, // tự động kiểm tra mỗi 15s để bật màn hình bảo trì theo thời gian thực
  });
}

export function useCompanyInfoQuery() {
  return useQuery({
    queryKey: ["company-info"],
    queryFn: async (): Promise<CompanyInfo | null> => {
      const res = await api.get<CompanyInfo>("/api/system-settings/company-info");
      return res.status === 200 && res.data ? res.data : null;
    },
    staleTime: 1000 * 60 * 10,
  });
}
