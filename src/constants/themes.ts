export type ThemeId =
  | "blossom"
  | "light"
  | "dark"
  | "midnight"
  | "macos"
  | "orange"
  | "golden"
  | "ocean"
  | "forest"
  | "lavender"
  | "cyber"
  | "sunset"
  | "slate"
  | "mono";

export interface ThemeTokens {
  colorScheme: "light" | "dark";
  glass?: boolean;
  liquidGlass?: boolean;
  bgApp: string;
  bgHeader: string;
  bgSidebar: string;
  bgSurface: string;
  bgCard: string;
  bgElevated: string;
  border: string;
  borderStrong: string;
  accent: string;
  accentHover: string;
  accentMuted: string;
  accentGlow: string;
  textOnAccent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textFaint: string;
  hoverBg: string;
  bannerText: string;
  shadowColor: string;
  sidebarTrack: string;
  playerFrame: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  preview: [string, string, string];
  tokens: ThemeTokens;
}

export const DEFAULT_THEME_ID: ThemeId = "blossom";

export const THEME_ORDER: ThemeId[] = [
  "blossom",
  "light",
  "macos",
  "orange",
  "golden",
  "ocean",
  "forest",
  "lavender",
  "slate",
  "dark",
  "midnight",
  "cyber",
  "sunset",
  "mono",
];

