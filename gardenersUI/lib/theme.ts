export type PresetThemeColor =
  | "emerald"
  | "green"
  | "teal"
  | "cyan"
  | "sky"
  | "indigo"
  | "violet"
  | "pink"
  | "rose"
  | "orange"
  | "amber"
  | "lime";
export type ThemeColor = PresetThemeColor | (string & {});
export type ThemeMode = "light" | "dark" | "system";

export const THEME_COLORS: { key: PresetThemeColor; label: string; swatch: string }[] = [
  { key: "emerald", label: "Emerald Botanical", swatch: "#10b981" },
  { key: "green", label: "Forest Green", swatch: "#22c55e" },
  { key: "teal", label: "Ocean Teal", swatch: "#14b8a6" },
  { key: "cyan", label: "Fresh Cyan", swatch: "#06b6d4" },
  { key: "sky", label: "Sky Blue", swatch: "#0ea5e9" },
  { key: "indigo", label: "Deep Indigo", swatch: "#6366f1" },
  { key: "violet", label: "Royal Violet", swatch: "#8b5cf6" },
  { key: "pink", label: "Sakura Pink", swatch: "#ec4899" },
  { key: "rose", label: "Rose Garden", swatch: "#f43f5e" },
  { key: "orange", label: "Sunset Orange", swatch: "#f97316" },
  { key: "amber", label: "Harvest Amber", swatch: "#f59e0b" },
  { key: "lime", label: "Spring Lime", swatch: "#84cc16" },
];

export const THEME_STORAGE_KEY = "gardeners-theme";
export const THEME_EVENT = "gardeners-theme-change";

const SHADE_KEYS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

export function isHexColor(value?: string | null): boolean {
  return Boolean(value && /^#[0-9a-f]{6}$/i.test(value.trim()));
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, "0")}${clamp(g).toString(16).padStart(2, "0")}${clamp(b).toString(16).padStart(2, "0")}`;
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const [r0, g0, b0] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r0, g0, b0);
  const min = Math.min(r0, g0, b0);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r0:
        h = (g0 - b0) / d + (g0 < b0 ? 6 : 0);
        break;
      case g0:
        h = (b0 - r0) / d + 2;
        break;
      case b0:
        h = (r0 - g0) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hNorm = ((h % 360) + 360) % 360;
  const sNorm = Math.max(0, Math.min(100, s)) / 100;
  const lNorm = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((hNorm / 60) % 2) - 1));
  const m = lNorm - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hNorm < 60) [r1, g1, b1] = [c, x, 0];
  else if (hNorm < 120) [r1, g1, b1] = [x, c, 0];
  else if (hNorm < 180) [r1, g1, b1] = [0, c, x];
  else if (hNorm < 240) [r1, g1, b1] = [0, x, c];
  else if (hNorm < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return rgbToHex((r1 + m) * 255, (g1 + m) * 255, (b1 + m) * 255);
}

/** Chấp nhận chuỗi Hex (#rrggbb / #rgb), RGB (rgb(r,g,b) hoặc r,g,b) hoặc HSL (hsl(h,s%,l%)) -> trả về #rrggbb */
export function parseColorInput(input: string): string | null {
  const raw = input.trim();
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
  const shortHex = raw.match(/^#([0-9a-f]{3})$/i);
  if (shortHex) {
    const [a, b, c] = shortHex[1].split("");
    return `#${a}${a}${b}${b}${c}${c}`.toLowerCase();
  }
  const rgbMatch = raw.match(/^(?:rgb\s*\(\s*)?(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)?$/i);
  if (rgbMatch) {
    const [r, g, b] = [Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3])];
    if (r <= 255 && g <= 255 && b <= 255) return rgbToHex(r, g, b);
  }
  const hslMatch = raw.match(/^hsl\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})%?\s*,\s*(\d{1,3})%?\s*\)$/i);
  if (hslMatch) {
    const [h, s, l] = [Number(hslMatch[1]), Number(hslMatch[2]), Number(hslMatch[3])];
    if (h <= 360 && s <= 100 && l <= 100) return hslToHex(h, s, l);
  }
  return null;
}

function mixRgb(rgb: [number, number, number], target: [number, number, number], weight: number): string {
  const r = Math.round(rgb[0] * (1 - weight) + target[0] * weight);
  const g = Math.round(rgb[1] * (1 - weight) + target[1] * weight);
  const b = Math.round(rgb[2] * (1 - weight) + target[2] * weight);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

export function generatePaletteFromHex(hex: string): Record<(typeof SHADE_KEYS)[number], string> {
  const base = hexToRgb(hex);
  const white: [number, number, number] = [255, 255, 255];
  const black: [number, number, number] = [9, 9, 11];
  return {
    50: mixRgb(base, white, 0.92),
    100: mixRgb(base, white, 0.84),
    200: mixRgb(base, white, 0.68),
    300: mixRgb(base, white, 0.48),
    400: mixRgb(base, white, 0.24),
    500: hex.toLowerCase(),
    600: mixRgb(base, black, 0.14),
    700: mixRgb(base, black, 0.28),
    800: mixRgb(base, black, 0.42),
    900: mixRgb(base, black, 0.56),
    950: mixRgb(base, black, 0.72),
  };
}

export function applyTheme(color: ThemeColor, mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (isHexColor(color)) {
    const palette = generatePaletteFromHex(color.trim());
    root.setAttribute("data-theme", "custom");
    SHADE_KEYS.forEach((shade) => {
      root.style.setProperty(`--color-emerald-${shade}`, palette[shade]);
    });
  } else {
    SHADE_KEYS.forEach((shade) => {
      root.style.removeProperty(`--color-emerald-${shade}`);
    });
    if (color === "emerald" || !color) root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", color);
  }

  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = mode === "dark" || (mode === "system" && prefersDark);
  root.classList.toggle("dark", isDark);
}

export function saveAndApplyTheme(color: ThemeColor, mode: ThemeMode) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ color, mode }));
  } catch {
    /* bỏ qua nếu trình duyệt chặn localStorage */
  }
  applyTheme(color, mode);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { color, mode } }));
}

export function readStoredTheme(): { color: ThemeColor; mode: ThemeMode } {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { color: parsed.color || "emerald", mode: parsed.mode || "system" };
    }
  } catch {
    /* ignore */
  }
  return { color: "emerald", mode: "system" };
}

