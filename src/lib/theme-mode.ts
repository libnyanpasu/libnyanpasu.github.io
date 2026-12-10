export type ThemeMode = "light" | "dark" | "auto";

export const THEME_MODE_STORAGE_KEY = "starlight-theme";
export const THEME_MODE_EVENT = "m3e-theme-mode-change";

export function resolveSystemDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function readThemeMode(): ThemeMode {
  if (typeof window === "undefined") return "auto";
  try {
    const stored = localStorage.getItem(THEME_MODE_STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {}
  return "auto";
}

export function applyStarlightMode(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const resolved = mode === "auto" ? (resolveSystemDark() ? "dark" : "light") : mode;
  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.classList.toggle("light", resolved !== "dark");
  try {
    localStorage.setItem(THEME_MODE_STORAGE_KEY, mode === "auto" ? "" : mode);
  } catch {}
  document.querySelectorAll<HTMLSelectElement>("starlight-theme-select select").forEach((sel) => {
    sel.value = mode;
  });
  window.dispatchEvent(new CustomEvent(THEME_MODE_EVENT, { detail: mode }));
}
