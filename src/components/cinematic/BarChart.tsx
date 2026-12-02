import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useCinematicLayout } from "./layout";
import { displayFamily, hexToRgba, interFamily, normalizeAccent, palette } from "./theme";

export type BarItem = {
  label: string;
  value: string | number;
  detail?: string;
  rank?: number;
};

const numeric = (value: string | number): number => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const match = value.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
};

/** Horizontal ranking bars with a sequential grow-in. */
export const RankingBars: React.FC<{
  items: BarItem[];
  accent?: string;
  unit?: string;
}> = ({ items, accent = palette.amber, unit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { isVertical } = useCinematicLayout();
  if (!items.length) return null;

  const values = items.map((item) => Math.abs(numeric(item.value)));
  const max = Math.max(1, ...values);
  const ordered = [...items].sort(
    (a, b) => (a.rank ?? numeric(b.value)) - (b.rank ?? numeric(a.value)),
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: isVertical ? 16 : 14 }}>
      {ordered.map((item, index) => {
        const color = normalizeAccent(accent);
        const enter = spring({
          frame,
          fps,
          delay: 8 + index * 4,
          durationInFrames: 24,
          config: { damping: 200 },
        });
        const grow = spring({
          frame,
          fps,
          delay: 12 + index * 4,
          durationInFrames: 30,
          config: { damping: 200 },
        });
        const ratio = Math.max(0.03, Math.abs(numeric(item.value)) / max);
        const width = interpolate(grow, [0, 1], [0, ratio * 100], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const isLeader = index === 0;

        return (
          <div
            key={`${item.label}-${index}`}
            style={{
              display: "flex",
              alignItems: "center",
              gap: isVertical ? 14 : 18,
              opacity: enter,
              transform: `translateX(${(1 - enter) * -18}px)`,
            }}
          >
            <div
              style={{
                width: isVertical ? 34 : 40,
                fontFamily: displayFamily,
                fontSize: isVertical ? 15 : 17,
                letterSpacing: 1.4,
                color: isLeader ? color : palette.mutedDeep,
                textAlign: "right",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {String(item.rank ?? index + 1).padStart(2, "0")}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 12,
                  marginBottom: 7,
                }}
              >
                <div
                  style={{
                    fontFamily: displayFamily,
                    fontSize: isVertical ? 23 : 25,
                    fontWeight: 600,
                    color: palette.ink,
                    letterSpacing: -0.4,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontFamily: displayFamily,
                    fontSize: isVertical ? 20 : 22,
                    fontWeight: 700,
                    color: isLeader ? color : palette.body,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.value}
                  {unit ? ` ${unit}` : ""}
                </div>
              </div>
              <div
                style={{
                  height: isVertical ? 12 : 14,
                  borderRadius: 99,
                  background: "rgba(255,255,255,0.07)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${width}%`,
                    height: "100%",
                    borderRadius: 99,
                    background: isLeader
                      ? `linear-gradient(90deg, ${hexToRgba(color, 0.45)}, ${color})`
                      : `linear-gradient(90deg, ${hexToRgba(color, 0.2)}, ${hexToRgba(color, 0.72)})`,
                    boxShadow: isLeader ? `0 0 20px ${hexToRgba(color, 0.55)}` : undefined,
                  }}
                />
              </div>
              {item.detail ? (
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: interFamily,
                    fontSize: isVertical ? 14 : 15,
                    color: palette.muted,
                  }}
                >
                  {item.detail}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};
