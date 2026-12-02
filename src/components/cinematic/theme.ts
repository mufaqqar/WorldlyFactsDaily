import { displayFamily, interFamily, monoFamily } from "../../fonts";

export { displayFamily, interFamily, monoFamily };

export const palette = {
  void: "#040507",
  obsidian: "#080a0f",
  panel: "#0d1118",
  line: "rgba(255,255,255,0.10)",
  lineStrong: "rgba(255,255,255,0.18)",
  ink: "#f7f4ec",
  body: "#d5d9e2",
  muted: "#98a1b3",
  mutedDeep: "#6b7385",
  amber: "#e8b44a",
  amberSoft: "#f5d489",
  ember: "#d97742",
  sea: "#4aa8c4",
  mist: "#8fb8c9",
} as const;

export const type = {
  kicker: 14,
  label: 12,
  caption: 38,
  body: 24,
  title: 78,
} as const;

export const gradients = {
  night:
    "linear-gradient(180deg, #07090d 0%, #0a0d13 44%, #050609 100%)",
  amber:
    "linear-gradient(90deg, #7a5215 0%, #e8b44a 48%, #f7e2ab 100%)",
  scrim:
    "linear-gradient(180deg, rgba(4,5,7,0.10) 0%, rgba(4,5,7,0.30) 45%, rgba(4,5,7,0.92) 100%)",
  card:
    "linear-gradient(180deg, rgba(255,255,255,0.065), rgba(255,255,255,0.015))",
} as const;

export const normalizeAccent = (value?: string): string => {
  if (!value) return palette.amber;
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim())
    ? value.trim()
    : palette.amber;
};

/** Estimate a display size that keeps a heading on two or three lines. */
export const fitTitleSize = (
  text: string,
  base: number,
  {
    min = 38,
    maxLines = 3,
    maxWidth = 900,
  }: { min?: number; maxLines?: number; maxWidth?: number } = {},
): number => {
  const length = Math.max(1, text.trim().length);
  let size = base;
  while (size > min) {
    const charsPerLine = Math.max(6, maxWidth / (0.52 * size));
    if (Math.ceil(length / charsPerLine) <= maxLines) break;
    size -= 4;
  }
  return Math.max(min, size);
};

export const hexToRgba = (hex: string, alpha: number): string => {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  const number = Number.parseInt(full, 16);
  if (Number.isNaN(number)) return `rgba(232,180,74,${alpha})`;
  const r = (number >> 16) & 255;
  const g = (number >> 8) & 255;
  const b = number & 255;
  return `rgba(${r},${g},${b},${alpha})`;
};
