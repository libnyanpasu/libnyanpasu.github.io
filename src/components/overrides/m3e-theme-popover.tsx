import DarkModeRounded from "~icons/material-symbols/dark-mode-rounded";
import LightModeRounded from "~icons/material-symbols/light-mode-rounded";
import PaletteRounded from "~icons/material-symbols/palette-rounded";
import RestartAltRounded from "~icons/material-symbols/restart-alt-rounded";
import SettingsBrightnessRounded from "~icons/material-symbols/settings-brightness-rounded";
import { useEffect, useMemo, useState, type ReactNode } from "react";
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
  ScrollArea,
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

const SPEC_OPTIONS: readonly { value: ThemeSpecVersion; label: string }[] = [
  { value: "2025", label: "M3 Expressive · 2025" },
  { value: "2021", label: "Material You · 2021" },
];

const VARIANT_ZH: Record<string, string> = {
  tonalSpot: "色调点缀",
  expressive: "表现力",
  vibrant: "鲜艳",
  fidelity: "保真",
  content: "内容",
  neutral: "中性",
  monochrome: "单色",
  rainbow: "彩虹",
  fruitSalad: "水果沙拉",
};

// Equal-width columns keep the preset and scheme swatches on one rhythm.
const SWATCH_GRID = "grid grid-cols-5 justify-items-center gap-y-2 p-0";
const SWATCH_SIZE = "size-14";

function Section({
  title,
  value,
  children,
}: {
  title: string;
  value?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-on-surface text-sm font-semibold">{title}</h3>
        {value && <span className="text-on-surface-variant text-xs">{value}</span>}
      </div>
      {children}
    </section>
  );
}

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
          label: isZh ? (zh ?? spec.label) : spec.label,
          colors: swatchColors(seedColor, spec.id, contrastLevel, specVersion, resolvedMode),
        };
      }),
    [seedColor, contrastLevel, specVersion, resolvedMode, isZh],
  );

  const selectedVariant = variantSwatches.find((item) => item.id === variant);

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

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="basic"
          icon
          className="text-on-secondary-container hover:bg-on-secondary-container/10 size-9 min-w-0 shrink-0"
          aria-label={isZh ? "打开 M3E 主题工作台" : "Open M3E Theme Studio"}
        >
          <PaletteRounded className="size-5" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        sideOffset={12}
        className="flex max-h-[85vh] w-[26rem] flex-col overflow-hidden p-0"
      >
        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-5 p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-on-surface text-base font-semibold">
                {isZh ? "主题工作台" : "Theme Studio"}
              </h2>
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

            <Section title={isZh ? "源颜色" : "Source Color"}>
              <ColorSchemeSwatchGroup
                aria-label={isZh ? "预设" : "Presets"}
                className={SWATCH_GRID}
                value={seedColor.toLowerCase()}
                onValueChange={setSeedColor}
              >
                {presetSwatches.map((preset) => (
                  <ColorSchemeSwatch
                    key={preset.hex}
                    value={preset.hex.toLowerCase()}
                    label={preset.name}
                    colors={preset.colors}
                    className={SWATCH_SIZE}
                  />
                ))}
              </ColorSchemeSwatchGroup>

              <HctColorPicker className="gap-3" value={seedColor} onValueChange={setSeedColor}>
                <HctColorPickerHexField label="Hex" />
                <HctColorPickerSliders>
                  <HctColorPickerSlider channel="hue" label={isZh ? "色相" : "Hue"} />
                  <HctColorPickerSlider channel="chroma" label={isZh ? "色度" : "Chroma"} />
                  <HctColorPickerSlider channel="tone" label={isZh ? "色调" : "Tone"} />
                </HctColorPickerSliders>
              </HctColorPicker>
            </Section>

            <Section title={isZh ? "配色方案" : "Scheme"} value={selectedVariant?.label}>
              <ColorSchemeSwatchGroup
                aria-label={isZh ? "配色方案" : "Scheme"}
                className={SWATCH_GRID}
                value={variant}
                onValueChange={(next) => setVariant(next as ThemeVariant)}
              >
                {variantSwatches.map((item) => (
                  <ColorSchemeSwatch
                    key={item.id}
                    value={item.id}
                    label={item.label}
                    colors={item.colors}
                    className={SWATCH_SIZE}
                  />
                ))}
              </ColorSchemeSwatchGroup>
            </Section>

            <Section title={isZh ? "对比度" : "Contrast"}>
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
            </Section>

            <Section title={isZh ? "颜色规范" : "Color Spec"}>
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
            </Section>
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
