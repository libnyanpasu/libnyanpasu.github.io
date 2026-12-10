import AutoModeRounded from "~icons/material-symbols/settings-brightness-rounded";
import DarkModeRounded from "~icons/material-symbols/dark-mode-rounded";
import LightModeRounded from "~icons/material-symbols/light-mode-rounded";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@nyanpasu/ui";
import { cn } from "@nyanpasu/utils";
import { useEffect, useState } from "react";
import {
  applyStarlightMode,
  readThemeMode,
  THEME_MODE_EVENT,
  type ThemeMode,
} from "@/lib/theme-mode";

export default function ThemeModeSelect({
  locale = "en",
  className,
  compact = true,
}: {
  locale?: "en" | "zh-cn";
  className?: string;
  /** Collapse to the icon on narrow screens. */
  compact?: boolean;
}) {
  const isZh = locale === "zh-cn";
  const [mode, setMode] = useState<ThemeMode>("auto");

  useEffect(() => {
    setMode(readThemeMode());
    const sync = (event: Event) => {
      const next = (event as CustomEvent<ThemeMode>).detail;
      if (next === "light" || next === "dark" || next === "auto") setMode(next);
    };
    window.addEventListener(THEME_MODE_EVENT, sync);
    return () => window.removeEventListener(THEME_MODE_EVENT, sync);
  }, []);

  const handleChange = (next: string) => {
    if (next !== "light" && next !== "dark" && next !== "auto") return;
    setMode(next);
    applyStarlightMode(next);
  };

  const labels: Record<ThemeMode, string> = {
    auto: isZh ? "系统" : "Auto",
    light: isZh ? "浅色" : "Light",
    dark: isZh ? "深色" : "Dark",
  };

  return (
    <Select variant="chip" value={mode} onValueChange={handleChange}>
      <SelectTrigger
        aria-label={isZh ? "选择主题" : "Select theme"}
        className={cn("gap-2 border-0 py-0 text-xs", className)}
      >
        {mode === "dark" ? (
          <DarkModeRounded className="size-4 shrink-0" aria-hidden />
        ) : mode === "light" ? (
          <LightModeRounded className="size-4 shrink-0" aria-hidden />
        ) : (
          <AutoModeRounded className="size-4 shrink-0" aria-hidden />
        )}
        <SelectValue className={compact ? "max-sm:hidden" : undefined} />
      </SelectTrigger>
      <SelectContent className="min-w-36">
        <SelectItem value="auto">{labels.auto}</SelectItem>
        <SelectItem value="light">{labels.light}</SelectItem>
        <SelectItem value="dark">{labels.dark}</SelectItem>
      </SelectContent>
    </Select>
  );
}
