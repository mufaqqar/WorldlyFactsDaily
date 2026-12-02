import { AbsoluteFill } from "remotion";
import { palette, vaultGradient } from "./theme";

/** Persistent auction-vault backdrop. Intentionally frame-independent. */
export const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: vaultGradient }}>
      <AbsoluteFill
        style={{
          background:
            "repeating-linear-gradient(180deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 96px, transparent 96px, transparent 192px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -380,
          left: -260,
          right: -260,
          height: 1180,
          background:
            "radial-gradient(ellipse 50% 48% at 30% 24%, rgba(245,200,106,0.15) 0%, transparent 68%)",
          filter: "blur(36px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -260,
          left: -180,
          right: -180,
          height: 1180,
          background:
            "radial-gradient(ellipse 48% 46% at 74% 20%, rgba(90,217,232,0.10) 0%, transparent 70%)",
          filter: "blur(40px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 80% 64% at 50% 42%, transparent 32%, ${palette.bgDeep}bf 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.15,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.18) 0.6px, transparent 0.6px)",
          backgroundSize: "5px 5px",
        }}
      />
    </AbsoluteFill>
  );
};
