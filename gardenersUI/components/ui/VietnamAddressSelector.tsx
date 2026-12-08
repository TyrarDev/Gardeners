"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  MapPin,
  Building2,
  Navigation,
  Lock,
  ChevronDown,
  Loader2,
  Check,
  Search,
  Sparkles,
  Home,
} from "lucide-react";
import Select from "./Select";

export interface ProvinceV2 {
  name: string;
  code: number;
  division_type: string;
  codename: string;
  phone_code: number;
  wards?: WardV2[];
}

export interface WardV2 {
  name: string;
  code: number;
  division_type: string;
  codename: string;
  province_code: number;
}

export interface DistrictItem {
  name: string;
  code: number;
  division_type: string;
  codename: string;
  province_code: number;
}

export interface AddressData {
  province: string;
  provinceCode?: number;
  district: string;
  districtCode?: number;
  ward: string;
  wardCode?: number;
  streetAddress: string;
  fullAddress: string;
}

export interface VietnamAddressSelectorProps {
  value?: Partial<AddressData>;
  onChange: (data: AddressData) => void;
  showStreetInput?: boolean;
  streetPlaceholder?: string;
  disabled?: boolean;
  className?: string;
}

// Base URL from environment (.env)
const PROVINCES_API_BASE =
  process.env.NEXT_PUBLIC_PROVINCES_API_URL || "https://provinces.open-api.vn/api";

// In-memory cache to prevent redundant network calls
const cache = {
  provinces: null as ProvinceV2[] | null,
  provinceWards: new Map<number, WardV2[]>(),
  provinceDistricts: new Map<number, DistrictItem[]>(),
};

// Fallback provinces in case the external API is unreachable
const FALLBACK_PROVINCES: ProvinceV2[] = [
  { name: "Thành phố Hồ Chí Minh", code: 79, division_type: "thành phố trung ương", codename: "ho_chi_minh", phone_code: 28 },
  { name: "Thành phố Hà Nội", code: 1, division_type: "thành phố trung ương", codename: "ha_noi", phone_code: 24 },
  { name: "Thành phố Đà Nẵng", code: 48, division_type: "thành phố trung ương", codename: "da_nang", phone_code: 236 },
  { name: "Tỉnh Lâm Đồng", code: 68, division_type: "tỉnh", codename: "lam_dong", phone_code: 263 },
  { name: "Thành phố Cần Thơ", code: 92, division_type: "thành phố trung ương", codename: "can_tho", phone_code: 292 },
  { name: "Thành phố Hải Phòng", code: 31, division_type: "thành phố trung ương", codename: "hai_phong", phone_code: 225 },
  { name: "Tỉnh An Giang", code: 89, division_type: "tỉnh", codename: "an_giang", phone_code: 296 },
  { name: "Tỉnh Đắk Lắk", code: 66, division_type: "tỉnh", codename: "dak_lak", phone_code: 262 },
];

