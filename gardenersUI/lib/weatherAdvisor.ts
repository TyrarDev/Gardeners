export type VietnamRegion = "north" | "central" | "highlands" | "south";

export interface VietnamCityOption {
  id: string;
  name: string;
  lat: number;
  lon: number;
  region: VietnamRegion;
  regionLabel: string;
}

export const VIETNAM_CITIES: VietnamCityOption[] = [
  // Đồng bằng sông Cửu Long & Nam Bộ
  { id: "cantho", name: "Cần Thơ", lat: 10.0452, lon: 105.7469, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "hcm", name: "TP. Hồ Chí Minh", lat: 10.8231, lon: 106.6297, region: "south", regionLabel: "Đông Nam Bộ" },
  { id: "angiang", name: "An Giang (Long Xuyên)", lat: 10.3864, lon: 105.4352, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "dongthap", name: "Đồng Tháp (Cao Lãnh)", lat: 10.4593, lon: 105.6329, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "vinhlong", name: "Vĩnh Long", lat: 10.2537, lon: 105.9722, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "haugiang", name: "Hậu Giang (Vị Thanh)", lat: 9.7845, lon: 105.4701, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "soctrang", name: "Sóc Trăng", lat: 9.6025, lon: 105.9739, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "baclieu", name: "Bạc Liêu", lat: 9.2941, lon: 105.7278, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "camau", name: "Cà Mau", lat: 9.1768, lon: 105.1524, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "kiengiang", name: "Kiên Giang (Rạch Giá)", lat: 10.0125, lon: 105.0809, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "tiengiang", name: "Tiền Giang (Mỹ Tho)", lat: 10.36, lon: 106.36, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "bentre", name: "Bến Tre", lat: 10.2434, lon: 106.3756, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "travinh", name: "Trà Vinh", lat: 9.9347, lon: 106.3453, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "longan", name: "Long An (Tân An)", lat: 10.5359, lon: 106.4137, region: "south", regionLabel: "Tây Nam Bộ" },
  { id: "binhduong", name: "Bình Dương (Thủ Dầu Một)", lat: 10.9804, lon: 106.6519, region: "south", regionLabel: "Đông Nam Bộ" },
  { id: "bienhoa", name: "Đồng Nai (Biên Hòa)", lat: 10.9574, lon: 106.8426, region: "south", regionLabel: "Đông Nam Bộ" },
  { id: "vungtau", name: "Bà Rịa - Vũng Tàu", lat: 10.346, lon: 107.0843, region: "south", regionLabel: "Đông Nam Bộ" },
  { id: "tayninh", name: "Tây Ninh", lat: 11.31, lon: 106.0983, region: "south", regionLabel: "Đông Nam Bộ" },
  { id: "binhphuoc", name: "Bình Phước (Đồng Xoài)", lat: 11.535, lon: 106.8832, region: "south", regionLabel: "Đông Nam Bộ" },

  // Tây Nguyên
  { id: "dalat", name: "Lâm Đồng (Đà Lạt)", lat: 11.9404, lon: 108.4583, region: "highlands", regionLabel: "Tây Nguyên" },
  { id: "bmt", name: "Đắk Lắk (Buôn Ma Thuột)", lat: 12.6667, lon: 108.05, region: "highlands", regionLabel: "Tây Nguyên" },
  { id: "daknong", name: "Đắk Nông (Gia Nghĩa)", lat: 12.0042, lon: 107.6907, region: "highlands", regionLabel: "Tây Nguyên" },
  { id: "gialai", name: "Gia Lai (Pleiku)", lat: 13.9833, lon: 108.0, region: "highlands", regionLabel: "Tây Nguyên" },
  { id: "kontum", name: "Kon Tum", lat: 14.3545, lon: 108.0076, region: "highlands", regionLabel: "Tây Nguyên" },

  // Miền Trung
  { id: "dn", name: "Đà Nẵng", lat: 16.0544, lon: 108.2022, region: "central", regionLabel: "Trung Bộ" },
  { id: "hue", name: "Thừa Thiên Huế", lat: 16.4637, lon: 107.5909, region: "central", regionLabel: "Bắc Trung Bộ" },
  { id: "nhatrang", name: "Khánh Hòa (Nha Trang)", lat: 12.2388, lon: 109.1967, region: "central", regionLabel: "Nam Trung Bộ" },
  { id: "binhthuan", name: "Bình Thuận (Phan Thiết)", lat: 10.9289, lon: 108.1021, region: "central", regionLabel: "Nam Trung Bộ" },
  { id: "ninhthuan", name: "Ninh Thuận (Phan Rang)", lat: 11.5643, lon: 108.9886, region: "central", regionLabel: "Nam Trung Bộ" },
  { id: "phuyen", name: "Phú Yên (Tuy Hòa)", lat: 13.0955, lon: 109.3209, region: "central", regionLabel: "Nam Trung Bộ" },
  { id: "binhdinh", name: "Bình Định (Quy Nhơn)", lat: 13.782, lon: 109.2197, region: "central", regionLabel: "Nam Trung Bộ" },
  { id: "quangngai", name: "Quảng Ngãi", lat: 15.1205, lon: 108.7923, region: "central", regionLabel: "Nam Trung Bộ" },
  { id: "quangnam", name: "Quảng Nam (Tam Kỳ)", lat: 15.5736, lon: 108.474, region: "central", regionLabel: "Trung Bộ" },
  { id: "quangtri", name: "Quảng Trị (Đông Hà)", lat: 16.8163, lon: 107.1003, region: "central", regionLabel: "Bắc Trung Bộ" },
  { id: "quangbinh", name: "Quảng Bình (Đồng Hới)", lat: 17.4689, lon: 106.6223, region: "central", regionLabel: "Bắc Trung Bộ" },
  { id: "hatinh", name: "Hà Tĩnh", lat: 18.3428, lon: 105.9057, region: "central", regionLabel: "Bắc Trung Bộ" },
  { id: "vinh", name: "Nghệ An (Vinh)", lat: 18.6796, lon: 105.6813, region: "central", regionLabel: "Bắc Trung Bộ" },
  { id: "thanhhoa", name: "Thanh Hóa", lat: 19.8067, lon: 105.7852, region: "central", regionLabel: "Bắc Trung Bộ" },

  // Miền Bắc
  { id: "hn", name: "Hà Nội", lat: 21.0285, lon: 105.8542, region: "north", regionLabel: "Đồng bằng sông Hồng" },
  { id: "haiphong", name: "Hải Phòng", lat: 20.8449, lon: 106.6881, region: "north", regionLabel: "Đông Bắc Bộ" },
  { id: "quangninh", name: "Quảng Ninh (Hạ Long)", lat: 20.9599, lon: 107.0425, region: "north", regionLabel: "Đông Bắc Bộ" },
  { id: "bacninh", name: "Bắc Ninh", lat: 21.1861, lon: 106.0763, region: "north", regionLabel: "Đồng bằng sông Hồng" },
  { id: "haiduong", name: "Hải Dương", lat: 20.9373, lon: 106.3146, region: "north", regionLabel: "Đồng bằng sông Hồng" },
  { id: "hungyen", name: "Hưng Yên", lat: 20.6464, lon: 106.0511, region: "north", regionLabel: "Đồng bằng sông Hồng" },
  { id: "namdinh", name: "Nam Định", lat: 20.4388, lon: 106.1621, region: "north", regionLabel: "Đồng bằng sông Hồng" },
  { id: "thaibinh", name: "Thái Bình", lat: 20.4463, lon: 106.3366, region: "north", regionLabel: "Đồng bằng sông Hồng" },
  { id: "ninhbinh", name: "Ninh Bình", lat: 20.2506, lon: 105.9745, region: "north", regionLabel: "Đồng bằng sông Hồng" },
  { id: "vinhphuc", name: "Vĩnh Phúc (Vĩnh Yên)", lat: 21.3089, lon: 105.6049, region: "north", regionLabel: "Đồng bằng sông Hồng" },
  { id: "thainguyen", name: "Thái Nguyên", lat: 21.5942, lon: 105.8482, region: "north", regionLabel: "Đông Bắc Bộ" },
  { id: "bacgiang", name: "Bắc Giang", lat: 21.2731, lon: 106.1946, region: "north", regionLabel: "Đông Bắc Bộ" },
  { id: "phutho", name: "Phú Thọ (Việt Trì)", lat: 21.3227, lon: 105.402, region: "north", regionLabel: "Đông Bắc Bộ" },
  { id: "laocai", name: "Lào Cai (Sa Pa)", lat: 22.4856, lon: 103.9707, region: "north", regionLabel: "Tây Bắc Bộ" },
  { id: "sonla", name: "Sơn La", lat: 21.3256, lon: 103.9188, region: "north", regionLabel: "Tây Bắc Bộ" },
  { id: "langsơn", name: "Lạng Sơn", lat: 21.8537, lon: 106.7615, region: "north", regionLabel: "Đông Bắc Bộ" },
];

