import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useCinematicLayout } from "./layout";
import { displayFamily, hexToRgba, interFamily, normalizeAccent, palette } from "./theme";

export type Stat = {
  label: string;
  value: string | number;
  detail?: string;
  accent?: string;
};

const parseNumeric = (
  value: string | number,
): { prefix: string; number: number; decimals: number; suffix: string } => {
  if (typeof value === "number") {
    return {
      prefix: "",
      number: value,
      decimals: Number.isInteger(value) ? 0 : 2,
      suffix: "",
    };
  }
  const match = value.match(/^([^\d-]*)(-?[\d,]+(?:\.\d+)?)(.*)$/);
  if (!match) return { prefix: "", number: 0, decimals: 0, suffix: value };
  const numeric = Number(match[2].replace(/,/g, ""));
  const decimals = match[2].includes(".") ? match[2].split(".")[1].length : 0;
  return {
    prefix: match[1],
    number: Number.isFinite(numeric) ? numeric : 0,
    decimals,
    suffix: match[3],
  };
};

const formatCount = (
  value: number,
  decimals: number,
  grouped: boolean,
): string => {
  const fixed = value.toFixed(decimals);
  if (!grouped) return fixed;
  const [whole, fraction] = fixed.split(".");
  const withSeparators = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${withSeparators}.${fraction}` : withSeparators;
};

const StatTile: React.FC<{
  stat: Stat;
  index: number;
  accent: string;
  compact: boolean;
}> = ({ stat, index, accent, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = normalizeAccent(stat.accent ?? accent);
  const enter = spring({
    frame,
    fps,
    delay: 8 + index * 5,
    durationInFrames: 24,
    config: { damping: 200 },
  });
  const parsed = parseNumeric(stat.value);
  const count = spring({
    frame,
    fps,
    delay: 12 + index * 5,
    durationInFrames: 34,
    config: { damping: 200 },
  });
  const current = parsed.number * interpolate(count, [0, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const grouped = !parsed.suffix.trim() || /^[a-zA-Z%°]+$/.test(parsed.suffix.trim());
  const shown =
    parsed.number === 0
      ? String(stat.value)
      : `${parsed.prefix}${formatCount(current, parsed.decimals, grouped)}${parsed.suffix}`;

  return (
    <div
      style={{
        flex: "1 1 0",
        minWidth: compact ? "44%" : 0,
        padding: compact ? "18px 18px 16px" : "22px 24px 20px",
        borderRadius: 18,
        border: `1px solid ${hexToRgba(color, 0.26)}`,
        background: `linear-gradient(160deg, ${hexToRgba(color, 0.11)}, rgba(255,255,255,0.018) 58%)`,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 20}px)`,
        boxShadow: "0 16px 40px rgba(0,0,0,0.28)",
      }}
    >
      <div
        style={{
          fontFamily: displayFamily,
          fontSize: compact ? 11 : 12,
          letterSpacing: 3.2,
          textTransform: "uppercase",
          color: palette.muted,
          marginBottom: 10,
        }}
      >
        {stat.label}
      </div>
      <div
        style={{
          fontFamily: displayFamily,
          fontSize: compact ? 46 : 54,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: -1.8,
          color: palette.ink,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {shown}
      </div>
      {stat.detail ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: interFamily,
            fontSize: compact ? 14 : 16,
            lineHeight: 1.35,
            color: palette.body,
            opacity: 0.8,
          }}
        >
          {stat.detail}
        </div>
      ) : null}
    </div>
  );
};

export const StatsGrid: React.FC<{
  stats: Stat[];
  accent?: string;
}> = ({ stats, accent = palette.amber }) => {
  const { isVertical } = useCinematicLayout();
  if (!stats.length) return null;
  const rows: Stat[][] = [];
  const perRow = isVertical ? 2 : Math.min(3, stats.length);
  for (let index = 0; index < stats.length; index += perRow) {
    rows.push(stats.slice(index, index + perRow));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: isVertical ? 14 : 16 }}>
      {rows.map((row, rowIndex) => (
        <div key={rowIndex} style={{ display: "flex", gap: isVertical ? 14 : 16 }}>
          {row.map((stat, index) => (
            <StatTile
              key={`${stat.label}-${rowIndex}-${index}`}
              stat={stat}
              index={rowIndex * perRow + index}
              accent={accent}
              compact={isVertical}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