function t(
  partial: ThemeTokens & { colorScheme: "light" | "dark"; glass?: boolean; liquidGlass?: boolean }
): ThemeTokens {
  return partial;
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  blossom: {
    id: "blossom",
    name: "Blossom",
    description: "Soft pink with transparent rose accents",
    preview: ["#ec4899", "#fff5f8", "#fce7f3"],
    tokens: t({
      colorScheme: "light",
      bgApp: "#fff5f8",
      bgHeader: "#fffbfc",
      bgSidebar: "#fff8fa",
      bgSurface: "#ffffff",
      bgCard: "rgba(252, 231, 243, 0.65)",
      bgElevated: "#fce7f3",
      border: "rgba(236, 72, 153, 0.14)",
      borderStrong: "rgba(236, 72, 153, 0.22)",
      accent: "#ec4899",
      accentHover: "#db2777",
      accentMuted: "rgba(236, 72, 153, 0.14)",
      accentGlow: "rgba(236, 72, 153, 0.24)",
      textOnAccent: "#ffffff",
      textPrimary: "#3b2a32",
      textSecondary: "rgba(59, 42, 50, 0.78)",
      textMuted: "rgba(59, 42, 50, 0.52)",
      textFaint: "rgba(59, 42, 50, 0.36)",
      hoverBg: "rgba(236, 72, 153, 0.07)",
      bannerText: "rgba(59, 42, 50, 0.65)",
      shadowColor: "rgba(236, 72, 153, 0.1)",
      sidebarTrack: "rgba(236, 72, 153, 0.08)",
      playerFrame: "rgba(252, 231, 243, 0.9)",
    }),
  },
  light: {
    id: "light",
    name: "Light",
    description: "Clean minimal white",
    preview: ["#6366f1", "#f8fafc", "#f1f5f9"],
    tokens: t({
      colorScheme: "light",
      bgApp: "#f8fafc",
      bgHeader: "#ffffff",
      bgSidebar: "#ffffff",
      bgSurface: "#ffffff",
      bgCard: "#f1f5f9",
      bgElevated: "#e2e8f0",
      border: "rgba(15, 23, 42, 0.1)",
      borderStrong: "rgba(15, 23, 42, 0.14)",
      accent: "#6366f1",
      accentHover: "#4f46e5",
      accentMuted: "rgba(99, 102, 241, 0.12)",
      accentGlow: "rgba(99, 102, 241, 0.2)",
      textOnAccent: "#ffffff",
      textPrimary: "#0f172a",
      textSecondary: "rgba(15, 23, 42, 0.78)",
      textMuted: "rgba(15, 23, 42, 0.52)",
      textFaint: "rgba(15, 23, 42, 0.36)",
      hoverBg: "rgba(15, 23, 42, 0.05)",
      bannerText: "rgba(15, 23, 42, 0.65)",
      shadowColor: "rgba(15, 23, 42, 0.08)",
      sidebarTrack: "rgba(15, 23, 42, 0.06)",
      playerFrame: "#e2e8f0",
    }),
  },
  macos: {
    id: "macos",
    name: "Liquid Glass",
    description: "Frosted liquid glass with vibrant wallpaper",
    preview: ["#007AFF", "#AF52DE", "rgba(255,255,255,0.25)"],
    tokens: t({
      colorScheme: "dark",
      glass: true,
      liquidGlass: true,
      bgApp: "transparent",
      bgHeader: "rgba(255, 255, 255, 0.08)",
      bgSidebar: "rgba(255, 255, 255, 0.06)",
      bgSurface: "rgba(255, 255, 255, 0.1)",
      bgCard: "rgba(255, 255, 255, 0.18)",
      bgElevated: "rgba(255, 255, 255, 0.28)",
      border: "rgba(255, 255, 255, 0.28)",
      borderStrong: "rgba(255, 255, 255, 0.42)",
      accent: "#5AC8FA",
      accentHover: "#007AFF",
      accentMuted: "rgba(0, 122, 255, 0.22)",
      accentGlow: "rgba(90, 200, 250, 0.35)",
      textOnAccent: "#ffffff",
      textPrimary: "#ffffff",
      textSecondary: "rgba(255, 255, 255, 0.82)",
      textMuted: "rgba(255, 255, 255, 0.58)",
      textFaint: "rgba(255, 255, 255, 0.42)",
      hoverBg: "rgba(255, 255, 255, 0.14)",
      bannerText: "rgba(255, 255, 255, 0.75)",
      shadowColor: "rgba(0, 0, 0, 0.28)",
      sidebarTrack: "rgba(255, 255, 255, 0.1)",
      playerFrame: "rgba(255, 255, 255, 0.12)",
    }),
  },
  orange: {
    id: "orange",
    name: "Light Orange",
    description: "Warm peachy citrus tones",
    preview: ["#f97316", "#fff7ed", "#ffedd5"],
    tokens: t({
      colorScheme: "light",
      bgApp: "#fff7ed",
      bgHeader: "#fffcf5",
      bgSidebar: "#fffaf0",
      bgSurface: "#ffffff",
      bgCard: "rgba(255, 237, 213, 0.75)",
      bgElevated: "#fed7aa",
      border: "rgba(249, 115, 22, 0.16)",
      borderStrong: "rgba(249, 115, 22, 0.24)",
      accent: "#f97316",
      accentHover: "#ea580c",
      accentMuted: "rgba(249, 115, 22, 0.14)",
      accentGlow: "rgba(249, 115, 22, 0.22)",
      textOnAccent: "#ffffff",
      textPrimary: "#431407",
      textSecondary: "rgba(67, 20, 7, 0.78)",
      textMuted: "rgba(67, 20, 7, 0.52)",
      textFaint: "rgba(67, 20, 7, 0.36)",
      hoverBg: "rgba(249, 115, 22, 0.08)",
      bannerText: "rgba(67, 20, 7, 0.65)",
      shadowColor: "rgba(249, 115, 22, 0.1)",
      sidebarTrack: "rgba(249, 115, 22, 0.08)",
      playerFrame: "rgba(255, 237, 213, 0.9)",
    }),
  },
  golden: {
    id: "golden",
    name: "Golden",
    description: "Rich amber and honey gold",
    preview: ["#d97706", "#fffbeb", "#fef3c7"],
    tokens: t({
      colorScheme: "light",
      bgApp: "#fffbeb",
      bgHeader: "#fffef5",
      bgSidebar: "#fffdf0",
      bgSurface: "#ffffff",
      bgCard: "rgba(254, 243, 199, 0.75)",
      bgElevated: "#fde68a",
      border: "rgba(217, 119, 6, 0.16)",
      borderStrong: "rgba(217, 119, 6, 0.24)",
      accent: "#d97706",
      accentHover: "#b45309",
      accentMuted: "rgba(217, 119, 6, 0.14)",
      accentGlow: "rgba(217, 119, 6, 0.22)",
      textOnAccent: "#ffffff",
      textPrimary: "#451a03",
      textSecondary: "rgba(69, 26, 3, 0.78)",
      textMuted: "rgba(69, 26, 3, 0.52)",
      textFaint: "rgba(69, 26, 3, 0.36)",
      hoverBg: "rgba(217, 119, 6, 0.08)",
      bannerText: "rgba(69, 26, 3, 0.65)",
      shadowColor: "rgba(217, 119, 6, 0.1)",
      sidebarTrack: "rgba(217, 119, 6, 0.08)",
      playerFrame: "rgba(254, 243, 199, 0.9)",
    }),
  },
  ocean: {
    id: "ocean",
    name: "Ocean",
    description: "Cool aqua and sea blue",
    preview: ["#0891b2", "#f0fdfa", "#ccfbf1"],
    tokens: t({
      colorScheme: "light",
      bgApp: "#f0fdfa",
      bgHeader: "#f8fffe",
      bgSidebar: "#f5fffd",
      bgSurface: "#ffffff",
      bgCard: "rgba(204, 251, 241, 0.7)",
      bgElevated: "#99f6e4",
      border: "rgba(8, 145, 178, 0.14)",
      borderStrong: "rgba(8, 145, 178, 0.22)",
      accent: "#0891b2",
      accentHover: "#0e7490",
      accentMuted: "rgba(8, 145, 178, 0.12)",
      accentGlow: "rgba(8, 145, 178, 0.2)",
      textOnAccent: "#ffffff",
      textPrimary: "#134e4a",
      textSecondary: "rgba(19, 78, 74, 0.78)",
      textMuted: "rgba(19, 78, 74, 0.52)",
      textFaint: "rgba(19, 78, 74, 0.36)",
      hoverBg: "rgba(8, 145, 178, 0.07)",
      bannerText: "rgba(19, 78, 74, 0.65)",
      shadowColor: "rgba(8, 145, 178, 0.1)",
      sidebarTrack: "rgba(8, 145, 178, 0.08)",
      playerFrame: "rgba(204, 251, 241, 0.9)",
    }),
  },
  forest: {
    id: "forest",
    name: "Forest",
    description: "Calm sage and emerald green",
    preview: ["#16a34a", "#f0fdf4", "#dcfce7"],
    tokens: t({
      colorScheme: "light",
      bgApp: "#f0fdf4",
      bgHeader: "#f8fff9",
      bgSidebar: "#f5fff7",
      bgSurface: "#ffffff",
      bgCard: "rgba(220, 252, 231, 0.75)",
      bgElevated: "#bbf7d0",
      border: "rgba(22, 163, 74, 0.14)",
      borderStrong: "rgba(22, 163, 74, 0.22)",
      accent: "#16a34a",
      accentHover: "#15803d",
      accentMuted: "rgba(22, 163, 74, 0.12)",
      accentGlow: "rgba(22, 163, 74, 0.2)",
      textOnAccent: "#ffffff",
      textPrimary: "#14532d",
      textSecondary: "rgba(20, 83, 45, 0.78)",
      textMuted: "rgba(20, 83, 45, 0.52)",
      textFaint: "rgba(20, 83, 45, 0.36)",
      hoverBg: "rgba(22, 163, 74, 0.07)",
      bannerText: "rgba(20, 83, 45, 0.65)",
      shadowColor: "rgba(22, 163, 74, 0.1)",
      sidebarTrack: "rgba(22, 163, 74, 0.08)",
      playerFrame: "rgba(220, 252, 231, 0.9)",
    }),
  },
  lavender: {
    id: "lavender",
    name: "Lavender",
    description: "Soft violet and lilac",
    preview: ["#8b5cf6", "#f5f3ff", "#ede9fe"],
    tokens: t({
      colorScheme: "light",
      bgApp: "#f5f3ff",
      bgHeader: "#faf8ff",
      bgSidebar: "#f8f6ff",
      bgSurface: "#ffffff",
      bgCard: "rgba(237, 233, 254, 0.75)",
      bgElevated: "#ddd6fe",
      border: "rgba(139, 92, 246, 0.14)",
      borderStrong: "rgba(139, 92, 246, 0.22)",
      accent: "#8b5cf6",
      accentHover: "#7c3aed",
      accentMuted: "rgba(139, 92, 246, 0.12)",
      accentGlow: "rgba(139, 92, 246, 0.2)",
      textOnAccent: "#ffffff",
      textPrimary: "#2e1065",
      textSecondary: "rgba(46, 16, 101, 0.78)",
      textMuted: "rgba(46, 16, 101, 0.52)",
      textFaint: "rgba(46, 16, 101, 0.36)",
      hoverBg: "rgba(139, 92, 246, 0.07)",
      bannerText: "rgba(46, 16, 101, 0.65)",
      shadowColor: "rgba(139, 92, 246, 0.1)",
      sidebarTrack: "rgba(139, 92, 246, 0.08)",
      playerFrame: "rgba(237, 233, 254, 0.9)",
    }),
  },
  slate: {
    id: "slate",
    name: "Slate",
    description: "Professional cool gray",
    preview: ["#64748b", "#f8fafc", "#e2e8f0"],
    tokens: t({
      colorScheme: "light",
      bgApp: "#f8fafc",
      bgHeader: "#ffffff",
      bgSidebar: "#f1f5f9",
      bgSurface: "#ffffff",
      bgCard: "#e2e8f0",
      bgElevated: "#cbd5e1",
      border: "rgba(100, 116, 139, 0.14)",
      borderStrong: "rgba(100, 116, 139, 0.22)",
      accent: "#475569",
      accentHover: "#334155",
      accentMuted: "rgba(71, 85, 105, 0.1)",
      accentGlow: "rgba(71, 85, 105, 0.18)",
      textOnAccent: "#ffffff",
      textPrimary: "#0f172a",
      textSecondary: "rgba(15, 23, 42, 0.78)",
      textMuted: "rgba(15, 23, 42, 0.52)",
      textFaint: "rgba(15, 23, 42, 0.36)",
      hoverBg: "rgba(15, 23, 42, 0.05)",
      bannerText: "rgba(15, 23, 42, 0.65)",
      shadowColor: "rgba(15, 23, 42, 0.08)",
      sidebarTrack: "rgba(15, 23, 42, 0.06)",
      playerFrame: "#cbd5e1",
    }),
  },
  dark: {
    id: "dark",
    name: "Dark",
    description: "Classic dark mode",
    preview: ["#f472b6", "#090b10", "#161a24"],
    tokens: t({
      colorScheme: "dark",
      bgApp: "#090b10",
      bgHeader: "#090b10",
      bgSidebar: "#0a0c12",
      bgSurface: "#11141c",
      bgCard: "#161a24",
      bgElevated: "#1c2130",
      border: "rgba(255, 255, 255, 0.07)",
      borderStrong: "rgba(255, 255, 255, 0.1)",
      accent: "#f472b6",
      accentHover: "#ec4899",
      accentMuted: "rgba(244, 114, 182, 0.16)",
      accentGlow: "rgba(244, 114, 182, 0.26)",
      textOnAccent: "#ffffff",
      textPrimary: "#ffffff",
      textSecondary: "rgba(255, 255, 255, 0.75)",
      textMuted: "rgba(255, 255, 255, 0.45)",
      textFaint: "rgba(255, 255, 255, 0.3)",
      hoverBg: "rgba(255, 255, 255, 0.06)",
      bannerText: "rgba(255, 255, 255, 0.6)",
      shadowColor: "rgba(0, 0, 0, 0.4)",
      sidebarTrack: "rgba(255, 255, 255, 0.04)",
      playerFrame: "#000000",
    }),
  },
  midnight: {
    id: "midnight",
    name: "Midnight",
    description: "Deep blue-black night sky",
    preview: ["#60a5fa", "#020617", "#0f172a"],
    tokens: t({
      colorScheme: "dark",
      bgApp: "#020617",
      bgHeader: "#020617",
      bgSidebar: "#030712",
      bgSurface: "#0f172a",
      bgCard: "#1e293b",
      bgElevated: "#334155",
      border: "rgba(96, 165, 250, 0.1)",
      borderStrong: "rgba(96, 165, 250, 0.16)",
      accent: "#60a5fa",
      accentHover: "#3b82f6",
      accentMuted: "rgba(96, 165, 250, 0.14)",
      accentGlow: "rgba(96, 165, 250, 0.24)",
      textOnAccent: "#ffffff",
      textPrimary: "#f1f5f9",
      textSecondary: "rgba(241, 245, 249, 0.75)",
      textMuted: "rgba(241, 245, 249, 0.45)",
      textFaint: "rgba(241, 245, 249, 0.3)",
      hoverBg: "rgba(96, 165, 250, 0.08)",
      bannerText: "rgba(241, 245, 249, 0.6)",
      shadowColor: "rgba(0, 0, 0, 0.5)",
      sidebarTrack: "rgba(96, 165, 250, 0.06)",
      playerFrame: "#0f172a",
    }),
  },
  cyber: {
    id: "cyber",
    name: "Cyber",
    description: "Neon purple on deep void",
    preview: ["#a855f7", "#0a0014", "#1a0a2e"],
    tokens: t({
      colorScheme: "dark",
      bgApp: "#0a0014",
      bgHeader: "#0a0014",
      bgSidebar: "#0d001a",
      bgSurface: "#140024",
      bgCard: "#1a0a2e",
      bgElevated: "#2d1b4e",
      border: "rgba(168, 85, 247, 0.14)",
      borderStrong: "rgba(168, 85, 247, 0.22)",
      accent: "#a855f7",
      accentHover: "#9333ea",
      accentMuted: "rgba(168, 85, 247, 0.16)",
      accentGlow: "rgba(168, 85, 247, 0.28)",
      textOnAccent: "#ffffff",
      textPrimary: "#f3e8ff",
      textSecondary: "rgba(243, 232, 255, 0.75)",
      textMuted: "rgba(243, 232, 255, 0.45)",
      textFaint: "rgba(243, 232, 255, 0.3)",
      hoverBg: "rgba(168, 85, 247, 0.1)",
      bannerText: "rgba(243, 232, 255, 0.6)",
      shadowColor: "rgba(168, 85, 247, 0.15)",
      sidebarTrack: "rgba(168, 85, 247, 0.08)",
      playerFrame: "#140024",
    }),
  },
  sunset: {
    id: "sunset",
    name: "Sunset",
    description: "Warm dusk orange and coral",
    preview: ["#fb7185", "#1c0a0a", "#2d1515"],
    tokens: t({
      colorScheme: "dark",
      bgApp: "#1c0a0a",
      bgHeader: "#1c0a0a",
      bgSidebar: "#220e0e",
      bgSurface: "#2d1515",
      bgCard: "#3d1f1f",
      bgElevated: "#4d2828",
      border: "rgba(251, 113, 133, 0.12)",
      borderStrong: "rgba(251, 113, 133, 0.2)",
      accent: "#fb7185",
      accentHover: "#f43f5e",
      accentMuted: "rgba(251, 113, 133, 0.14)",
      accentGlow: "rgba(251, 113, 133, 0.24)",
      textOnAccent: "#ffffff",
      textPrimary: "#fff1f2",
      textSecondary: "rgba(255, 241, 242, 0.75)",
      textMuted: "rgba(255, 241, 242, 0.45)",
      textFaint: "rgba(255, 241, 242, 0.3)",
      hoverBg: "rgba(251, 113, 133, 0.1)",
      bannerText: "rgba(255, 241, 242, 0.6)",
      shadowColor: "rgba(0, 0, 0, 0.45)",
      sidebarTrack: "rgba(251, 113, 133, 0.08)",
      playerFrame: "#2d1515",
    }),
  },
  mono: {
    id: "mono",
    name: "Mono",
    description: "High-contrast monochrome",
    preview: ["#ffffff", "#000000", "#1a1a1a"],
    tokens: t({
      colorScheme: "dark",
      bgApp: "#000000",
      bgHeader: "#000000",
      bgSidebar: "#0a0a0a",
      bgSurface: "#111111",
      bgCard: "#1a1a1a",
      bgElevated: "#262626",
      border: "rgba(255, 255, 255, 0.1)",
      borderStrong: "rgba(255, 255, 255, 0.16)",
      accent: "#ffffff",
      accentHover: "#e5e5e5",
      accentMuted: "rgba(255, 255, 255, 0.1)",
      accentGlow: "rgba(255, 255, 255, 0.18)",
      textOnAccent: "#000000",
      textPrimary: "#ffffff",
      textSecondary: "rgba(255, 255, 255, 0.75)",
      textMuted: "rgba(255, 255, 255, 0.45)",
      textFaint: "rgba(255, 255, 255, 0.3)",
      hoverBg: "rgba(255, 255, 255, 0.06)",
      bannerText: "rgba(255, 255, 255, 0.6)",
      shadowColor: "rgba(0, 0, 0, 0.5)",
      sidebarTrack: "rgba(255, 255, 255, 0.04)",
      playerFrame: "#111111",
    }),
  },
};

