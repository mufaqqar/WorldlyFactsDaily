import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useCinematicLayout } from "../../components/cinematic/layout";
import {
  displayFamily,
  hexToRgba,
  normalizeAccent,
  palette,
} from "../../components/cinematic/theme";
import type { VideoSpec } from "./spec";

/** Persistent brand layer: progress, episode counter and data provenance. */
export const Hud: React.FC<{
  spec: VideoSpec;
  sceneFrames: number[];
}> = ({ spec, sceneFrames }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { safeX, isVertical, hudSize } = useCinematicLayout();
  const accent = normalizeAccent(spec.accent);
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateRight: "clamp",
  });

  const offsets = sceneFrames.reduce<number[]>((acc, value, index) => {
    acc.push(index === 0 ? 0 : acc[index - 1] + sceneFrames[index - 1]);
    return acc;
  }, []);
  let active = 0;
  for (let index = 0; index < offsets.length; index += 1) {
    if (frame >= offsets[index]) active = index;
  }

  const total = sceneFrames.length || spec.scenes.length;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        fontFamily: displayFamily,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: "rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${progress * 100}%`,
            background: `linear-gradient(90deg, ${hexToRgba(accent, 0.35)}, ${accent})`,
            boxShadow: `0 0 18px ${hexToRgba(accent, 0.6)}`,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: isVertical ? 42 : 34,
          left: safeX,
          display: "flex",
          alignItems: "center",
          gap: 10,
          opacity: 0.86,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: 99,
            background: accent,
            boxShadow: `0 0 12px ${accent}`,
            opacity: 0.7 + Math.sin(frame / 16) * 0.3,
          }}
        />
        <span
          style={{
            fontSize: hudSize,
            letterSpacing: 3.6,
            textTransform: "uppercase",
            color: palette.amberSoft,
          }}
        >
          {spec.series ?? spec.brand}
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          top: isVertical ? 44 : 36,
          right: safeX,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: hudSize - 2,
          letterSpacing: 2.4,
          textTransform: "uppercase",
          color: palette.mutedDeep,
          opacity: 0.8,
        }}
      >
        <span style={{ color: accent }}>{String(active + 1).padStart(2, "0")}</span>
        <span>/</span>
        <span>{String(total).padStart(2, "0")}</span>
      </div>
    </div>
  );
};