export type WeatherConditionKind =
  | "sunny"
  | "partly-cloudy"
  | "cloudy"
  | "rain"
  | "heavy-rain"
  | "storm"
  | "fog";

export interface DailyForecastItem {
  date: string;
  dayLabel: string;
  tempMax: number;
  tempMin: number;
  rainProb: number;
  uvMax: number;
  weatherCode: number;
  conditionLabel: string;
  conditionKind: WeatherConditionKind;
}

export interface LiveWeatherData {
  cityId: string;
  cityName: string;
  region: VietnamRegion;
  regionLabel: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  rainProbabilityToday: number;
  windSpeed: number;
  uvIndex: number;
  weatherCode: number;
  conditionLabel: string;
  conditionKind: WeatherConditionKind;
  updatedAt: string;
  isFallback?: boolean;
  daily: DailyForecastItem[];
}

export type AdvisorySeverity = "good" | "warning" | "alert" | "info";

export interface GardenWeatherAdvisory {
  severity: AdvisorySeverity;
  headline: string;
  wateringSchedule: string;
   wateringActionBadge: string;
  diseaseRiskTitle: string;
  diseaseAdvice: string;
  bullets: string[];
}

export interface SeasonalSeedRecommendation {
  id: string;
  name: string;
  presetName: string;
  searchKeyword: string;
  category: string;
  imageUrl: string;
  sproutDays: number;
  harvestDays: number;
  sproutRateLabel: string;
  idealTemp: string;
  difficulty: "Rất dễ" | "Dễ" | "Trung bình";
  reason: string;
}

