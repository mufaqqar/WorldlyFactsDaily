import { useCinematicLayout } from "../../../components/cinematic/layout";
import { PhotoBackdrop } from "../../../components/cinematic/Photo";
import { StatsGrid } from "../../../components/cinematic/Stats";
import { displayFamily, normalizeAccent, palette } from "../../../components/cinematic/theme";
import { SceneFrame } from "../SceneFrame";
import { SceneHeader } from "../SceneHeader";
import type { VideoScene, VideoSpec } from "../spec";

export const FactScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
  index: number;
  total: number;
}> = ({ scene, spec, durationInFrames, index, total }) => {
  const { isVertical, safeTop, safeBottom, safeX, contentWidth } = useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);
  const heading = scene.heading ?? spec.title;
  const hasImage = Boolean(scene.image ?? scene.images?.[0]);
  const kicker = scene.kicker ?? `Fact ${String(index).padStart(2, "0")} · ${String(total).padStart(2, "0")}`;

  return (
    <SceneFrame scene={scene} spec={spec} durationInFrames={durationInFrames}>
      {hasImage ? (
        <PhotoBackdrop
          src={scene.image ?? scene.images?.[0]}
          accent={accent}
          scrim={isVertical ? "bottom" : "left"}
          dim={0.62}
          zoom={0.1}
          position="50% 44%"
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 62% 44% at 78% 26%, ${accent}17 0%, transparent 66%)`,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          top: safeTop,
          bottom: safeBottom + (isVertical ? 240 : 180),
          left: safeX,
          right: safeX,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <SceneHeader
          kicker={kicker}
          heading={heading}
          body={scene.body}
          accent={accent}
          maxWidth={hasImage && !isVertical ? contentWidth * 0.56 : contentWidth}
          size={isVertical ? 74 : 78}
        />

        <div style={{ flex: 1, minHeight: isVertical ? 60 : 24 }} />

        {scene.stats && scene.stats.length > 0 ? (
          <StatsGrid stats={scene.stats} accent={accent} />
        ) : null}

        {scene.sourceLabel ? (
          <div
            style={{
              marginTop: 18,
              fontFamily: displayFamily,
              fontSize: 10,
              letterSpacing: 2.6,
              textTransform: "uppercase",
              color: palette.mutedDeep,
            }}
          >
            {scene.sourceLabel}
          </div>
        ) : null}
      </div>

      <div
        style={{
          position: "absolute",
          right: safeX,
          top: safeTop + 4,
          fontFamily: displayFamily,
          fontSize: 13,
          letterSpacing: 3.2,
          color: palette.mutedDeep,
        }}
      >
        {String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
    </SceneFrame>
  );
};
