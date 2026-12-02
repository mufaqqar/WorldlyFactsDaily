import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { counterGradient, displayFamily, palette } from "./theme";

const decimals = (value: number) => {
  if (value < 10) return 2;
  if (value < 100) return value % 1 === 0 ? 1 : 2;
  if (value < 200) return value % 1 === 0 ? 0 : 2;
  return 1;
};

/** Counts up to the reported headline figure, in millions of US dollars. */
export const PriceCounter: React.FC<{
  value: number;
  startFrame: number;
  durationInFrames: number;
}> = ({ value, startFrame, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({
    frame,
    fps,
    delay: startFrame,
    durationInFrames,
    config: { damping: 200 },
  });
  const inBillions = value >= 1000;
  const display = inBillions
    ? ((value * progress) / 1000).toFixed(1)
    : (value * progress).toFixed(decimals(value));

  return (
    <div style={{ textAlign: "center" }}>
      <div
        style={{
          fontFamily: displayFamily,
          fontSize: 146,
          fontWeight: 700,
          lineHeight: 0.96,
          letterSpacing: -6,
          fontVariantNumeric: "tabular-nums",
          background: counterGradient,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          filter: "drop-shadow(0 18px 42px rgba(245,200,106,0.26))",
        }}
      >
        ${display}{inBillions ? "B" : "M"}
      </div>
      <div
        style={{
          marginTop: 6,
          fontFamily: displayFamily,
          fontSize: 13,
          letterSpacing: 5,
          textTransform: "uppercase",
          color: palette.mutedDeep,
        }}
      >
        Reported price tag · USD
      </div>
    </div>
  );
};
