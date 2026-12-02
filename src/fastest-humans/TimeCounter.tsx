import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { counterGradient, displayFamily, palette } from "./theme";

/** Counts down from 10.00 to the athlete's personal best. */
export const TimeCounter: React.FC<{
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
  const display = (10 - (10 - value) * progress).toFixed(2);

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
          filter: "drop-shadow(0 18px 42px rgba(245,185,66,0.26))",
        }}
      >
        {display}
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
        100 m · seconds
      </div>
    </div>
  );
};
