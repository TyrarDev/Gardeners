"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  LocateFixed,
  MapPin,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Sprout,
  Sun,
  Thermometer,
  Wind,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import Select from "@/components/ui/Select";
import { toast } from "@/components/ui/Toast";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  buildFallbackWeather,
  fetchCityWeather,
  generateGardenAdvisory,
  getCurrentSeasonSummary,
  getSeasonalSeedRecommendations,
  LiveWeatherData,
  resolveCoordsDisplayName,
  SeasonalSeedRecommendation,
  VIETNAM_CITIES,
  VietnamCityOption,
  WeatherConditionKind,
} from "@/lib/weatherAdvisor";

const CITY_STORAGE_PREFIX = "gardeners_weather_city_id_";
const GPS_STORAGE_PREFIX = "gardeners_weather_gps_city_";
const WEATHER_SYNC_EVENT = "gardeners:weather-city-changed";

function normalizeVi(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase();
}

interface WeatherSeasonalAdvisorProps {
  variant?: "home" | "garden";
  activeCropNames?: string[];
  onQuickPlantSeed?: (seed: SeasonalSeedRecommendation) => void;
  onSelectProductKeyword?: (keyword: string) => void;
}

function WeatherIcon({
  kind,
  className = "w-7 h-7",
}: {
  kind: WeatherConditionKind;
  className?: string;
}) {
  switch (kind) {
    case "sunny":
      return <Sun className={`${className} text-amber-500`} />;
    case "partly-cloudy":
      return <CloudSun className={`${className} text-amber-500`} />;
    case "cloudy":
      return <Cloud className={`${className} text-slate-500 dark:text-slate-300`} />;
    case "fog":
      return <CloudFog className={`${className} text-slate-400`} />;
    case "rain":
      return <CloudRain className={`${className} text-sky-500`} />;
    case "heavy-rain":
      return <CloudRain className={`${className} text-blue-600 dark:text-blue-400`} />;
    case "storm":
      return <CloudLightning className={`${className} text-violet-500`} />;
    default:
      return <CloudSun className={`${className} text-amber-500`} />;
  }
}