export function decodeWmoWeatherCode(code: number): {
  label: string;
  kind: WeatherConditionKind;
} {
  if (code === 0) return { label: "Trời quang, nắng đẹp", kind: "sunny" };
  if (code === 1 || code === 2) return { label: "Nắng nhẹ, ít mây", kind: "partly-cloudy" };
  if (code === 3) return { label: "Nhiều mây, trời dịu", kind: "cloudy" };
  if (code === 45 || code === 48) return { label: "Sương mù ẩm", kind: "fog" };
  if (code >= 51 && code <= 57) return { label: "Mưa phùn rải rác", kind: "rain" };
  if (code >= 61 && code <= 65) return { label: "Có mưa rào", kind: "rain" };
  if (code >= 66 && code <= 82) return { label: "Mưa rào lớn", kind: "heavy-rain" };
  if (code >= 95) return { label: "Mưa dông kèm gió giật", kind: "storm" };
  return { label: "Thời tiết ôn hòa", kind: "partly-cloudy" };
}

function formatDayLabel(dateStr: string, idx: number): string {
  if (idx === 0) return "Hôm nay";
  if (idx === 1) return "Ngày mai";
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    const weekday = dt.toLocaleDateString("vi-VN", { weekday: "short" });
    return `${weekday} (${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")})`;
  } catch {
    return dateStr;
  }
}

export function inferRegionFromCoords(lat: number, lon?: number): {
  region: VietnamRegion;
  regionLabel: string;
} {
  if (lat >= 19.5) return { region: "north", regionLabel: "Miền Bắc" };
  if (lat >= 14.5) return { region: "central", regionLabel: "Miền Trung" };
  if (lat >= 11.4 && lat <= 14.4 && (lon === undefined || lon <= 108.6)) {
    return { region: "highlands", regionLabel: "Tây Nguyên" };
  }
  if (lat >= 11.2 && lon !== undefined && lon > 108.6) {
    return { region: "central", regionLabel: "Nam Trung Bộ" };
  }
  if (lon !== undefined && lon < 106.5 && lat < 10.75) {
    return { region: "south", regionLabel: "Tây Nam Bộ" };
  }
  return { region: "south", regionLabel: "Nam Bộ" };
}

