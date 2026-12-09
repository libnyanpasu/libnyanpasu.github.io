import {
  createTheme,
  DEFAULT_COLOR,
  generateThemeCssVarsForMode,
  getThemeScheme,
  hexFromArgb,
  ThemeMode,
  type CreateThemeOptions,
  type ResolvedThemeMode,
  type Theme,
} from "@nyanpasu/theme";

export const M3E_THEME_STORAGE_KEY = "nyanpasu-docs-m3e-theme-v2";
export const M3E_THEME_STYLE_ID = "nyanpasu-docs-dynamic-theme-vars";

function toKebabCase(input: string): string {
  return input.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

/**
 * Generates both `--color-md-*` + `--syntax-*` (used by `@nyanpasu/ui` and docs M3E shell)
 * and `--md-sys-color-*` (used by existing Home/Download preview stylesheets) from a single
 * 2025 Material 3 Expressive `Theme` palette.
 */
export function generateUnifiedThemeVarsForMode(theme: Theme, mode: ResolvedThemeMode): string {
  const scheme = getThemeScheme(theme, mode);
  let vars = generateThemeCssVarsForMode(theme, mode);

  for (const [role, argb] of Object.entries(scheme)) {
    vars += `--md-sys-color-${toKebabCase(role)}: ${hexFromArgb(argb)};`;
  }

  return vars;
}

export function createM3eThemeCss(
  seedColor: string = DEFAULT_COLOR,
  options: CreateThemeOptions = {},
): string {
  const { palette } = createTheme(seedColor, options);
  const lightVars = generateUnifiedThemeVarsForMode(palette, ThemeMode.LIGHT);
  const darkVars = generateUnifiedThemeVarsForMode(palette, ThemeMode.DARK);

  return (
    `:root, :root[data-theme="light"] {${lightVars}}` +
    `:root.dark, :root[data-theme="dark"] {${darkVars}}`
  );
}
