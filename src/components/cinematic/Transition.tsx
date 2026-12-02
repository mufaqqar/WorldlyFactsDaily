import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { palette } from "./theme";

/** Frame-driven light sweep used to bridge two scenes. */
export const LightSweep: React.FC<{
  accent?: string;
  durationInFrames: number;
  flip?: boolean;
}> = ({ accent = palette.amber, durationInFrames, flip = false }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const x = flip ? 120 - progress * 160 : -40 + progress * 160;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div
        style={{
          position: "absolute",
          top: "-12%",
          bottom: "-12%",
          left: `${x}%`,
          width: "26%",
          rotate: "12deg",
          background: `linear-gradient(90deg, transparent, ${accent}24, rgba(255,255,255,0.08), transparent)`,
          filter: "blur(26px)",
          opacity: Math.sin(progress * Math.PI) * 0.9,
        }}
      />
    </AbsoluteFill>
  );
};

/** Short dip-to-black at the very start and end of the video. */
export const GlobalFade: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const fade = Math.min(
    interpolate(frame, [0, 12], [1, 0], { extrapolateRight: "clamp" }),
    interpolate(frame, [total - 20, total], [0, 1], {
      extrapolateLeft: "clamp",
    }),
  );

  return (
    <AbsoluteFill
      style={{ backgroundColor: "#010102", opacity: fade, pointerEvents: "none" }}
    />
  );
};
