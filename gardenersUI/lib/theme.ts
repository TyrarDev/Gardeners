export type ThemeColor = "emerald" | "green" | "teal" | "indigo" | "violet" | "rose" | "amber";
export type ThemeMode = "light" | "dark" | "system";

export const THEME_COLORS: { key: ThemeColor; label: string; swatch: string }[] = [
  { key: "emerald", label: "Emerald Botanical", swatch: "#10b981" },
  { key: "green", label: "Forest Green", swatch: "#22c55e" },
  { key: "teal", label: "Ocean Teal", swatch: "#14b8a6" },
  { key: "indigo", label: "Deep Indigo", swatch: "#6366f1" },
  { key: "violet", label: "Royal Violet", swatch: "#8b5cf6" },
  { key: "rose", label: "Rose Garden", swatch: "#f43f5e" },
  { key: "amber", label: "Harvest Amber", swatch: "#f59e0b" },
];

export const THEME_STORAGE_KEY = "gardeners-theme";
export const THEME_EVENT = "gardeners-theme-change";

export function applyTheme(color: ThemeColor, mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  if (color === "emerald") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", color);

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

