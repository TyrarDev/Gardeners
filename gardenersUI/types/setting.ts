export interface SystemSetting {
  key: string;
  value: string;
}

export type AnnouncementList = string[];

export interface CompanyInfo {
  brandName: string;
  brandTagline: string;
  description: string;
  address: string;
  hotline: string;
  hotlineHours?: string;
  email: string;
  openingHours: string;
}

export interface ShippingConfig {
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingSurcharge: number;
  defaultDiscountPercent: number;
}

export interface SettingStore {
  announcements: string[];
  companyInfo: CompanyInfo;
  shippingConfig: ShippingConfig;
  loading: boolean;
  error: string | null;
  fetchAnnouncements: () => Promise<string[]>;
  fetchCompanyInfo: () => Promise<CompanyInfo>;
  updateCompanyInfo: (info: Partial<CompanyInfo>) => Promise<boolean>;
  fetchShippingConfig: () => Promise<ShippingConfig>;
  updateShippingConfig: (config: Partial<ShippingConfig>) => Promise<boolean>;
}
