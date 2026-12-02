import { AbsoluteFill } from "remotion";
import { palette } from "./theme";

/** Frame-independent radar / cockpit backdrop. No blur or blend modes. */
export const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: palette.bgDeep }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(168deg, #0A1626 0%, #07101B 38%, #040912 72%, #081521 100%)",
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
            "radial-gradient(ellipse 52% 48% at 32% 26%, rgba(56,189,248,0.17) 0%, transparent 68%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 240,
          left: -260,
          right: -260,
          height: 1180,
          background:
            "radial-gradient(ellipse 48% 44% at 76% 46%, rgba(37,99,235,0.15) 0%, transparent 72%)",
        }}
      />

      {/* Radar grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.13,
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent 0px, transparent 118px, rgba(125,211,252,0.16) 118px, rgba(125,211,252,0.16) 119px, transparent 119px), repeating-linear-gradient(90deg, transparent 0px, transparent 118px, rgba(125,211,252,0.16) 118px, rgba(125,211,252,0.16) 119px, transparent 119px)",
        }}
      />

      {[620, 980, 1360].map((size) => (
        <div
          key={size}
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: "50%",
            border: "1px solid rgba(125,211,252,0.07)",
            left: (1080 - size) / 2,
            top: 700 - size / 2,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 700,
          width: 1,
          height: 1400,
          background:
            "linear-gradient(180deg, transparent, rgba(125,211,252,0.08), transparent)",
        }}
      />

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
