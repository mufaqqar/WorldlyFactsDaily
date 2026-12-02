import { interpolate, useCurrentFrame } from "remotion";
import { useCinematicLayout } from "../../../components/cinematic/layout";
import { PhotoBackdrop } from "../../../components/cinematic/Photo";
import { Kicker, KineticTitle } from "../../../components/cinematic/KineticTitle";
import {
  displayFamily,
  hexToRgba,
  interFamily,
  normalizeAccent,
  palette,
} from "../../../components/cinematic/theme";
import { SceneFrame } from "../SceneFrame";
import type { VideoScene, VideoSpec } from "../spec";

export const IntroScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
  index: number;
  total: number;
}> = ({ scene, spec, durationInFrames, index, total }) => {
  const frame = useCurrentFrame();
  const { isVertical, safeTop, safeBottom, safeX, contentWidth, titleSize } =
    useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);
  const heading = scene.heading ?? spec.title;
  const subtitle = scene.subtitle ?? spec.subtitle ?? spec.hook ?? "";
  const kicker = scene.kicker ?? "";
  const rule = interpolate(frame, [14, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const meta = interpolate(frame, [24, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneFrame scene={scene} spec={spec} durationInFrames={durationInFrames}>
      <PhotoBackdrop
        src={scene.image ?? spec.cover}
        accent={accent}
        tone="warm"
        scrim="bottom"
        dim={0.55}
        zoom={0.12}
      />

      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 5,
          background: `linear-gradient(180deg, transparent, ${accent} 34%, ${accent} 66%, transparent)`,
          opacity: 0.7,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: safeX,
          right: safeX,
          bottom: isVertical ? safeBottom + 240 : safeBottom + 180,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          maxWidth: isVertical ? contentWidth : contentWidth * 0.8,
        }}
      >
        {kicker ? <Kicker text={kicker} accent={accent} delay={4} /> : null}

        <div style={{ marginTop: 20 }}>
          <KineticTitle
            text={heading}
            baseSize={titleSize + (isVertical ? 10 : 22)}
            minSize={44}
            maxLines={3}
            maxWidth={isVertical ? contentWidth : contentWidth * 0.72}
            delay={8}
            color={palette.ink}
          />
        </div>

        <div
          style={{
            marginTop: 22,
            width: `${rule * 100}%`,
            maxWidth: 260,
            height: 2,
            background: `linear-gradient(90deg, ${accent}, transparent)`,
          }}
        />

        {subtitle ? (
          <div
            style={{
              marginTop: 20,
              maxWidth: isVertical ? contentWidth * 0.94 : contentWidth * 0.72,
              fontFamily: interFamily,
              fontSize: isVertical ? 27 : 30,
              lineHeight: 1.46,
              color: palette.body,
              opacity: meta * 0.94,
              transform: `translateY(${(1 - meta) * 14}px)`,
              textShadow: "0 2px 16px rgba(0,0,0,0.65)",
            }}
          >
            {subtitle}
          </div>
        ) : null}

        <div
          style={{
            marginTop: 26,
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: meta * 0.7,
            fontFamily: displayFamily,
            fontSize: 11,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: palette.muted,
          }}
        >
          {spec.asOf ? <span>Data as of {spec.asOf}</span> : null}
          {spec.asOf && spec.sources?.[0]?.label ? (
            <span style={{ width: 18, height: 1, background: hexToRgba(accent, 0.5) }} />
          ) : null}
          {spec.sources?.[0]?.label ? <span>{spec.sources[0].label}</span> : null}
        </div>
      </div>
    </SceneFrame>
  );
};
