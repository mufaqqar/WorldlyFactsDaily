import { AbsoluteFill } from "remotion";
import { palette } from "./theme";

/** Frame-independent boardroom backdrop. No blur or blend modes. */
export const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: palette.bgDeep }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(168deg, #0B1622 0%, #070D17 38%, #03060D 72%, #0A1420 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: -520,
          left: -340,
          right: -340,
          height: 1420,
          background:
            "radial-gradient(ellipse 52% 48% at 32% 26%, rgba(251,191,36,0.15) 0%, transparent 68%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 300,
          left: -260,
          right: -260,
          height: 1180,
          background:
            "radial-gradient(ellipse 48% 44% at 76% 46%, rgba(16,185,129,0.11) 0%, transparent 72%)",
        }}
      />

      {/* Financial grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.12,
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent 0px, transparent 118px, rgba(251,191,36,0.16) 118px, rgba(251,191,36,0.16) 119px, transparent 119px), repeating-linear-gradient(90deg, transparent 0px, transparent 118px, rgba(251,191,36,0.16) 118px, rgba(251,191,36,0.16) 119px, transparent 119px)",
        }}
      />

      {/* Faint bar-chart silhouettes */}
      {[
        { left: 74, height: 260, opacity: 0.055 },
        { left: 204, height: 420, opacity: 0.07 },
        { left: 334, height: 320, opacity: 0.05 },
        { left: 464, height: 540, opacity: 0.075 },
        { left: 594, height: 380, opacity: 0.05 },
        { left: 724, height: 620, opacity: 0.08 },
        { left: 854, height: 460, opacity: 0.055 },
        { left: 984, height: 300, opacity: 0.05 },
      ].map((bar, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: bar.left,
            bottom: 210,
            width: 52,
            height: bar.height,
            borderRadius: "8px 8px 0 0",
            background: `linear-gradient(180deg, ${palette.gold}00, ${palette.gold} 100%)`,
            opacity: bar.opacity,
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 80% 64% at 50% 42%, transparent 30%, ${palette.bgDeep}bf 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};