export const VietnamAddressSelector: React.FC<VietnamAddressSelectorProps> = ({
  value,
  onChange,
  showStreetInput = true,
  streetPlaceholder = "Số nhà, tên đường, tòa nhà...",
  disabled = false,
  className = "",
}) => {
  // State for raw data
  const [provinces, setProvinces] = useState<ProvinceV2[]>([]);
  const [districts, setDistricts] = useState<DistrictItem[]>([]);
  const [wards, setWards] = useState<WardV2[]>([]);

  // Selected values
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<number | null>(null);
  const [selectedDistrictCode, setSelectedDistrictCode] = useState<number | null>(null);
  const [selectedWardCode, setSelectedWardCode] = useState<number | null>(null);

  const [provinceName, setProvinceName] = useState<string>(value?.province || "");
  const [districtName, setDistrictName] = useState<string>(value?.district || "");
  const [wardName, setWardName] = useState<string>(value?.ward || "");
  const [streetAddress, setStreetAddress] = useState<string>(value?.streetAddress || "");

  // Loading states
  const [isLoadingProvinces, setIsLoadingProvinces] = useState<boolean>(false);
  const [isLoadingDistricts, setIsLoadingDistricts] = useState<boolean>(false);
  const [isLoadingWards, setIsLoadingWards] = useState<boolean>(false);

  // Normalize administrative unit names for reliable matching (e.g. "TP. Hồ Chí Minh" vs "Thành phố Hồ Chí Minh")
  const normalizeAdminName = (raw: string) =>
    raw
      .toLowerCase()
      .replace(/^(thành phố|tp\.?|tỉnh|quận|q\.?|huyện|h\.?|thị xã|tx\.?|phường|p\.?|xã|x\.?|thị trấn|tt\.?)\s+/i, "")
      .replace(/\s+/g, " ")
      .trim();

  const findMatchingAdminItem = <T extends { name: string }>(items: T[], targetName: string): T | undefined => {
    const cleanTarget = targetName.trim().toLowerCase();
    if (!cleanTarget) return undefined;
    const normTarget = normalizeAdminName(targetName);
    return (
      items.find((item) => item.name.toLowerCase() === cleanTarget) ||
      items.find((item) => normalizeAdminName(item.name) === normTarget) ||
      items.find(
        (item) =>
          item.name.toLowerCase().includes(cleanTarget) ||
          (normTarget.length > 0 && normalizeAdminName(item.name).includes(normTarget))
      )
    );
  };

  // Sync external value updates
  useEffect(() => {
    if (value?.province !== undefined && value.province !== provinceName) {
      setProvinceName(value.province);
    }
    if (value?.district !== undefined && value.district !== districtName) {
      setDistrictName(value.district);
    }
    if (value?.ward !== undefined && value.ward !== wardName) {
      setWardName(value.ward);
    }
    if (value?.streetAddress !== undefined && value.streetAddress !== streetAddress) {
      setStreetAddress(value.streetAddress);
    }
  }, [value?.province, value?.district, value?.ward, value?.streetAddress]);

  // 1. Fetch Provinces from API v2 (Sau sáp nhập 07/2025)
  useEffect(() => {
    let isMounted = true;
    const fetchProvinces = async () => {
      if (cache.provinces && cache.provinces.length > 0) {
        setProvinces(cache.provinces);
        return;
      }

      setIsLoadingProvinces(true);
      try {
        const res = await fetch(`${PROVINCES_API_BASE}/v2/p/`);
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        const data: ProvinceV2[] = await res.json();
        if (isMounted && Array.isArray(data) && data.length > 0) {
          cache.provinces = data;
          setProvinces(data);
        }
      } catch (err) {
        console.warn("Lỗi tải danh mục Tỉnh/Thành từ open-api v2, dùng dữ liệu dự phòng:", err);
        if (isMounted) {
          cache.provinces = FALLBACK_PROVINCES;
          setProvinces(FALLBACK_PROVINCES);
        }
      } finally {
        if (isMounted) setIsLoadingProvinces(false);
      }
    };

    fetchProvinces();
    return () => {
      isMounted = false;
    };
  }, []);

  // Sync province code whenever provinces load or provinceName changes
  useEffect(() => {
    if (!provinceName) {
      if (selectedProvinceCode !== null) setSelectedProvinceCode(null);
      return;
    }
    if (provinces.length > 0) {
      const found = findMatchingAdminItem(provinces, provinceName);
      if (found && found.code !== selectedProvinceCode) {
        setSelectedProvinceCode(found.code);
      }
    }
  }, [provinces, provinceName]);

  // Sync district code whenever districts load or districtName changes
  useEffect(() => {
    if (!districtName) {
      if (selectedDistrictCode !== null) setSelectedDistrictCode(null);
      return;
    }
    if (districts.length > 0) {
      const found = findMatchingAdminItem(districts, districtName);
      if (found && found.code !== selectedDistrictCode) {
        setSelectedDistrictCode(found.code);
      }
    }
  }, [districts, districtName]);

  // Sync ward code whenever wards load or wardName changes
  useEffect(() => {
    if (!wardName) {
      if (selectedWardCode !== null) setSelectedWardCode(null);
      return;
    }
    if (wards.length > 0) {
      const found = findMatchingAdminItem(wards, wardName);
      if (found && found.code !== selectedWardCode) {
        setSelectedWardCode(found.code);
      }
    }
  }, [wards, wardName]);

  // 2. When Province is chosen -> Fetch Districts & Wards (Unlock District & Ward)
  useEffect(() => {
    if (!selectedProvinceCode) {
      setDistricts([]);
      setWards([]);
      return;
    }

    let isMounted = true;

    // Fetch Districts (Level 2)
    const fetchDistricts = async () => {
      if (cache.provinceDistricts.has(selectedProvinceCode)) {
        setDistricts(cache.provinceDistricts.get(selectedProvinceCode)!);
        return;
      }

      setIsLoadingDistricts(true);
      try {
        const res = await fetch(
          `${PROVINCES_API_BASE}/v1/p/${selectedProvinceCode}?depth=2`
        );
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.districts && Array.isArray(data.districts)) {
            cache.provinceDistricts.set(selectedProvinceCode, data.districts);
            setDistricts(data.districts);
          }
        }
      } catch (err) {
        console.warn("Lỗi tải Quận/Huyện:", err);
      } finally {
        if (isMounted) setIsLoadingDistricts(false);
      }
    };

    // Fetch Wards from API v2 (Level 3 - Post 2025 merger)
    const fetchWards = async () => {
      if (cache.provinceWards.has(selectedProvinceCode)) {
        setWards(cache.provinceWards.get(selectedProvinceCode)!);
        return;
      }

      setIsLoadingWards(true);
      try {
        const res = await fetch(
          `${PROVINCES_API_BASE}/v2/p/${selectedProvinceCode}?depth=2`
        );
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.wards && Array.isArray(data.wards)) {
            cache.provinceWards.set(selectedProvinceCode, data.wards);
            setWards(data.wards);
          }
        }
      } catch (err) {
        console.warn("Lỗi tải Phường/Xã từ v2:", err);
      } finally {
        if (isMounted) setIsLoadingWards(false);
      }
    };

    fetchDistricts();
    fetchWards();

    return () => {
      isMounted = false;
    };
  }, [selectedProvinceCode]);

  // Trigger onChange with composite full address
  const emitAddressUpdate = (
    pName: string,
    dName: string,
    wName: string,
    sAddr: string,
    pCode?: number,
    dCode?: number,
    wCode?: number
  ) => {
    const parts = [sAddr, wName, dName, pName].filter(Boolean);
    const full = parts.join(", ");

    onChange({
      province: pName,
      provinceCode: pCode,
      district: dName,
      districtCode: dCode,
      ward: wName,
      wardCode: wCode,
      streetAddress: sAddr,
      fullAddress: full,
    });
  };

  // Memoized Select Options for modern Select component
  const provinceOptions = useMemo(() => {
    return provinces.map((p) => ({
      value: p.code,
      label: p.name,
      subLabel: p.division_type,
    }));
  }, [provinces]);

  const districtOptions = useMemo(() => {
    return districts.map((d) => ({
      value: d.code,
      label: d.name,
      subLabel: d.division_type,
    }));
  }, [districts]);

  const wardOptions = useMemo(() => {
    return wards.map((w) => ({
      value: w.code,
      label: w.name,
      subLabel: w.division_type,
    }));
  }, [wards]);

  // Handler: Change Province
  const handleSelectProvince = (code: number) => {
    if (!code) {
      setSelectedProvinceCode(null);
      setSelectedDistrictCode(null);
      setSelectedWardCode(null);
      setProvinceName("");
      setDistrictName("");
      setWardName("");
      emitAddressUpdate("", "", "", streetAddress);
      return;
    }

    const prov = provinces.find((p) => p.code === code);
    const newPName = prov ? prov.name : "";

    setSelectedProvinceCode(code);
    setProvinceName(newPName);

    // Reset subsequent locked levels
    setSelectedDistrictCode(null);
    setSelectedWardCode(null);
    setDistrictName("");
    setWardName("");

    emitAddressUpdate(newPName, "", "", streetAddress, code, undefined, undefined);
  };

  // Handler: Change District
  const handleSelectDistrict = (code: number) => {
    if (!code) {
      setSelectedDistrictCode(null);
      setSelectedWardCode(null);
      setDistrictName("");
      setWardName("");
      emitAddressUpdate(provinceName, "", "", streetAddress, selectedProvinceCode || undefined);
      return;
    }

    const dist = districts.find((d) => d.code === code);
    const newDName = dist ? dist.name : "";

    setSelectedDistrictCode(code);
    setDistrictName(newDName);

    // Reset ward when district changes
    setSelectedWardCode(null);
    setWardName("");

    emitAddressUpdate(
      provinceName,
      newDName,
      "",
      streetAddress,
      selectedProvinceCode || undefined,
      code
    );
  };

  // Handler: Change Ward
  const handleSelectWard = (code: number) => {
    if (!code) {
      setSelectedWardCode(null);
      setWardName("");
      emitAddressUpdate(
        provinceName,
        districtName,
        "",
        streetAddress,
        selectedProvinceCode || undefined,
        selectedDistrictCode || undefined
      );
      return;
    }

    const w = wards.find((item) => item.code === code);
    const newWName = w ? w.name : "";

    setSelectedWardCode(code);
    setWardName(newWName);

    emitAddressUpdate(
      provinceName,
      districtName,
      newWName,
      streetAddress,
      selectedProvinceCode || undefined,
      selectedDistrictCode || undefined,
      code
    );
  };

  // Handler: Change Street Address
  const handleStreetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setStreetAddress(val);
    emitAddressUpdate(
      provinceName,
      districtName,
      wardName,
      val,
      selectedProvinceCode || undefined,
      selectedDistrictCode || undefined,
      selectedWardCode || undefined
    );
  };

  const isDistrictUnlocked = Boolean(selectedProvinceCode && provinceName);
  const isWardUnlocked = Boolean(isDistrictUnlocked && (selectedDistrictCode || districtName));

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Title & Administrative Header */}
      <div className="flex items-center justify-between text-[11px] text-zinc-500 pb-1">
        <span className="flex items-center gap-1.5 font-medium">
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          <span>Địa chỉ hành chính</span>
        </span>
      </div>

      {/* 3-tier Modern Selectors Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* ========================================================= */}
        {/* 1. TỈNH / THÀNH PHỐ */}
        {/* ========================================================= */}
        <Select<number>
          label="Tỉnh / Thành phố"
          required
          placeholder="-- Chọn Tỉnh / Thành phố --"
          searchPlaceholder="Tìm tỉnh, thành phố..."
          searchable
          loading={isLoadingProvinces}
          loadingText="Đang tải tỉnh thành..."
          disabled={disabled}
          value={selectedProvinceCode}
          options={provinceOptions}
          onChange={handleSelectProvince}
        />

        {/* ========================================================= */}
        {/* 2. QUẬN / HUYỆN (Mở khóa sau khi chọn Tỉnh) */}
        {/* ========================================================= */}
        <Select<number>
          label="Quận / Huyện"
          required
          placeholder={
            !isDistrictUnlocked
              ? "-- Chọn Tỉnh trước --"
              : isLoadingDistricts
              ? "Đang tải quận huyện..."
              : "-- Chọn Quận / Huyện --"
          }
          searchPlaceholder="Tìm quận, huyện..."
          searchable
          loading={isLoadingDistricts}
          loadingText="Đang tải quận huyện..."
          locked={!isDistrictUnlocked}
          lockedText="Khóa"
          disabled={disabled}
          value={selectedDistrictCode}
          options={districtOptions}
          onChange={handleSelectDistrict}
        />

        {/* ========================================================= */}
        {/* 3. PHƯỜNG / XÃ (Mở khóa sau khi chọn Quận/Huyện) */}
        {/* ========================================================= */}
        <Select<number>
          label="Phường / Xã"
          required
          placeholder={
            !isWardUnlocked
              ? "-- Chọn Quận/Huyện trước --"
              : isLoadingWards
              ? "Đang tải phường xã..."
              : "-- Chọn Phường / Xã --"
          }
          searchPlaceholder="Tìm phường, xã..."
          searchable
          loading={isLoadingWards}
          loadingText="Đang tải phường xã..."
          locked={!isWardUnlocked}
          lockedText="Khóa"
          disabled={disabled}
          value={selectedWardCode}
          options={wardOptions}
          onChange={handleSelectWard}
        />
      </div>

      {/* 4. Optional Detailed Street Address Input */}
      {showStreetInput && (
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Địa chỉ cụ thể (Số nhà, tên đường, tòa nhà...) <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Home className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              required
              disabled={disabled}
              value={streetAddress}
              onChange={handleStreetChange}
              placeholder={streetPlaceholder}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50/70 dark:bg-zinc-800/80 text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all placeholder:text-zinc-400"
            />
          </div>
        </div>
      )}

      {/* Visual Live Address Preview */}
      {(provinceName || districtName || wardName || streetAddress) && (
        <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-500/20 text-xs flex items-start gap-2 text-emerald-900 dark:text-emerald-200 animate-in fade-in duration-150">
          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              Địa chỉ nhận hàng đầy đủ:{" "}
            </span>
            <span className="font-bold">
              {[streetAddress, wardName, districtName, provinceName]
                .filter(Boolean)
                .join(", ") || "Chưa nhập đầy đủ"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default VietnamAddressSelector;
