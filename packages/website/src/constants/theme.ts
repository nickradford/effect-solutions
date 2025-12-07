export const THEME_MODES = ["light", "dark"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const DEFAULT_THEME: ThemeMode = "dark";
export const THEME_STORAGE_KEY = "effect-solutions-theme";
