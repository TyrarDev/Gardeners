import { useCallback, useEffect, useState } from "react";
import { create } from "zustand";

export type DisplayCurrency = "vnd" | "usd";

/** Giá trị mặc định khi chưa cấu hình từ Admin */
export const DEFAULT_USD_EXCHANGE_RATE = 25500;

const STORAGE_CURRENCY_KEY = "gardeners_currency";
const STORAGE_USER_CHOSEN_KEY = "gardeners_currency_user_chosen";
const STORAGE_RATE_KEY = "gardeners_usd_rate";
const STORAGE_ALLOW_SWITCH_KEY = "gardeners_allow_currency_switch";
const SYNC_EVENT_NAME = "gardeners:currency-sync";

export interface ServerCurrencyConfig {
  usdExchangeRate?: number;
  defaultDisplayCurrency?: string;
  storeCountryCode?: string;
  storeTimezone?: string;
  allowCurrencySwitcher?: boolean;
}

interface CurrencySyncDetail {
  currency: DisplayCurrency;
  usdExchangeRate: number;
  storeCountryCode: string;
  storeTimezone: string;
  allowCurrencySwitcher: boolean;
}

interface CurrencyState extends CurrencySyncDetail {
  defaultDisplayCurrency: DisplayCurrency;
  setCurrency: (currency: DisplayCurrency, fromUserAction?: boolean) => void;
  hydrateCurrency: () => void;
  syncFromServerConfig: (config: ServerCurrencyConfig) => void;
}

function sanitizeRate(rate: unknown, fallback = DEFAULT_USD_EXCHANGE_RATE): number {
  const num = Number(rate);
  if (Number.isFinite(num) && num >= 100 && num <= 1_000_000) {
    return num;
  }
  return fallback;
}

function broadcastCurrencySync(detail: CurrencySyncDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<CurrencySyncDetail>(SYNC_EVENT_NAME, { detail }));
}

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  currency: "vnd",
  defaultDisplayCurrency: "vnd",
  usdExchangeRate: DEFAULT_USD_EXCHANGE_RATE,
  storeCountryCode: "VN",
  storeTimezone: "Asia/Ho_Chi_Minh",
  allowCurrencySwitcher: true,

  setCurrency: (currency, fromUserAction = true) => {
    const validCurrency: DisplayCurrency = currency === "usd" ? "usd" : "vnd";
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_CURRENCY_KEY, validCurrency);
      if (fromUserAction) {
        localStorage.setItem(STORAGE_USER_CHOSEN_KEY, "1");
      }
    }
    set({ currency: validCurrency });
    const next = get();
    broadcastCurrencySync({
      currency: validCurrency,
      usdExchangeRate: next.usdExchangeRate,
      storeCountryCode: next.storeCountryCode,
      storeTimezone: next.storeTimezone,
      allowCurrencySwitcher: next.allowCurrencySwitcher,
    });
  },

  hydrateCurrency: () => {
    if (typeof window === "undefined") return;
    const storedCur = localStorage.getItem(STORAGE_CURRENCY_KEY);
    const storedRate = localStorage.getItem(STORAGE_RATE_KEY);
    const storedAllow = localStorage.getItem(STORAGE_ALLOW_SWITCH_KEY);

    const nextRate = storedRate ? sanitizeRate(storedRate, get().usdExchangeRate) : get().usdExchangeRate;
    const nextAllow = storedAllow !== null ? storedAllow !== "false" : get().allowCurrencySwitcher;
    const nextCurrency: DisplayCurrency =
      !nextAllow
        ? get().defaultDisplayCurrency
        : storedCur === "usd" || storedCur === "vnd"
        ? storedCur
        : get().currency;

    set({
      currency: nextCurrency,
      usdExchangeRate: nextRate,
      allowCurrencySwitcher: nextAllow,
    });
    broadcastCurrencySync({
      currency: nextCurrency,
      usdExchangeRate: nextRate,
      storeCountryCode: get().storeCountryCode,
      storeTimezone: get().storeTimezone,
      allowCurrencySwitcher: nextAllow,
    });
  },

  syncFromServerConfig: (config) => {
    const prev = get();
    const nextRate =
      config.usdExchangeRate !== undefined
        ? sanitizeRate(config.usdExchangeRate, prev.usdExchangeRate)
        : prev.usdExchangeRate;
    const nextDefault: DisplayCurrency =
      config.defaultDisplayCurrency?.toLowerCase() === "usd" ? "usd" : "vnd";
    const nextCountry = config.storeCountryCode || prev.storeCountryCode;
    const nextTz = config.storeTimezone || prev.storeTimezone;
    const nextAllow =
      config.allowCurrencySwitcher !== undefined
        ? Boolean(config.allowCurrencySwitcher)
        : prev.allowCurrencySwitcher;

    let nextCurrency = prev.currency;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_RATE_KEY, String(nextRate));
      localStorage.setItem(STORAGE_ALLOW_SWITCH_KEY, String(nextAllow));

      const userChosen = localStorage.getItem(STORAGE_USER_CHOSEN_KEY) === "1";
      const storedCur = localStorage.getItem(STORAGE_CURRENCY_KEY);

      if (!nextAllow) {
        // Nếu Admin tắt bộ chuyển đổi tiền tệ, quay về tiền tệ mặc định của cửa hàng
        nextCurrency = nextDefault;
      } else if (userChosen && (storedCur === "usd" || storedCur === "vnd")) {
        nextCurrency = storedCur;
      } else {
        nextCurrency = nextDefault;
        localStorage.setItem(STORAGE_CURRENCY_KEY, nextDefault);
      }
    } else {
      nextCurrency = nextDefault;
    }

    if (
      prev.currency === nextCurrency &&
      prev.defaultDisplayCurrency === nextDefault &&
      prev.usdExchangeRate === nextRate &&
      prev.storeCountryCode === nextCountry &&
      prev.storeTimezone === nextTz &&
      prev.allowCurrencySwitcher === nextAllow
    ) {
      return;
    }

    set({
      currency: nextCurrency,
      defaultDisplayCurrency: nextDefault,
      usdExchangeRate: nextRate,
      storeCountryCode: nextCountry,
      storeTimezone: nextTz,
      allowCurrencySwitcher: nextAllow,
    });

    broadcastCurrencySync({
      currency: nextCurrency,
      usdExchangeRate: nextRate,
      storeCountryCode: nextCountry,
      storeTimezone: nextTz,
      allowCurrencySwitcher: nextAllow,
    });
  },
}));

