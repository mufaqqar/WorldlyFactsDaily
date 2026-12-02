import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SLOWEST_IN_LIST, WORLD_RECORD } from "./data";
import { displayFamily, palette } from "./theme";

export const AnimatedProgressBar: React.FC<{
  value: number;
  delay: number;
}> = ({ value, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fill = spring({
    frame,
    fps,
    delay,
    durationInFrames: 46,
    config: { damping: 200 },
  });
  const span = SLOWEST_IN_LIST - WORLD_RECORD;
  const width = Math.min(100, ((SLOWEST_IN_LIST - value) / span) * 100 * fill);

  return (
    <div>
      <div
        style={{
          height: 12,
          borderRadius: 99,
          border: `1px solid ${palette.line}`,
          background: "rgba(255,255,255,0.05)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${width}%`,
            borderRadius: 99,
            background: `linear-gradient(90deg, ${palette.cyan}, ${palette.goldSoft})`,
            boxShadow: `0 0 22px ${palette.gold}66`,
          }}
        />
      </div>
      <div
        style={{
          marginTop: 10,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: displayFamily,
          fontSize: 12,
          letterSpacing: 2.4,
          color: palette.mutedDeep,
        }}
      >
        <span>{value.toFixed(2)} S</span>
        <span>GAP TO BOLT&apos;s 9.58 WORLD RECORD</span>
        <span>{WORLD_RECORD.toFixed(2)} S</span>
      </div>
    </div>
  );
};