export const THEME_LIST = THEME_ORDER.map((id) => THEMES[id]);

export function normalizeThemeId(value: unknown): ThemeId {
  if (typeof value === "string" && value in THEMES) {
    return value as ThemeId;
  }
  if (value === "light") return "blossom";
  if (value === "dark") return "dark";
  return DEFAULT_THEME_ID;
}

export function isDarkTheme(themeId: ThemeId): boolean {
  return THEMES[themeId]?.tokens.colorScheme === "dark";
}

export function getNextThemeId(current: ThemeId): ThemeId {
  const idx = THEME_ORDER.indexOf(current);
  const next = idx < 0 ? 0 : (idx + 1) % THEME_ORDER.length;
  return THEME_ORDER[next];
}

const CSS_VAR_MAP: Record<keyof ThemeTokens, string> = {
  colorScheme: "--color-scheme",
  glass: "--glass",
  liquidGlass: "--liquid-glass",
  bgApp: "--bg-app",
  bgHeader: "--bg-header",
  bgSidebar: "--bg-sidebar",
  bgSurface: "--bg-surface",
  bgCard: "--bg-card",
  bgElevated: "--bg-elevated",
  border: "--border",
  borderStrong: "--border-strong",
  accent: "--accent",
  accentHover: "--accent-hover",
  accentMuted: "--accent-muted",
  accentGlow: "--accent-glow",
  textOnAccent: "--text-on-accent",
  textPrimary: "--text-primary",
  textSecondary: "--text-secondary",
  textMuted: "--text-muted",
  textFaint: "--text-faint",
  hoverBg: "--hover-bg",
  bannerText: "--banner-text",
  shadowColor: "--shadow-color",
  sidebarTrack: "--sidebar-track",
  playerFrame: "--player-frame",
};

export function applyTheme(themeId: ThemeId): void {
  const theme = THEMES[normalizeThemeId(themeId)];
  const root = document.documentElement;
  const { tokens } = theme;

  root.setAttribute("data-theme", tokens.colorScheme);
  root.setAttribute("data-theme-id", theme.id);
  root.style.colorScheme = tokens.colorScheme;

  if (tokens.glass) {
    root.classList.add("theme-glass");
  } else {
    root.classList.remove("theme-glass");
  }

  if (tokens.liquidGlass) {
    root.classList.add("theme-liquid-glass");
  } else {
    root.classList.remove("theme-liquid-glass");
  }

  for (const [key, cssVar] of Object.entries(CSS_VAR_MAP)) {
    if (key === "colorScheme" || key === "glass" || key === "liquidGlass") continue;
    const value = tokens[key as keyof ThemeTokens];
    if (typeof value === "string") {
      root.style.setProperty(cssVar, value);
    }
  }
}
