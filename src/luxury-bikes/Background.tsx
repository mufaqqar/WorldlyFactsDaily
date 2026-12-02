import { AbsoluteFill } from "remotion";
import { palette } from "./theme";

/** Frame-independent carbon-fiber / asphalt backdrop. */
export const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: palette.bgDeep }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(168deg, #12151B 0%, #0A0C10 38%, #060709 72%, #0E0A08 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: -480,
          left: -320,
          right: -320,
          height: 1350,
          background:
            "radial-gradient(ellipse 52% 48% at 32% 24%, rgba(251,146,60,0.16) 0%, transparent 68%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 180,
          left: -260,
          right: -260,
          height: 1100,
          background:
            "radial-gradient(ellipse 46% 44% at 76% 42%, rgba(239,68,68,0.12) 0%, transparent 70%)",
        }}
      />

      {/* Faint speed lines to reinforce the motorcycle theme. */}
      <div
        style={{
          position: "absolute",
          top: 210,
          left: 0,
          right: 0,
          height: 1200,
          opacity: 0.12,
          backgroundImage:
            "repeating-linear-gradient(180deg, transparent 0px, transparent 96px, rgba(251,146,60,0.12) 96px, rgba(251,146,60,0.12) 97px, transparent 97px, transparent 190px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 78% 62% at 50% 42%, transparent 32%, ${palette.bgDeep}bf 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
