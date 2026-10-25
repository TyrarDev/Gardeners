import { create } from "zustand";
import api from "@/lib/api";
import { SettingStore, CompanyInfo, ShippingConfig } from "@/types";

const DEFAULT_COMPANY_INFO: CompanyInfo = {
  brandName: "Gardeners",
  brandTagline: "Nông Nghiệp Xanh",
  description:
    "Hệ thống bán lẻ vật tư nông nghiệp, hạt giống F1 chọn lọc, đất sạch vi sinh và dụng cụ làm vườn hàng đầu Việt Nam. Nâng niu mầm xanh cùng mọi gia đình.",
  address: "Số 123 Đường Nông Nghiệp Xanh, Phường Tân Quy, Quận 7, TP. Hồ Chí Minh",
  hotline: "1900 8888",
  hotlineHours: "08:00 - 21:00",
  email: "hotro@gardeners.vn",
  openingHours: "08:00 - 21:00 (Cả Thứ 7, Chủ Nhật & Ngày Lễ)",
};

const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  freeShippingThreshold: 300000,
  standardShippingFee: 30000,
  expressShippingSurcharge: 25000,
  defaultDiscountPercent: 10,
};

export const useSettingStore = create<SettingStore>((set, get) => ({
  announcements: [],
  companyInfo: DEFAULT_COMPANY_INFO,
  shippingConfig: DEFAULT_SHIPPING_CONFIG,
  loading: false,
  error: null,

  fetchAnnouncements: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get<string[]>("/api/system-settings/announcements");
      const data = Array.isArray(res.data) ? res.data : [];
      set({ announcements: data, loading: false });
      return data;
    } catch (err: unknown) {
      console.error("Lỗi khi tải thông báo hệ thống:", err);
      set({ error: "Không thể tải thông báo.", loading: false });
      return [];
    }
  },

  fetchCompanyInfo: async () => {
    try {
      const res = await api.get<CompanyInfo>("/api/system-settings/company-info");
      if (res.status === 200 && res.data) {
        set({ companyInfo: { ...DEFAULT_COMPANY_INFO, ...res.data } });
        return res.data;
      }
      return get().companyInfo;
    } catch (err: unknown) {
      console.warn("Dùng thông tin doanh nghiệp mặc định:", err);
      return get().companyInfo;
    }
  },

  updateCompanyInfo: async (info: Partial<CompanyInfo>) => {
    try {
      const updated = { ...get().companyInfo, ...info };
      const res = await api.put("/api/system-settings/company-info", updated);
      if (res.status === 200) {
        set({ companyInfo: updated });
        return true;
      }
      return false;
    } catch (err: unknown) {
      console.error("Lỗi cập nhật thông tin doanh nghiệp:", err);
      return false;
    }
  },

  fetchShippingConfig: async () => {
    try {
      const res = await api.get<ShippingConfig>("/api/system-settings/shipping-config");
      if (res.status === 200 && res.data) {
        set({ shippingConfig: { ...DEFAULT_SHIPPING_CONFIG, ...res.data } });
        return res.data;
      }
      return get().shippingConfig;
    } catch (err: unknown) {
      console.warn("Dùng cấu hình vận chuyển mặc định:", err);
      return get().shippingConfig;
    }
  },

  updateShippingConfig: async (config: Partial<ShippingConfig>) => {
    try {
      const updated = { ...get().shippingConfig, ...config };
      const res = await api.put("/api/system-settings/shipping-config", updated);
      if (res.status === 200) {
        set({ shippingConfig: updated });
        return true;
      }
      return false;
    } catch (err: unknown) {
      console.error("Lỗi cập nhật cấu hình vận chuyển:", err);
      return false;
    }
  },
}));

// Tự động lắng nghe sự kiện khôi phục kết nối để nạp lại cài đặt và thông báo hệ thống
if (typeof window !== "undefined") {
  window.addEventListener("app:reconnected", () => {
    useSettingStore.getState().fetchAnnouncements();
    useSettingStore.getState().fetchCompanyInfo();
    useSettingStore.getState().fetchShippingConfig();
  });
  window.addEventListener("online", () => {
    useSettingStore.getState().fetchAnnouncements();
    useSettingStore.getState().fetchCompanyInfo();
    useSettingStore.getState().fetchShippingConfig();
  });
}

export default useSettingStore;
