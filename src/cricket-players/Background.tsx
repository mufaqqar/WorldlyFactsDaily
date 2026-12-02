import { AbsoluteFill } from "remotion";
import { palette, pitchGradient } from "./theme";

/** Persistent night-stadium backdrop. Intentionally frame-independent. */
export const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: pitchGradient }}>
      <AbsoluteFill
        style={{
          background:
            "repeating-linear-gradient(180deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 92px, transparent 92px, transparent 184px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -420,
          left: -280,
          right: -280,
          height: 1250,
          background:
            "radial-gradient(ellipse 52% 50% at 28% 26%, rgba(231,184,75,0.13) 0%, transparent 66%)",
          filter: "blur(34px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -300,
          left: -200,
          right: -200,
          height: 1200,
          background:
            "radial-gradient(ellipse 46% 46% at 76% 18%, rgba(34,197,94,0.15) 0%, transparent 68%)",
          filter: "blur(38px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 78% 62% at 50% 42%, transparent 34%, ${palette.bgDeep}b3 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.16,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.18) 0.6px, transparent 0.6px)",
          backgroundSize: "5px 5px",
        }}
      />
    </AbsoluteFill>
  );
};