export function findNearestVietnamCity(lat: number, lon: number): VietnamCityOption {
  let best = VIETNAM_CITIES[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const c of VIETNAM_CITIES) {
    const dLat = c.lat - lat;
    const dLon = c.lon - lon;
    const dist = dLat * dLat + dLon * dLon;
    if (dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return best;
}

export async function resolveCoordsDisplayName(
  lat: number,
  lon: number
): Promise<VietnamCityOption> {
  const nearest = findNearestVietnamCity(lat, lon);
  const inferred = inferRegionFromCoords(lat, lon);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=vi`,
      { signal: controller.signal }
    );
    clearTimeout(timer);

    if (res.ok) {
      const json = await res.json();
      const locality = String(json?.locality || json?.city || "").trim();
      const province = String(json?.principalSubdivision || "")
        .replace(/^Thành phố\s+/i, "")
        .replace(/^Tỉnh\s+/i, "")
        .trim();

      const labelParts = [locality, province].filter(
        (v, idx, arr) => v && arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx
      );
      if (labelParts.length > 0) {
        return {
          id: "gps",
          name: labelParts.join(", "),
          lat,
          lon,
          region: nearest.region || inferred.region,
          regionLabel: nearest.regionLabel || inferred.regionLabel,
        };
      }
    }
  } catch {}

  return {
    id: "gps",
    name: `${nearest.name} (GPS)`,
    lat,
    lon,
    region: nearest.region,
    regionLabel: nearest.regionLabel,
  };
}

export function buildFallbackWeather(city: VietnamCityOption): LiveWeatherData {
  const month = new Date().getMonth() + 1;
  const isCoolNorth = city.region === "north" && (month >= 11 || month <= 3);
  const isHighland = city.region === "highlands";
  const baseTemp = isHighland ? 22 : isCoolNorth ? 21 : 31;
  const baseHum = isHighland ? 78 : isCoolNorth ? 74 : 76;

  const today = new Date();
  const daily: DailyForecastItem[] = [0, 1, 2, 3].map((offset) => {
    const dt = new Date(today.getTime() + offset * 86400000);
    const iso = dt.toISOString().slice(0, 10);
    return {
      date: iso,
      dayLabel: formatDayLabel(iso, offset),
      tempMax: baseTemp + (offset % 2 === 0 ? 2 : 1),
      tempMin: baseTemp - 6,
      rainProb: offset === 2 ? 45 : 25,
      uvMax: isCoolNorth ? 5 : 8,
      weatherCode: 2,
      conditionLabel: "Nắng nhẹ, ít mây",
      conditionKind: "partly-cloudy",
    };
  });

  return {
    cityId: city.id,
    cityName: city.name,
    region: city.region,
    regionLabel: city.regionLabel,
    temperature: baseTemp,
    apparentTemperature: baseTemp + 2,
    humidity: baseHum,
    precipitation: 0,
    rainProbabilityToday: 25,
    windSpeed: 11,
    uvIndex: isCoolNorth ? 5 : 7,
    weatherCode: 2,
    conditionLabel: "Nắng nhẹ, ít mây",
    conditionKind: "partly-cloudy",
    updatedAt: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    isFallback: true,
    daily,
  };
}

const WEATHER_CACHE_PREFIX = "gardeners_weather_v1_";
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 phút

export async function fetchCityWeather(
  city: VietnamCityOption,
  forceRefresh = false
): Promise<LiveWeatherData> {
  const cacheKey = `${WEATHER_CACHE_PREFIX}${city.id}_${city.lat.toFixed(2)}_${city.lon.toFixed(2)}`;

  if (!forceRefresh && typeof window !== "undefined") {
    try {
      const raw = sessionStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts: number; data: LiveWeatherData };
        if (Date.now() - parsed.ts < CACHE_TTL_MS && parsed.data) {
          return parsed.data;
        }
      }
    } catch {}
  }

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${city.lat}&longitude=${city.lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,uv_index` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,weather_code` +
      `&timezone=Asia%2FHo_Chi_Minh&forecast_days=4`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6500);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      return buildFallbackWeather(city);
    }

    const json = await res.json();
    const cur = json?.current ?? {};
    const dailyRaw = json?.daily ?? {};

    const weatherCode = Number(cur.weather_code ?? 1);
    const decoded = decodeWmoWeatherCode(weatherCode);

    const dates: string[] = Array.isArray(dailyRaw.time) ? dailyRaw.time : [];
    const daily: DailyForecastItem[] = dates.slice(0, 4).map((dateStr, idx) => {
      const dCode = Number(dailyRaw.weather_code?.[idx] ?? weatherCode);
      const dDecoded = decodeWmoWeatherCode(dCode);
      return {
        date: dateStr,
        dayLabel: formatDayLabel(dateStr, idx),
        tempMax: Math.round(Number(dailyRaw.temperature_2m_max?.[idx] ?? cur.temperature_2m ?? 30)),
        tempMin: Math.round(Number(dailyRaw.temperature_2m_min?.[idx] ?? 24)),
        rainProb: Math.round(Number(dailyRaw.precipitation_probability_max?.[idx] ?? 20)),
        uvMax: Math.round(Number(dailyRaw.uv_index_max?.[idx] ?? cur.uv_index ?? 6)),
        weatherCode: dCode,
        conditionLabel: dDecoded.label,
        conditionKind: dDecoded.kind,
      };
    });

    const data: LiveWeatherData = {
      cityId: city.id,
      cityName: city.name,
      region: city.region,
      regionLabel: city.regionLabel,
      temperature: Math.round(Number(cur.temperature_2m ?? 29) * 10) / 10,
      apparentTemperature: Math.round(Number(cur.apparent_temperature ?? cur.temperature_2m ?? 31)),
      humidity: Math.round(Number(cur.relative_humidity_2m ?? 75)),
      precipitation: Number(cur.precipitation ?? 0),
      rainProbabilityToday: daily[0]?.rainProb ?? 20,
      windSpeed: Math.round(Number(cur.wind_speed_10m ?? 8)),
      uvIndex: Math.round(Number(cur.uv_index ?? daily[0]?.uvMax ?? 6) * 10) / 10,
      weatherCode,
      conditionLabel: decoded.label,
      conditionKind: decoded.kind,
      updatedAt: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      daily,
    };

    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
      } catch {}
    }

    return data;
  } catch {
    return buildFallbackWeather(city);
  }
}

export function generateGardenAdvisory(
  weather: LiveWeatherData,
  activeCropNames: string[] = []
): GardenWeatherAdvisory {
  const temp = Math.round(weather.temperature);
  const hum = weather.humidity;
  const rainProb = weather.rainProbabilityToday;
  const uv = weather.uvIndex;

  const bullets: string[] = [];

  // Gợi ý cá nhân hóa nếu người dùng đang trồng cây cụ thể trong GardenSpaceTab
  const hasLeafy = activeCropNames.some((n) =>
    /xà lách|cải|rau muống|mồng tơi|húng/i.test(n)
  );
  const hasFruiting = activeCropNames.some((n) =>
    /cà chua|dưa|ớt|dâu tây/i.test(n)
  );

  // 1. Trường hợp đang mưa hoặc khả năng mưa lớn >= 65%
  if (weather.precipitation > 0.4 || rainProb >= 65) {
    bullets.push(
      "Kê cao đáy chậu tối thiểu 3–5cm để nước mưa thoát nhanh, tránh thối rễ tơ.",
      "Sau cơn mưa lớn, rắc nhẹ chế phẩm nấm đối kháng Trichoderma quanh gốc phòng bệnh lở cổ rễ."
    );
    if (hasFruiting) {
      bullets.push(
        "Với cây ăn quả đang ra hoa (cà chua, dưa leo, dâu tây): che mái nilon sáng hoặc di chuyển vào hiên để tránh rụng hoa."
      );
    }
    return {
      severity: "warning",
      headline: `${weather.cityName} hôm nay có khả năng mưa ${rainProb}% (${weather.conditionLabel.toLowerCase()}) — Tạm ngưng tưới đẫm để tránh ngập úng rễ.`,
      wateringSchedule: "Tạm nghỉ tưới hoặc chỉ phun rửa lá nhẹ nếu mưa tạnh nắng gắt",
      wateringActionBadge: "Ngưng tưới đẫm hôm nay",
      diseaseRiskTitle: `Độ ẩm ${hum}% kèm mưa ẩm`,
      diseaseAdvice:
        "Mưa ẩm dễ kích phát nấm thối nhũn và sương mai — Không bón phân đạm hòa tan lúc đất đang sũng nước.",
      bullets,
    };
  }

  // 2. Trường hợp nắng nóng gắt >= 33°C hoặc UV rất cao >= 8.5
  if (weather.temperature >= 33 || uv >= 8.5) {
    bullets.push(
      "Tưới đẫm gốc lần 1 trước 7h30 sáng và tưới mát bổ sung lần 2 sau 17h00 chiều khi chậu đã nguội.",
      "Phủ một lớp mụn dừa hoặc rơm khô dày 2cm lên mặt chậu để giảm tới 40% lượng nước bốc hơi."
    );
    if (hasLeafy) {
      bullets.push(
        "Căng lưới lan che giảm nắng 30–50% từ 11h–15h để rau ăn lá (xà lách, cải) không bị cháy rìa hoặc đắng lá."
      );
    }
    return {
      severity: "alert",
      headline: `${weather.cityName} hôm nay ${temp}°C, nắng gắt (UV ${uv}) — Nên tưới bổ sung lúc chiều mát, tuyệt đối tránh tưới lên lá giữa trưa.`,
      wateringSchedule: "2 cữ/ngày: 06:00–07:30 sáng & 17:00–18:15 chiều mát",
      wateringActionBadge: "Cần tưới bù ẩm chiều mát",
      diseaseRiskTitle: "Nguy cơ bọ trĩ & nhện đỏ mùa nóng",
      diseaseAdvice:
        "Thời tiết khô nóng dễ bùng phát bọ trĩ chích hút đọt non — Phun phòng dầu Neem hữu cơ định kỳ vào chiều mát.",
      bullets,
    };
  }

  // 3. Trường hợp độ ẩm không khí rất cao >= 83% (dễ nấm lá)
  if (hum >= 83) {
    bullets.push(
      "Chỉ tưới vừa đủ ẩm vào buổi sáng sớm để mặt lá và cổ rễ kịp khô ráo trước khi trời tối.",
      "Tỉa bỏ các lá già sát mặt đất để luồng gió lưu thông thoáng gốc chậu."
    );
    if (hasFruiting) {
      bullets.push(
        "Kiểm tra mặt dưới lá cà chua, dưa leo trong vườn để phát hiện sớm đốm phấn trắng hoặc nấm sương mai."
      );
    }
    return {
      severity: "warning",
      headline: `${weather.cityName} hôm nay ${temp}°C nhưng độ ẩm cao ${hum}% dễ phát sinh nấm lá — Hạn chế tưới đẫm vào ban đêm.`,
      wateringSchedule: "1 cữ sáng sớm (06:30–08:00), tưới thẳng vào gốc, tránh ướt lá",
      wateringActionBadge: "Hạn chế tưới chiều tối",
      diseaseRiskTitle: `Độ ẩm ${hum}% — Cảnh báo nấm & ốc sên`,
      diseaseAdvice:
        "Đêm ẩm ướt là điều kiện thuận lợi cho nấm phấn trắng và ốc sên cắn cây con — Giữ bề mặt giá thể tơi thoáng.",
      bullets,
    };
  }

  // 4. Trường hợp trời lạnh / se mát <= 19°C (vụ Đông miền Bắc hoặc Đà Lạt)
  if (weather.temperature <= 19) {
    bullets.push(
      "Tưới nước vào khung giờ 08:30–10:00 sáng khi nhiệt độ đã ấm dần, tránh dùng nước quá lạnh tưới sáng sớm.",
      "Thời điểm vàng để ươm các giống ưa mát như dâu tây Nhật, xà lách xoăn, súp lơ và cải bó xôi."
    );
    return {
      severity: "info",
      headline: `${weather.cityName} hôm nay se mát ${temp}°C — Giá thể giữ ẩm lâu, chỉ cần tưới nhẹ 1 lần vào buổi sáng ấm.`,
      wateringSchedule: "1 cữ nhẹ lúc 08:30–10:00 sáng (kiểm tra đất khô 2cm mới tưới)",
      wateringActionBadge: "Giảm lượng tưới 30%",
      diseaseRiskTitle: "Cây sinh trưởng chậm hơn bình thường",
      diseaseAdvice:
        "Trời lạnh rễ hấp thu chậm — Ưu tiên bón phân hữu cơ hoai mục hoặc dịch chuối Humic ấm rễ thay vì phân hóa học.",
      bullets,
    };
  }

  // 5. Thời tiết lý tưởng / ôn hòa
  bullets.push(
    "Duy trì tưới đều buổi sáng sớm (06:30–08:00), kiểm tra độ ẩm mặt đất trước khi tưới thêm buổi chiều.",
    "Thời tiết rất thuận lợi để gieo hạt giống mới, sang chậu cây con hoặc bón thúc phân trùn quế định kỳ."
  );
  if (weather.windSpeed >= 20) {
    bullets.push(
      `Gió đang khá mạnh (${weather.windSpeed} km/h) — Nhớ buộc dây cố định thân cây leo giàn để tránh gãy ngọn.`
    );
  }

  return {
    severity: "good",
    headline: `${weather.cityName} hôm nay ${temp}°C, độ ẩm ${hum}% ôn hòa — Thời tiết lý tưởng để gieo hạt mới & chăm sóc khu vườn.`,
    wateringSchedule: "Tưới đều sáng sớm 06:30–08:00 & phun ẩm nhẹ chiều 16:30 nếu đất khô",
    wateringActionBadge: "Lịch tưới tiêu chuẩn",
    diseaseRiskTitle: "Rủi ro sâu bệnh thấp",
    diseaseAdvice:
      "Nắng dịu và độ ẩm cân bằng giúp hạt giống nảy mầm nhanh, bộ rễ phát triển khỏe mạnh.",
    bullets,
  };
}

export function getCurrentSeasonSummary(month: number, region: VietnamRegion): {
  monthLabel: string;
  seasonTitle: string;
  seasonNote: string;
} {
  const monthLabel = `Tháng ${month}`;

  if (region === "north") {
    if (month >= 10 || month <= 1) {
      return {
        monthLabel,
        seasonTitle: "Chính vụ Thu – Đông Miền Bắc",
        seasonNote:
          "Tiết trời mát mẻ, hanh dịu — Mùa đẹp nhất trong năm cho rau ăn lá ôn đới, cà chua bi, dâu tây và các dòng cải ngọt.",
      };
    }
    if (month >= 2 && month <= 4) {
      return {
        monthLabel,
        seasonTitle: "Vụ Xuân ấm ẩm Miền Bắc",
        seasonNote:
          "Nhiệt độ ấm dần giúp hạt giống nảy mầm cực nhanh; lưu ý thoáng gốc trong những ngày nồm ẩm.",
      };
    }
    return {
      monthLabel,
      seasonTitle: "Vụ Hè – Thu nắng ấm Miền Bắc",
      seasonNote:
        "Ưu tiên nhóm rau chịu nhiệt tốt, cây leo giàn đón nắng như rau muống, dưa leo, mướp và thảo mộc.",
    };
  }

  if (region === "highlands") {
    return {
      monthLabel,
      seasonTitle:
        month >= 11 || month <= 4
          ? "Mùa Khô nắng dịu Tây Nguyên"
          : "Mùa Mưa mát ẩm Tây Nguyên",
      seasonNote:
        month >= 11 || month <= 4
          ? "Khí hậu se mát ban đêm và nắng trong ban ngày — Lý tưởng tuyệt vời cho dâu tây, xà lách xoăn, ớt chuông và hoa hồng."
          : "Độ ẩm cao quanh ngày — Ưu tiên giá thể thoát nước nhanh (trộn Perlite/vỏ thông) để rễ luôn khỏe.",
    };
  }

  if (region === "central") {
    if (month >= 9 && month <= 12) {
      return {
        monthLabel,
        seasonTitle: "Vụ Mát & Mưa Thu – Đông Miền Trung",
        seasonNote:
          "Nhiệt độ dịu mát dễ ươm rau ăn lá ngắn ngày; nên trồng trong khay có mái hiên hoặc lỗ thoát tràn chống mưa lớn.",
      };
    }
    return {
      monthLabel,
      seasonTitle: "Vụ Nắng ráo Xuân – Hè Miền Trung",
      seasonNote:
        "Ánh nắng dồi dào giúp các giống ăn quả F1 (cà chua, dưa leo, ớt ngọt) đậu trái sai và ngọt đậm.",
    };
  }

  // Miền Nam
  if (month >= 11 || month <= 4) {
    return {
      monthLabel,
      seasonTitle: "Mùa Khô nắng đẹp Nam Bộ (Vụ Vàng)",
      seasonNote:
        "Ít mưa dầm, nắng ấm ổn định và ít nấm bệnh — Gieo hạt cà chua bi, dưa leo, cải ngọt, xà lách chịu nhiệt hay thảo mộc đều đạt tỷ lệ nảy mầm cao nhất.",
    };
  }

  return {
    monthLabel,
    seasonTitle: "Mùa Mưa nhiệt đới Nam Bộ",
    seasonNote:
      "Cây phát triển thân lá rất nhanh nhờ không khí mát ẩm; ưu tiên đất sạch tơi xốp thoát nước nhanh và rau ngắn ngày.",
  };
}

const ALL_SEED_CANDIDATES: (SeasonalSeedRecommendation & {
  bestTempRange: [number, number];
  preferredMonths: number[];
})[] = [
  {
    id: "seed-lettuce",
    name: "Xà lách xoăn Lollo Bionda",
    presetName: "Xà lách xoăn Lollo Bionda",
    searchKeyword: "Xà lách",
    category: "Rau ăn lá",
    imageUrl:
      "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?w=400&auto=format&fit=crop&q=80",
    sproutDays: 3,
    harvestDays: 35,
    sproutRateLabel: "Nảy mầm ~95%",
    idealTemp: "18°C – 30°C",
    difficulty: "Rất dễ",
    reason: "Hạt nảy mầm chỉ sau 3 ngày, tỉa lá ngoài ăn dần liên tục suốt cả tháng.",
    bestTempRange: [15, 31],
    preferredMonths: [1, 2, 3, 9, 10, 11, 12],
  },
  {
    id: "seed-bokchoy",
    name: "Cải ngọt F1 thân mập",
    presetName: "Cải ngọt F1 thân mập",
    searchKeyword: "Cải",
    category: "Rau ăn lá",
    imageUrl:
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&auto=format&fit=crop&q=80",
    sproutDays: 3,
    harvestDays: 30,
    sproutRateLabel: "Nảy mầm ~98%",
    idealTemp: "20°C – 33°C",
    difficulty: "Rất dễ",
    reason: "Thích nghi mọi vùng khí hậu Việt Nam, thu hoạch nhanh gọn chỉ sau 28–30 ngày.",
    bestTempRange: [18, 35],
    preferredMonths: [1, 2, 3, 4, 8, 9, 10, 11, 12],
  },
  {
    id: "seed-tomato",
    name: "Cà chua bi Cherry F1",
    presetName: "Cà chua bi Cherry F1",
    searchKeyword: "Cà chua",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400&auto=format&fit=crop&q=80",
    sproutDays: 5,
    harvestDays: 70,
    sproutRateLabel: "Nảy mầm ~92%",
    idealTemp: "20°C – 32°C",
    difficulty: "Dễ",
    reason: "Đậu chùm quả sai trĩu cành khi tiết trời khô ráo, nắng ấm vừa phải.",
    bestTempRange: [18, 33],
    preferredMonths: [1, 2, 3, 9, 10, 11, 12],
  },
  {
    id: "seed-cucumber",
    name: "Dưa leo Baby F1 nhiệt đới",
    presetName: "Dưa leo Baby F1 nhiệt đới",
    searchKeyword: "Dưa",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=400&auto=format&fit=crop&q=80",
    sproutDays: 4,
    harvestDays: 45,
    sproutRateLabel: "Nảy mầm ~94%",
    idealTemp: "24°C – 34°C",
    difficulty: "Dễ",
    reason: "Giống F1 tự thụ phấn không cần ong bướm, cực hợp ban công và sân thượng.",
    bestTempRange: [23, 36],
    preferredMonths: [2, 3, 4, 5, 6, 7, 8, 11, 12],
  },
  {
    id: "seed-morning-glory",
    name: "Rau muống lá tre siêu mầm",
    presetName: "Rau muống lá tre siêu mầm",
    searchKeyword: "Rau muống",
    category: "Rau ăn lá",
    imageUrl:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&auto=format&fit=crop&q=80",
    sproutDays: 2,
    harvestDays: 25,
    sproutRateLabel: "Nảy mầm ~99%",
    idealTemp: "25°C – 36°C",
    difficulty: "Rất dễ",
    reason: "Chịu nắng nóng và mưa rào cực khỏe, nảy mầm thần tốc chỉ sau 48 giờ.",
    bestTempRange: [25, 39],
    preferredMonths: [4, 5, 6, 7, 8, 9],
  },
  {
    id: "seed-basil",
    name: "Húng quế Tây Sweet Basil",
    presetName: "Húng quế Tây Sweet Basil",
    searchKeyword: "Húng quế",
    category: "Gia vị & Thảo mộc",
    imageUrl:
      "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=400&auto=format&fit=crop&q=80",
    sproutDays: 4,
    harvestDays: 40,
    sproutRateLabel: "Nảy mầm ~90%",
    idealTemp: "22°C – 34°C",
    difficulty: "Dễ",
    reason: "Tinh dầu thơm nồng xua đuổi muỗi & rệp tự nhiên khi trồng xen cạnh rau ăn quả.",
    bestTempRange: [21, 36],
    preferredMonths: [2, 3, 4, 5, 6, 7, 8, 10, 11],
  },
  {
    id: "seed-strawberry",
    name: "Dâu tây Hana Nhật Bản",
    presetName: "Dâu tây Hana Nhật Bản",
    searchKeyword: "Dâu tây",
    category: "Cây ăn trái",
    imageUrl:
      "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400&auto=format&fit=crop&q=80",
    sproutDays: 8,
    harvestDays: 85,
    sproutRateLabel: "Nảy mầm ~86%",
    idealTemp: "15°C – 26°C",
    difficulty: "Trung bình",
    reason: "Tiết trời se mát cuối năm kích thích dâu tây phân hóa mầm hoa và cho quả ngọt đậm.",
    bestTempRange: [12, 26],
    preferredMonths: [10, 11, 12, 1, 2],
  },
  {
    id: "seed-pepper",
    name: "Ớt chuông ngọt Sweet Pepper",
    presetName: "Ớt chuông ngọt Sweet Pepper",
    searchKeyword: "Ớt",
    category: "Rau ăn quả",
    imageUrl:
      "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=400&auto=format&fit=crop&q=80",
    sproutDays: 6,
    harvestDays: 75,
    sproutRateLabel: "Nảy mầm ~90%",
    idealTemp: "21°C – 31°C",
    difficulty: "Dễ",
    reason: "Cây khỏe, ít sâu bệnh, quả giàu Vitamin C thu hoạch kéo dài nhiều đợt.",
    bestTempRange: [19, 32],
    preferredMonths: [1, 2, 3, 8, 9, 10, 11, 12],
  },
];

export function getSeasonalSeedRecommendations(
  month: number,
  region: VietnamRegion,
  currentTemp: number
): SeasonalSeedRecommendation[] {
  const scored = ALL_SEED_CANDIDATES.map((seed) => {
    let score = 0;
    if (seed.preferredMonths.includes(month)) score += 4;
    const [minT, maxT] = seed.bestTempRange;
    if (currentTemp >= minT && currentTemp <= maxT) {
      score += 5;
    } else if (currentTemp >= minT - 3 && currentTemp <= maxT + 3) {
      score += 2;
    }
    if (region === "highlands" && seed.id === "seed-strawberry") score += 4;
    if (region === "north" && (month >= 10 || month <= 2) && seed.id === "seed-strawberry") {
      score += 3;
    }
    if (region === "south" && currentTemp >= 30 && seed.id === "seed-strawberry") {
      score -= 4;
    }
    return { seed, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 4).map((x) => x.seed);
}