// Đồng bộ liên tab (StorageEvent) để khi đổi tiền tệ / Admin lưu tỷ giá ở tab khác, mọi tab cập nhật tức thì
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (
      e.key === STORAGE_CURRENCY_KEY ||
      e.key === STORAGE_RATE_KEY ||
      e.key === STORAGE_ALLOW_SWITCH_KEY
    ) {
      useCurrencyStore.getState().hydrateCurrency();
    }
  });
}

export function formatDisplayPrice(
  amountVnd: number,
  currency: DisplayCurrency = "vnd",
  usdExchangeRate: number = DEFAULT_USD_EXCHANGE_RATE
): string {
  const safe = Number.isFinite(amountVnd) ? amountVnd : 0;
  if (currency === "usd") {
    const rate = sanitizeRate(usdExchangeRate, DEFAULT_USD_EXCHANGE_RATE);
    const usd = safe / rate;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(usd);
  }
  return `${Math.round(safe).toLocaleString("vi-VN")}₫`;
}

/**
 * Hook định dạng giá tiền phản hồi tức thì (Zero-F5):
 * Lắng nghe đồng thời Zustand store và sự kiện DOM `gardeners:currency-sync`
 * để mọi chunk (kể cả lazy modal / HMR chunk) tự động render lại ngay lập tức.
 */
export function useFormatPrice() {
  const storeCurrency = useCurrencyStore((s) => s.currency);
  const storeRate = useCurrencyStore((s) => s.usdExchangeRate);
  const [liveSnap, setLiveSnap] = useState<{ currency: DisplayCurrency; rate: number } | null>(null);

  useEffect(() => {
    const handleSync = (evt: Event) => {
      const detail = (evt as CustomEvent<CurrencySyncDetail>).detail;
      if (!detail) return;
      setLiveSnap({
        currency: detail.currency,
        rate: detail.usdExchangeRate,
      });
    };
    window.addEventListener(SYNC_EVENT_NAME, handleSync);
    return () => window.removeEventListener(SYNC_EVENT_NAME, handleSync);
  }, []);

  const activeCurrency = liveSnap?.currency ?? storeCurrency;
  const activeRate = liveSnap?.rate ?? storeRate;

  useEffect(() => {
    setLiveSnap(null);
  }, [storeCurrency, storeRate]);

  return useCallback(
    (amountVnd: number) => formatDisplayPrice(amountVnd, activeCurrency, activeRate),
    [activeCurrency, activeRate]
  );
}
