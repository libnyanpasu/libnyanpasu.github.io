import DarkModeRounded from "~icons/material-symbols/dark-mode-rounded";
import LightModeRounded from "~icons/material-symbols/light-mode-rounded";
import PaletteRounded from "~icons/material-symbols/palette-rounded";
import RestartAltRounded from "~icons/material-symbols/restart-alt-rounded";
import SettingsBrightnessRounded from "~icons/material-symbols/settings-brightness-rounded";
import { useEffect, useMemo, useState } from "react";
import {
  createTheme,
  DEFAULT_COLOR,
  getThemeScheme,
  hexFromArgb,
  ThemeMode,
  type ResolvedThemeMode,
  type ThemeSpecVersion,
  type ThemeVariant,
} from "@nyanpasu/theme";
import { THEME_PRESET_SEEDS, THEME_VARIANT_SPECS } from "@nyanpasu/theme/spec";
import {
  Button,
  ColorSchemeSwatch,
  ColorSchemeSwatchGroup,
  HctColorPicker,
  HctColorPickerHexField,
  HctColorPickerSlider,
  HctColorPickerSliders,
  Popover,
  PopoverContent,
  PopoverTrigger,
  SegmentedButton,
  SegmentedButtonItem,
} from "@nyanpasu/ui";
import { createM3eThemeCss, M3E_THEME_STORAGE_KEY, M3E_THEME_STYLE_ID } from "@/lib/m3e-theme";
import {
  applyStarlightMode,
  readThemeMode,
  THEME_MODE_EVENT,
  type ThemeMode as DocsThemeMode,
} from "@/lib/theme-mode";

const CONTRAST_OPTIONS = [
  { value: -1, en: "Reduced", zh: "较低" },
  { value: 0, en: "Standard", zh: "标准" },
  { value: 0.5, en: "Medium", zh: "中等" },
  { value: 1, en: "High", zh: "高" },
] as const;

const SPEC_OPTIONS: readonly {
  value: ThemeSpecVersion;
  label: string;
  en: string;
  zh: string;
}[] = [
  {
    value: "2025",
    label: "M3 Expressive · 2025",
    en: "The Android 16 tone curves: brighter containers, softer dark surfaces and the expressive fixed colors.",
    zh: "Android 16 的色调曲线：更明亮的容器、更柔和的深色表面，以及富有表现力的固定颜色。",
  },
  {
    value: "2021",
    label: "Material You · 2021",
    en: "The original Android 12 dynamic color tones, for a flatter, classic look.",
    zh: "最初的 Android 12 动态颜色色调，呈现更扁平、经典的观感。",
  },
];

const VARIANT_ZH: Record<string, { label: string; summary: string }> = {
  tonalSpot: { label: "色调点缀", summary: "平静的中性表面，忠实于源颜色。默认方案。" },
  expressive: { label: "表现力", summary: "强调色相脱离源颜色，营造活泼、充满活力的表面。" },
  vibrant: { label: "鲜艳", summary: "最高色度的主色，搭配充满活力的辅助色和第三色相。" },
  fidelity: { label: "保真", summary: "即使在高色度下，也让主色尽量贴近源颜色本身。" },
  content: { label: "内容", summary: "像从艺术作品和媒体中取色那样，从源颜色派生的调色板。" },
  neutral: { label: "中性", summary: "近乎灰度的克制感，仅带一丝淡淡着色。" },
  monochrome: { label: "单色", summary: "纯粹灰度阶梯，带来最大清晰度。" },
  rainbow: { label: "彩虹", summary: "纯中性表面之上的彩色强调色。" },
  fruitSalad: { label: "水果沙拉", summary: "在各类颜色角色之间轮换活泼、对比鲜明的强调色相。" },
};

function swatchColors(
  color: string,
  variant: ThemeVariant,
  contrastLevel: number,
  specVersion: ThemeSpecVersion,
  mode: ResolvedThemeMode,
) {
  const { palette } = createTheme(color, { variant, contrastLevel, specVersion });
  const scheme = getThemeScheme(palette, mode);
  return {
    primary: hexFromArgb(scheme.primary),
    secondary: hexFromArgb(scheme.secondaryContainer),
    tertiary: hexFromArgb(scheme.tertiary),
    surface: hexFromArgb(scheme.surfaceContainer),
  };
}

