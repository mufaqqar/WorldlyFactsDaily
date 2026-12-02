import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TOP_RATING } from "./data";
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
  const width = (value / TOP_RATING) * 100 * fill;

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
            background: `linear-gradient(90deg, ${palette.green}, ${palette.goldSoft})`,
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
          letterSpacing: 2.6,
          color: palette.mutedDeep,
        }}
      >
        <span>0</span>
        <span>ICC RATING SCALE · {TOP_RATING} MAX IN THIS LIST</span>
        <span>{TOP_RATING}</span>
      </div>
    </div>
  );
};
