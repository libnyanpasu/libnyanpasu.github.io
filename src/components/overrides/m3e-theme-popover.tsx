import DarkModeRounded from "~icons/material-symbols/dark-mode-rounded";
import LightModeRounded from "~icons/material-symbols/light-mode-rounded";
import PaletteRounded from "~icons/material-symbols/palette-rounded";
import RestartAltRounded from "~icons/material-symbols/restart-alt-rounded";
import SettingsBrightnessRounded from "~icons/material-symbols/settings-brightness-rounded";
import { useEffect, useState } from "react";
import { DEFAULT_COLOR, type ThemeVariant } from "@nyanpasu/theme";
import { THEME_PRESET_SEEDS, THEME_VARIANT_SPECS } from "@nyanpasu/theme/spec";
import {
  Button,
  HctColorPicker,
  HctColorPickerHexField,
  HctColorPickerPreset,
  HctColorPickerPresets,
  HctColorPickerSlider,
  HctColorPickerSliders,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedButton,
  SegmentedButtonItem,
} from "@nyanpasu/ui";
import {
  createM3eThemeCss,
  M3E_THEME_STORAGE_KEY,
  M3E_THEME_STYLE_ID,
} from "@/lib/m3e-theme";

type StarlightMode = "light" | "dark" | "auto";

const QUICK_VARIANTS: readonly ThemeVariant[] = [
  "tonalSpot",
  "expressive",
  "vibrant",
  "monochrome",
];

function resolveSystemDark(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyStarlightMode(mode: StarlightMode) {
  if (typeof document === "undefined") return;
  const resolved = mode === "auto" ? (resolveSystemDark() ? "dark" : "light") : mode;
  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.classList.toggle("light", resolved !== "dark");
  try {
    localStorage.setItem("starlight-theme", mode === "auto" ? "" : mode);
  } catch {}
  document.querySelectorAll<HTMLSelectElement>("starlight-theme-select select").forEach((sel) => {
    sel.value = mode;
  });
}

export default function M3eThemePopover({ locale = "en" }: { locale?: "en" | "zh-cn" }) {
  const isZh = locale === "zh-cn";
  const [seedColor, setSeedColor] = useState<string>(DEFAULT_COLOR);
  const [variant, setVariant] = useState<ThemeVariant>("tonalSpot");
  const [mode, setMode] = useState<StarlightMode>("auto");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedMode = localStorage.getItem("starlight-theme");
      if (savedMode === "light" || savedMode === "dark") {
        setMode(savedMode);
      } else {
        setMode("auto");
      }

      const savedTheme = localStorage.getItem(M3E_THEME_STORAGE_KEY);
      if (savedTheme) {
        const parsed = JSON.parse(savedTheme) as {
          seedColor?: string;
          variant?: ThemeVariant;
        };
        if (parsed.seedColor) setSeedColor(parsed.seedColor);
        if (parsed.variant) setVariant(parsed.variant);
      }
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof document === "undefined") return;
    const css = createM3eThemeCss(seedColor, { variant });
    let styleEl = document.getElementById(M3E_THEME_STYLE_ID) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = M3E_THEME_STYLE_ID;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = css;
    try {
      localStorage.setItem(
        M3E_THEME_STORAGE_KEY,
        JSON.stringify({ seedColor, variant, css }),
      );
    } catch {}
  }, [seedColor, variant, hydrated]);

  const handleModeChange = (next: string) => {
    if (next === "light" || next === "dark" || next === "auto") {
      setMode(next);
      applyStarlightMode(next);
    }
  };

  const handleReset = () => {
    setSeedColor(DEFAULT_COLOR);
    setVariant("tonalSpot");
    setMode("auto");
    applyStarlightMode("auto");
  };

  const activeVariantLabel =
    THEME_VARIANT_SPECS.find((v) => v.id === variant)?.label ?? variant;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="basic"
          className="text-on-secondary-container hover:bg-on-secondary-container/10 h-9 min-w-0 gap-2 px-3 text-xs font-medium"
          aria-label={isZh ? "打开 M3E 主题工作台" : "Open M3E Theme Studio"}
        >
          <span
            className="border-outline-variant/60 size-3.5 shrink-0 rounded-full border"
            style={{ backgroundColor: seedColor }}
          />
          <PaletteRounded className="size-4" />
          <span className="hidden xl:inline">{activeVariantLabel}</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" sideOffset={12} className="w-84 p-4">
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-on-surface text-sm font-semibold">
                {isZh ? "M3E 动态主题工作台" : "M3E Theme Studio"}
              </div>
              <div className="text-on-surface-variant text-xs">
                {isZh
                  ? "与客户端及 UI Gallery 同源的 2025 色彩引擎"
                  : "Shared 2025 DynamicScheme engine"}
              </div>
            </div>

            <Button
              variant="basic"
              icon
              className="size-8 min-w-0"
              aria-label={isZh ? "重置默认主题" : "Reset theme"}
              onClick={handleReset}
            >
              <RestartAltRounded className="size-4" />
            </Button>
          </div>

          <SegmentedButton
            variant="tabs"
            size="sm"
            value={mode}
            onValueChange={handleModeChange}
          >
            <SegmentedButtonItem value="light" className="gap-1">
              <LightModeRounded className="size-3.5" />
              <span>{isZh ? "浅色" : "Light"}</span>
            </SegmentedButtonItem>
            <SegmentedButtonItem value="dark" className="gap-1">
              <DarkModeRounded className="size-3.5" />
              <span>{isZh ? "深色" : "Dark"}</span>
            </SegmentedButtonItem>
            <SegmentedButtonItem value="auto" className="gap-1">
              <SettingsBrightnessRounded className="size-3.5" />
              <span>{isZh ? "系统" : "Auto"}</span>
            </SegmentedButtonItem>
          </SegmentedButton>

          <HctColorPicker value={seedColor} onValueChange={setSeedColor}>
            <HctColorPickerPresets className="flex flex-wrap gap-2">
              {THEME_PRESET_SEEDS.map((preset) => (
                <HctColorPickerPreset
                  key={preset.hex}
                  value={preset.hex}
                  label={preset.name}
                />
              ))}
            </HctColorPickerPresets>

            <HctColorPickerSliders className="mt-3 flex flex-col gap-2">
              <HctColorPickerSlider channel="hue" label="Hue" />
              <HctColorPickerSlider channel="chroma" label="Chroma" />
              <HctColorPickerSlider channel="tone" label="Tone" />
            </HctColorPickerSliders>

            <div className="mt-3">
              <HctColorPickerHexField label={isZh ? "种子色 Hex" : "Seed Hex"} />
            </div>
          </HctColorPicker>

          <div className="flex flex-col gap-1.5">
            <span className="text-on-surface-variant text-xs font-medium">
              {isZh ? "配色变体 (ThemeVariant)" : "Scheme Variant"}
            </span>
            <div className="bg-surface-container dark:bg-surface-container-high grid grid-cols-4 gap-1 rounded-full p-1">
              {QUICK_VARIANTS.map((item) => {
                const active = variant === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setVariant(item)}
                    className={
                      active
                        ? "bg-primary text-on-primary cursor-pointer rounded-full py-1.5 text-[11px] font-semibold"
                        : "text-on-surface-variant hover:text-on-surface cursor-pointer rounded-full py-1.5 text-[11px] font-medium"
                    }
                  >
                    {item === "tonalSpot"
                      ? "Tonal"
                      : item === "monochrome"
                        ? "Mono"
                        : item.charAt(0).toUpperCase() + item.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