export default function M3eThemePopover({ locale = "en" }: { locale?: "en" | "zh-cn" }) {
  const isZh = locale === "zh-cn";
  const [seedColor, setSeedColor] = useState(DEFAULT_COLOR);
  const [variant, setVariant] = useState<ThemeVariant>("tonalSpot");
  const [contrastLevel, setContrastLevel] = useState(0);
  const [specVersion, setSpecVersion] = useState<ThemeSpecVersion>("2025");
  const [mode, setMode] = useState<DocsThemeMode>("auto");
  const [systemDark, setSystemDark] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(M3E_THEME_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          seedColor?: string;
          variant?: ThemeVariant;
          contrastLevel?: number;
          specVersion?: ThemeSpecVersion;
        };
        if (parsed.seedColor) setSeedColor(parsed.seedColor);
        if (parsed.variant) setVariant(parsed.variant);
        if (typeof parsed.contrastLevel === "number") setContrastLevel(parsed.contrastLevel);
        if (parsed.specVersion) setSpecVersion(parsed.specVersion);
      }
    } catch {}

    setMode(readThemeMode());
    setHydrated(true);

    const sync = (event: Event) => {
      const next = (event as CustomEvent<DocsThemeMode>).detail;
      if (next === "light" || next === "dark" || next === "auto") setMode(next);
    };
    window.addEventListener(THEME_MODE_EVENT, sync);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const syncSystem = () => setSystemDark(mq.matches);
    syncSystem();
    mq.addEventListener("change", syncSystem);

    return () => {
      window.removeEventListener(THEME_MODE_EVENT, sync);
      mq.removeEventListener("change", syncSystem);
    };
  }, []);

  useEffect(() => {
    if (!hydrated || typeof document === "undefined") return;
    const css = createM3eThemeCss(seedColor, { variant, contrastLevel, specVersion });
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
        JSON.stringify({ seedColor, variant, contrastLevel, specVersion, css }),
      );
    } catch {}
  }, [seedColor, variant, contrastLevel, specVersion, hydrated]);

  const resolvedMode: ResolvedThemeMode =
    mode === "dark"
      ? ThemeMode.DARK
      : mode === "light"
        ? ThemeMode.LIGHT
        : systemDark
          ? ThemeMode.DARK
          : ThemeMode.LIGHT;

  const presetSwatches = useMemo(
    () =>
      THEME_PRESET_SEEDS.map((preset) => ({
        ...preset,
        colors: swatchColors(preset.hex, variant, contrastLevel, specVersion, resolvedMode),
      })),
    [variant, contrastLevel, specVersion, resolvedMode],
  );

  const variantSwatches = useMemo(
    () =>
      THEME_VARIANT_SPECS.map((spec) => {
        const zh = VARIANT_ZH[spec.id];
        return {
          id: spec.id,
          label: isZh ? (zh?.label ?? spec.label) : spec.label,
          summary: isZh ? (zh?.summary ?? spec.summary) : spec.summary,
          colors: swatchColors(seedColor, spec.id, contrastLevel, specVersion, resolvedMode),
        };
      }),
    [seedColor, contrastLevel, specVersion, resolvedMode, isZh],
  );

  const selectedVariant = variantSwatches.find((item) => item.id === variant);
  const activeSpec = SPEC_OPTIONS.find((option) => option.value === specVersion);

  const handleModeChange = (next: string) => {
    if (next === "light" || next === "dark" || next === "auto") {
      setMode(next);
      applyStarlightMode(next);
    }
  };

  const handleReset = () => {
    setSeedColor(DEFAULT_COLOR);
    setVariant("tonalSpot");
    setContrastLevel(0);
    setSpecVersion("2025");
    setMode("auto");
    applyStarlightMode("auto");
  };

  const fieldLabel = "text-on-surface-variant text-xs font-medium";
  const sectionTitle = "text-on-surface text-sm font-semibold";
  const sectionDesc = "text-on-surface-variant text-xs leading-5";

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
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={12}
        className="max-h-[85vh] w-[26rem] overflow-y-auto p-4"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-on-surface text-sm font-semibold">
                {isZh ? "M3E 主题工作台" : "M3E Theme Studio"}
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

          <SegmentedButton variant="tabs" size="sm" value={mode} onValueChange={handleModeChange}>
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

          <section className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-1">
              <h3 className={sectionTitle}>{isZh ? "源颜色" : "Source Color"}</h3>
              <p className={sectionDesc}>
                {isZh
                  ? "所有颜色角色都派生自同一个源颜色。选择一个预设，或调出任意 HCT 颜色。"
                  : "Every color role is derived from one source color. Pick a preset or dial in any HCT color."}
              </p>
            </div>

            <ColorSchemeSwatchGroup
              aria-label={isZh ? "预设" : "Presets"}
              value={seedColor.toLowerCase()}
              onValueChange={setSeedColor}
            >
              {presetSwatches.map((preset) => (
                <ColorSchemeSwatch
                  key={preset.hex}
                  value={preset.hex.toLowerCase()}
                  label={preset.name}
                  colors={preset.colors}
                />
              ))}
            </ColorSchemeSwatchGroup>

            <HctColorPicker className="gap-3" value={seedColor} onValueChange={setSeedColor}>
              <HctColorPickerHexField label={isZh ? "Hex 源颜色" : "Hex Source Color"} />
              <HctColorPickerSliders>
                <HctColorPickerSlider channel="hue" label={isZh ? "色相" : "Hue"} />
                <HctColorPickerSlider channel="chroma" label={isZh ? "色度" : "Chroma"} />
                <HctColorPickerSlider channel="tone" label={isZh ? "色调" : "Tone"} />
              </HctColorPickerSliders>
            </HctColorPicker>
          </section>

          <section className="flex flex-col gap-2.5">
            <div className="flex flex-col gap-1">
              <h3 className={sectionTitle}>{isZh ? "配色方案风格" : "Scheme Style"}</h3>
              <p className={sectionDesc}>
                {isZh
                  ? "源颜色如何延展到主色、辅助色、第三色和中性表面。"
                  : "How the source color spreads across the primary, secondary and tertiary colors and the neutral surfaces."}
              </p>
            </div>

            <ColorSchemeSwatchGroup
              aria-label={isZh ? "配色方案风格" : "Scheme Style"}
              value={variant}
              onValueChange={(next) => setVariant(next as ThemeVariant)}
            >
              {variantSwatches.map((item) => (
                <ColorSchemeSwatch
                  key={item.id}
                  value={item.id}
                  label={item.label}
                  colors={item.colors}
                />
              ))}
            </ColorSchemeSwatchGroup>

            {selectedVariant && (
              <div className="bg-surface-container dark:bg-surface-container-high rounded-large flex flex-col gap-0.5 px-4 py-3">
                <span className="text-on-surface text-sm font-medium">{selectedVariant.label}</span>
                <span className="text-on-surface-variant text-xs leading-5">
                  {selectedVariant.summary}
                </span>
              </div>
            )}
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h3 className={sectionTitle}>
                {isZh ? "对比度与颜色规范" : "Contrast and Color Spec"}
              </h3>
              <p className={sectionDesc}>
                {isZh
                  ? "提高对比度以提升可读性，或在 2025 Expressive 与 2021 Material You 的色调曲线之间切换。"
                  : "Raise the contrast for legibility, or switch between the 2025 Expressive and the 2021 Material You tone curves."}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <span className={fieldLabel}>{isZh ? "对比度" : "Contrast"}</span>
              <SegmentedButton
                aria-label={isZh ? "对比度" : "Contrast"}
                className="w-full"
                value={String(contrastLevel)}
                onValueChange={(next) => {
                  if (next) setContrastLevel(Number(next));
                }}
              >
                {CONTRAST_OPTIONS.map((option) => (
                  <SegmentedButtonItem
                    key={option.value}
                    value={String(option.value)}
                    className="flex-1"
                  >
                    {isZh ? option.zh : option.en}
                  </SegmentedButtonItem>
                ))}
              </SegmentedButton>
            </div>

            <div className="flex flex-col gap-2">
              <span className={fieldLabel}>{isZh ? "颜色规范" : "Color Spec"}</span>
              <SegmentedButton
                aria-label={isZh ? "颜色规范" : "Color Spec"}
                className="w-full"
                value={specVersion}
                onValueChange={(next) => {
                  if (next) setSpecVersion(next as ThemeSpecVersion);
                }}
              >
                {SPEC_OPTIONS.map((option) => (
                  <SegmentedButtonItem key={option.value} value={option.value} className="flex-1">
                    {option.label}
                  </SegmentedButtonItem>
                ))}
              </SegmentedButton>
              {activeSpec && <p className={sectionDesc}>{isZh ? activeSpec.zh : activeSpec.en}</p>}
            </div>
          </section>
        </div>
      </PopoverContent>
    </Popover>
  );
}