export default function WeatherSeasonalAdvisor({
  variant = "garden",
  activeCropNames = [],
  onQuickPlantSeed,
  onSelectProductKeyword,
}: WeatherSeasonalAdvisorProps) {
  const { isAuthenticated, user } = useAuthStore();
  const userId = user?.id || "";
  const cityStorageKey = userId ? `${CITY_STORAGE_PREFIX}${userId}` : "";
  const gpsStorageKey = userId ? `${GPS_STORAGE_PREFIX}${userId}` : "";

  const [gpsCity, setGpsCity] = useState<VietnamCityOption | null>(null);
  const defaultCity = useMemo(
    () => VIETNAM_CITIES.find((c) => c.id === "hcm") || VIETNAM_CITIES[0],
    []
  );
  const [selectedCityId, setSelectedCityId] = useState<string>(defaultCity.id);
  const [weather, setWeather] = useState<LiveWeatherData>(() =>
    buildFallbackWeather(defaultCity)
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [locating, setLocating] = useState<boolean>(false);
  const [currentMonth, setCurrentMonth] = useState<number>(11);

  const allCityOptions = useMemo(() => {
    return gpsCity ? [gpsCity, ...VIETNAM_CITIES] : VIETNAM_CITIES;
  }, [gpsCity]);

  const activeCity = useMemo(() => {
    return allCityOptions.find((c) => c.id === selectedCityId) || defaultCity;
  }, [allCityOptions, selectedCityId, defaultCity]);

  const loadWeather = useCallback(async (city: VietnamCityOption, force = false) => {
    setLoading(true);
    try {
      const data = await fetchCityWeather(city, force);
      setWeather(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const detectBrowserGps = useCallback(
    (silent = false) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        if (!silent) {
          toast.error("Không hỗ trợ GPS", "Trình duyệt của bạn không hỗ trợ định vị vị trí.");
        }
        return;
      }
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = Math.round(pos.coords.latitude * 10000) / 10000;
          const lon = Math.round(pos.coords.longitude * 10000) / 10000;
          const customCity = await resolveCoordsDisplayName(lat, lon);

          setGpsCity(customCity);
          setSelectedCityId("gps");
          try {
            if (gpsStorageKey && cityStorageKey) {
              localStorage.setItem(gpsStorageKey, JSON.stringify(customCity));
              localStorage.setItem(cityStorageKey, "gps");
              window.dispatchEvent(
                new CustomEvent(WEATHER_SYNC_EVENT, {
                  detail: { userId, cityId: "gps", gps: customCity },
                })
              );
            }
          } catch {}
          await loadWeather(customCity, true);
          setLocating(false);
          if (!silent) {
            toast.success(
              "Đã định vị khu vườn",
              `Đã cập nhật thời tiết thực tế tại ${customCity.name}.`
            );
          }
        },
        () => {
          setLocating(false);
          if (!silent) {
            toast.warning(
              "Chưa cấp quyền vị trí",
              "Bạn có thể gõ tìm & chọn trực tiếp Tỉnh/Thành (VD: Cần Thơ) ở ô bên cạnh."
            );
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 5 * 60 * 1000,
        }
      );
    },
    [loadWeather, cityStorageKey, gpsStorageKey, userId]
  );

  // Khôi phục tỉnh/thành đã lưu riêng theo từng tài khoản người dùng đang đăng nhập
  useEffect(() => {
    if (!isAuthenticated || !userId) return;

    setCurrentMonth(new Date().getMonth() + 1);
    setGpsCity(null);
    let hasSavedChoice = false;

    try {
      const savedGps = gpsStorageKey ? localStorage.getItem(gpsStorageKey) : null;
      let parsedGps: VietnamCityOption | null = null;
      if (savedGps) {
        parsedGps = JSON.parse(savedGps) as VietnamCityOption;
        setGpsCity(parsedGps);
      }
      const savedId = cityStorageKey ? localStorage.getItem(cityStorageKey) : null;
      if (savedId) {
        if (savedId === "gps" && parsedGps) {
          setSelectedCityId("gps");
          hasSavedChoice = true;
        } else if (VIETNAM_CITIES.some((c) => c.id === savedId)) {
          setSelectedCityId(savedId);
          hasSavedChoice = true;
        }
      }
    } catch {}

    // Nếu tài khoản này chưa từng chọn tỉnh/thành, ưu tiên khớp từ địa chỉ hồ sơ cá nhân trước khi định vị GPS
    if (!hasSavedChoice && user?.address) {
      const normAddr = normalizeVi(user.address);
      const matchedFromAddress = VIETNAM_CITIES.find((c) =>
        normAddr.includes(normalizeVi(c.name.replace(/^(TP\.|Tỉnh)\s+/i, "")))
      );
      if (matchedFromAddress) {
        setSelectedCityId(matchedFromAddress.id);
        hasSavedChoice = true;
        try {
          if (cityStorageKey) localStorage.setItem(cityStorageKey, matchedFromAddress.id);
        } catch {}
      }
    }

    if (!hasSavedChoice) {
      detectBrowserGps(true);
    }

    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<{
        userId?: string;
        cityId: string;
        gps?: VietnamCityOption | null;
      }>;
      if (custom.detail?.userId && custom.detail.userId !== userId) return;
      if (custom.detail?.gps) setGpsCity(custom.detail.gps);
      if (custom.detail?.cityId) setSelectedCityId(custom.detail.cityId);
    };
    window.addEventListener(WEATHER_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(WEATHER_SYNC_EVENT, handleSync);
  }, [isAuthenticated, userId, user?.address, cityStorageKey, gpsStorageKey, detectBrowserGps]);

  useEffect(() => {
    if (!isAuthenticated || !userId) return;
    loadWeather(activeCity, false);
  }, [isAuthenticated, userId, activeCity, loadWeather]);

  const handleChangeCity = (nextId: string) => {
    setSelectedCityId(nextId);
    try {
      if (cityStorageKey) {
        localStorage.setItem(cityStorageKey, nextId);
        window.dispatchEvent(
          new CustomEvent(WEATHER_SYNC_EVENT, {
            detail: { userId, cityId: nextId, gps: gpsCity },
          })
        );
      }
    } catch {}
  };

  const handleDetectGps = () => {
    detectBrowserGps(false);
  };

  const advisory = useMemo(
    () => generateGardenAdvisory(weather, activeCropNames),
    [weather, activeCropNames]
  );

  const seasonSummary = useMemo(
    () => getCurrentSeasonSummary(currentMonth, weather.region),
    [currentMonth, weather.region]
  );

  const recommendedSeeds = useMemo(
    () => getSeasonalSeedRecommendations(currentMonth, weather.region, weather.temperature),
    [currentMonth, weather.region, weather.temperature]
  );

  const severityStyles = {
    good: {
      box: "bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/60",
      badge: "bg-emerald-600 text-white",
      title: "text-emerald-950 dark:text-emerald-100",
    },
    alert: {
      box: "bg-amber-50/80 dark:bg-amber-950/25 border-amber-200/90 dark:border-amber-800/60",
      badge: "bg-amber-600 text-white",
      title: "text-amber-950 dark:text-amber-100",
    },
    warning: {
      box: "bg-sky-50/80 dark:bg-sky-950/25 border-sky-200/90 dark:border-sky-800/60",
      badge: "bg-sky-600 text-white",
      title: "text-sky-950 dark:text-sky-100",
    },
    info: {
      box: "bg-indigo-50/80 dark:bg-indigo-950/25 border-indigo-200/90 dark:border-indigo-800/60",
      badge: "bg-indigo-600 text-white",
      title: "text-indigo-950 dark:text-indigo-100",
    },
  }[advisory.severity];

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-xs overflow-hidden">
      {/* 1. HEADER & CHỌN TỈNH/THÀNH */}
      <div className="p-5 sm:p-6 border-b border-zinc-100 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-emerald-50/50 via-white to-sky-50/40 dark:from-emerald-950/20 dark:via-zinc-900 dark:to-sky-950/15">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Sparkles className="w-3 h-3" />
              <span>Khu vườn của {user.fullName}</span>
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {weather.isFallback
                ? "Dữ liệu khí hậu tiêu chuẩn"
                : `Open-Meteo Live • Cập nhật ${weather.updatedAt}`}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
            Cảnh báo Tưới cây & Lịch Gieo hạt {seasonSummary.monthLabel}
          </h3>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <div className="w-full sm:w-56">
            <Select
              value={selectedCityId}
              onChange={(val) => handleChangeCity(String(val))}
              options={allCityOptions.map((c) => ({
                value: c.id,
                label: c.name,
                subLabel: c.regionLabel,
              }))}
              size="sm"
              searchable={true}
            />
          </div>

          <button
            type="button"
            onClick={handleDetectGps}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-300 border border-zinc-200/80 dark:border-zinc-700 transition-colors cursor-pointer disabled:opacity-60"
            title="Lấy thời tiết chính xác theo tọa độ GPS hiện tại"
          >
            <LocateFixed className={`w-3.5 h-3.5 ${locating ? "animate-spin text-emerald-600" : ""}`} />
            <span>{locating ? "Đang định vị..." : "Vị trí của tôi"}</span>
          </button>

          <button
            type="button"
            onClick={() => loadWeather(activeCity, true)}
            disabled={loading}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-zinc-700 transition-colors cursor-pointer disabled:opacity-60"
            title="Làm mới dữ liệu thời tiết"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* 2. KHỐI THỜI TIẾT HIỆN TẠI & KHUYẾN NGHỊ TƯỚI CÂY */}
      <div className="p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Cột trái: Thông số thời tiết + Dự báo 4 ngày */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-50/90 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/80 flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-600 dark:text-zinc-300">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{weather.cityName}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300">
                    {weather.regionLabel}
                  </span>
                </div>

                <div className="flex items-baseline gap-2.5 mt-2">
                  <span className="text-4xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                    {Math.round(weather.temperature)}°C
                  </span>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Cảm giác {weather.apparentTemperature}°C
                  </span>
                </div>
                <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-1">
                  {weather.conditionLabel}
                </p>
              </div>

              <div className="w-14 h-14 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700 flex items-center justify-center shadow-2xs shrink-0">
                <WeatherIcon kind={weather.conditionKind} className="w-8 h-8" />
              </div>
            </div>

            {/* 4 chỉ số vi khí hậu vườn */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-white dark:bg-zinc-900/90 border border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 whitespace-nowrap">
                  <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span>Độ ẩm</span>
                </div>
                <p className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                  {weather.humidity}%
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-zinc-900/90 border border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 whitespace-nowrap">
                  <CloudRain className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>Khả năng mưa</span>
                </div>
                <p className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                  {weather.rainProbabilityToday}%
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-zinc-900/90 border border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 whitespace-nowrap">
                  <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Chỉ số UV</span>
                </div>
                <p className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                  {weather.uvIndex}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-zinc-900/90 border border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-zinc-500 whitespace-nowrap">
                  <Wind className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                  <span>Sức gió</span>
                </div>
                <p className="text-sm font-extrabold text-zinc-900 dark:text-zinc-100">
                  {weather.windSpeed} km/h
                </p>
              </div>
            </div>

            {/* Dự báo 4 ngày tới */}
            <div className="pt-2 border-t border-zinc-200/70 dark:border-zinc-700/70 grid grid-cols-4 gap-2">
              {weather.daily.map((d) => (
                <div
                  key={d.date}
                  className="p-2 rounded-xl bg-white/80 dark:bg-zinc-900/70 border border-zinc-200/50 dark:border-zinc-800 text-center space-y-1"
                >
                  <p className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 truncate">
                    {d.dayLabel}
                  </p>
                  <div className="flex justify-center">
                    <WeatherIcon kind={d.conditionKind} className="w-4 h-4" />
                  </div>
                  <p className="text-[11px] font-extrabold text-zinc-800 dark:text-zinc-200">
                    {d.tempMax}° / <span className="text-zinc-400 font-semibold">{d.tempMin}°</span>
                  </p>
                  <p className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold">
                    💧 {d.rainProb}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Cột phải: Cảnh báo tưới nước & Phòng ngừa nấm bệnh */}
          <div
            className={`lg:col-span-7 p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${severityStyles.box}`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-2xs ${severityStyles.badge}`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>{advisory.wateringActionBadge}</span>
                </span>

                {activeCropNames.length > 0 && (
                  <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 bg-white/80 dark:bg-zinc-900/80 px-2.5 py-1 rounded-full border border-zinc-200/70 dark:border-zinc-700">
                    Đang phân tích cho {activeCropNames.length} cây trong vườn
                  </span>
                )}
              </div>

              <h4 className={`text-sm sm:text-base font-extrabold leading-snug ${severityStyles.title}`}>
                {advisory.headline}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-white/90 dark:bg-zinc-900/85 border border-zinc-200/70 dark:border-zinc-800 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5" />
                    <span>Khung giờ tưới khuyến nghị</span>
                  </p>
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                    {advisory.wateringSchedule}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-white/90 dark:bg-zinc-900/85 border border-zinc-200/70 dark:border-zinc-800 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>{advisory.diseaseRiskTitle}</span>
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {advisory.diseaseAdvice}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-200/60 dark:border-zinc-700/60">
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Hướng dẫn thao tác chăm vườn hôm nay:
              </p>
              <ul className="space-y-1.5">
                {advisory.bullets.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 3. GỢI Ý HẠT GIỐNG HỢP MÙA VỤ TRONG THÁNG HIỆN TẠI */}
        <div className="pt-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Calendar className="w-3.5 h-3.5" />
                <span>{seasonSummary.seasonTitle}</span>
              </div>
              <h4 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100 mt-0.5">
                Hạt giống dễ nảy mầm nhất trong {seasonSummary.monthLabel} tại {weather.cityName}
              </h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {seasonSummary.seasonNote}
              </p>
            </div>

            {variant === "home" && (
              <Link
                href="/profile?tab=my_garden"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0"
              >
                <Sprout className="w-4 h-4" />
                <span>Mở Khu vườn & Lịch tưới của tôi →</span>
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedSeeds.slice(0, 3).map((seed) => (
              <div
                key={seed.id}
                className="group rounded-2xl bg-slate-50/70 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/50 p-3.5 flex flex-col justify-between gap-3 transition-all hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={seed.imageUrl}
                      alt={seed.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 border border-zinc-200 dark:border-zinc-700 bg-zinc-100"
                    />
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {seed.sproutRateLabel}
                      </span>
                      <h5 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate mt-1">
                        {seed.name}
                      </h5>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {seed.category} • Độ khó: {seed.difficulty}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-xl bg-white dark:bg-zinc-900/80 border border-zinc-200/60 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300">
                    <span className="inline-flex items-center gap-1">
                      <Sprout className="w-3 h-3 text-emerald-500" />
                      Nảy mầm {seed.sproutDays} ngày
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Thermometer className="w-3 h-3 text-amber-500" />
                      {seed.idealTemp}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {seed.reason}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {variant === "garden" && onQuickPlantSeed ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onQuickPlantSeed(seed)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span>Gieo vào vườn</span>
                      </button>
                      <Link
                        href={`/products?search=${encodeURIComponent(seed.searchKeyword)}`}
                        className="px-2.5 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                        title="Tìm mua hạt giống này tại cửa hàng"
                      >
                        Mua hạt
                      </Link>
                    </>
                  ) : (
                    <>
                      {onSelectProductKeyword ? (
                        <button
                          type="button"
                          onClick={() => onSelectProductKeyword(seed.searchKeyword)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                          <span>Xem hạt giống</span>
                        </button>
                      ) : (
                        <Link
                          href={`/products?search=${encodeURIComponent(seed.searchKeyword)}`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Xem hạt giống</span>
                        </Link>
                      )}
                      <Link
                        href="/profile?tab=my_garden"
                        className="px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold transition-colors"
                        title="Theo dõi chu kỳ gieo hạt trong Khu vườn cá nhân"
                      >
                        Lập lịch
                      </Link>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
