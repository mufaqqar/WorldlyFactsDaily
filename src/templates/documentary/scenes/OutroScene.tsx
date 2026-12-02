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

export const OutroScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
}> = ({ scene, spec, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { isVertical, safeTop, safeBottom, safeX, contentWidth, titleSize } =
    useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);
  const cta = interpolate(frame, [30, 52], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sources = spec.sources ?? [];
  const shownSources = sources.slice(0, isVertical ? 3 : 4);

  return (
    <SceneFrame scene={scene} spec={spec} durationInFrames={durationInFrames}>
      <PhotoBackdrop
        src={scene.image ?? spec.cover}
        accent={accent}
        scrim="full"
        dim={0.68}
        zoom={0.1}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 74% 52% at 50% 42%, ${hexToRgba(accent, 0.14)} 0%, transparent 70%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: safeTop,
          bottom: safeBottom + (isVertical ? 240 : 180),
          left: safeX,
          right: safeX,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <Kicker text={scene.kicker ?? "The takeaway"} accent={accent} delay={4} width={30} />

        <div style={{ marginTop: 22, width: isVertical ? contentWidth : contentWidth * 0.8 }}>
          <KineticTitle
            text={scene.heading ?? spec.title}
            baseSize={titleSize + (isVertical ? 4 : 16)}
            minSize={42}
            maxLines={3}
            maxWidth={isVertical ? contentWidth : contentWidth * 0.8}
            delay={7}
            align="center"
            color={palette.ink}
          />
        </div>

        {scene.body ? (
          <div
            style={{
              marginTop: 22,
              maxWidth: isVertical ? contentWidth * 0.9 : contentWidth * 0.64,
              fontFamily: interFamily,
              fontSize: isVertical ? 25 : 27,
              lineHeight: 1.5,
              color: palette.body,
              opacity: cta * 0.92,
              transform: `translateY(${(1 - cta) * 14}px)`,
            }}
          >
            {scene.body}
          </div>
        ) : null}

        <div
          style={{
            marginTop: 30,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "13px 26px",
            borderRadius: 999,
            border: `1px solid ${hexToRgba(accent, 0.55)}`,
            background: `linear-gradient(180deg, ${hexToRgba(accent, 0.18)}, rgba(255,255,255,0.02))`,
            boxShadow: `0 18px 48px ${hexToRgba(accent, 0.16)}`,
            opacity: cta,
            transform: `translateY(${(1 - cta) * 18}px)`,
            fontFamily: displayFamily,
            fontSize: 13,
            letterSpacing: 3.4,
            textTransform: "uppercase",
            color: palette.amberSoft,
          }}
        >
          <span style={{ color: accent }}>+</span>
          Follow for one story a day
        </div>

        {shownSources.length ? (
          <div
            style={{
              marginTop: 34,
              maxWidth: isVertical ? contentWidth : contentWidth * 0.8,
              opacity: cta * 0.82,
            }}
          >
            <div
              style={{
                fontFamily: displayFamily,
                fontSize: 10,
                letterSpacing: 3.2,
                textTransform: "uppercase",
                color: palette.mutedDeep,
                marginBottom: 10,
              }}
            >
              Sources
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 7,
                fontFamily: interFamily,
                fontSize: isVertical ? 14 : 15,
                lineHeight: 1.4,
                color: palette.muted,
              }}
            >
              {shownSources.map((source, index) => (
                <div key={`${source.label}-${index}`}>
                  {source.label}
                  {source.date ? ` · ${source.date}` : ""}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: isVertical ? safeBottom + 14 : safeBottom - 8,
          textAlign: "center",
          fontFamily: displayFamily,
          fontSize: 10,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: palette.mutedDeep,
          opacity: 0.72,
        }}
      >
        {spec.series ?? "WorldlyFactsDaily"} · {spec.asOf ?? ""}
      </div>
    </SceneFrame>
  );
};
