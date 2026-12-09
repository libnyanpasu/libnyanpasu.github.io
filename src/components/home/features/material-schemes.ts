import { createTheme, getThemeScheme, hexFromArgb, ThemeMode } from "@nyanpasu/theme";

/**
 * Material 3 Expressive (2025 spec) schemes for the seed colours offered by the Material You card,
 * computed directly by `@nyanpasu/theme` (`SchemeTonalSpot`).
 */

export type Scheme = Record<string, string>;
export type SchemePair = Record<"light" | "dark", Scheme>;

export const SEEDS = [
  "#3e64a7",
  "#066b9e",
  "#fa89af",
  "#d490ff",
  "#33ccbb",
  "#61cb93",
  "#f3a81e",
  "#ff9565",
];

function toKebabCase(input: string): string {
  return input.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function toCssRoleMap(scheme: Record<string, number>): Scheme {
  const out: Scheme = {};
  for (const [role, argb] of Object.entries(scheme)) {
    out[`--md-sys-color-${toKebabCase(role)}`] = hexFromArgb(argb);
  }
  return out;
}

export function buildSchemes(seeds = SEEDS): Record<string, SchemePair> {
  return Object.fromEntries(
    seeds.map((seed) => {
      const { palette } = createTheme(seed);
      return [
        seed,
        {
          light: toCssRoleMap(getThemeScheme(palette, ThemeMode.LIGHT)),
          dark: toCssRoleMap(getThemeScheme(palette, ThemeMode.DARK)),
        },
      ];
    }),
  );
}
