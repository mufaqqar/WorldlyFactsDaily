import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { displayFamily, palette } from "./theme";

export const RankingBadge: React.FC<{ rank: number }> = ({ rank }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    durationInFrames: 32,
    config: { damping: 16, stiffness: 110 },
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 148,
          left: -34,
          fontFamily: displayFamily,
          fontSize: 370,
          fontWeight: 700,
          lineHeight: 0.8,
          letterSpacing: -24,
          color: "transparent",
          WebkitTextStroke: "2px rgba(56,225,240,0.18)",
          opacity: enter * 0.72,
          scale: 1 + (1 - enter) * 0.12,
        }}
      >
        {String(rank).padStart(2, "0")}
      </div>
      <div
        style={{
          position: "absolute",
          top: 170,
          right: 66,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 20px",
          borderRadius: 999,
          border: `1px solid ${palette.line}`,
          background: "rgba(5,10,18,0.58)",
          fontFamily: displayFamily,
          fontSize: 13,
          letterSpacing: 3.4,
          color: palette.goldSoft,
          opacity: enter,
        }}
      >
        <span style={{ color: palette.gold }}>★</span>
        RANK {String(rank).padStart(2, "0")} / 10
      </div>
    </AbsoluteFill>
  );
};
