export const REPORT_FONT_FAMILY = "Outfit";

export const REPORT_FONT_STACK = `"${REPORT_FONT_FAMILY}", ui-sans-serif, system-ui, sans-serif`;

export const GOOGLE_FONTS_OUTFIT_URL =
  "https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap";

export const reportBrandColors = {
  foreground: "#111827",
  muted: "#6b7280",
  body: "#374151",
  border: "#e5e7eb",
  primary: "#059669",
  primaryLight: "#ecfdf5",
  amberBg: "#fffbeb",
  amberText: "#92400e",
  risk: "#b91c1c",
  card: "#ffffff",
  background: "#f8fafc",
} as const;

export const OUTFIT_FONT_FILES = {
  regular:
    "https://cdn.jsdelivr.net/fontsource/fonts/outfit@5.2.8/latin-400-normal.woff",
  medium:
    "https://cdn.jsdelivr.net/fontsource/fonts/outfit@5.2.8/latin-500-normal.woff",
  semibold:
    "https://cdn.jsdelivr.net/fontsource/fonts/outfit@5.2.8/latin-600-normal.woff",
  bold: "https://cdn.jsdelivr.net/fontsource/fonts/outfit@5.2.8/latin-700-normal.woff",
} as const;
