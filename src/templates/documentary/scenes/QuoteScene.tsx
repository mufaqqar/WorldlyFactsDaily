import { interpolate, useCurrentFrame } from "remotion";
import { useCinematicLayout } from "../../../components/cinematic/layout";
import {
  displayFamily,
  hexToRgba,
  interFamily,
  normalizeAccent,
  palette,
} from "../../../components/cinematic/theme";
import { SceneFrame } from "../SceneFrame";
import type { VideoScene, VideoSpec } from "../spec";

export const QuoteScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
}> = ({ scene, spec, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { isVertical, safeTop, safeBottom, safeX, contentWidth } = useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);
  const quote = scene.quote ?? {
    text: scene.heading ?? scene.narration,
    author: scene.subtitle,
    role: scene.body,
  };
  const enter = interpolate(frame, [6, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneFrame scene={scene} spec={spec} durationInFrames={durationInFrames}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 62% 48% at 50% 46%, ${hexToRgba(accent, 0.16)} 0%, transparent 68%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: safeTop,
          bottom: safeBottom + (isVertical ? 150 : 110),
          left: safeX,
          right: safeX,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: contentWidth,
          opacity: enter,
          transform: `translateY(${(1 - enter) * 24}px)`,
        }}
      >
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: isVertical ? 150 : 130,
            lineHeight: 0.6,
            color: accent,
            opacity: 0.5,
            marginBottom: 6,
          }}
        >
          “
        </div>
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: isVertical ? 52 : 50,
            fontWeight: 500,
            lineHeight: 1.28,
            letterSpacing: -1,
            color: palette.ink,
            textShadow: "0 18px 44px rgba(0,0,0,0.45)",
          }}
        >
          {quote.text}
        </div>
        {quote.author ? (
          <div
            style={{
              marginTop: 34,
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontFamily: displayFamily,
              fontSize: 14,
              letterSpacing: 3.4,
              textTransform: "uppercase",
              color: accent,
            }}
          >
            <span style={{ width: 30, height: 1, background: accent }} />
            {quote.author}
          </div>
        ) : null}
        {quote.role ? (
          <div
            style={{
              marginTop: 10,
              fontFamily: interFamily,
              fontSize: 18,
              color: palette.muted,
            }}
          >
            {quote.role}
          </div>
        ) : null}
      </div>
    </SceneFrame>
  );
};
