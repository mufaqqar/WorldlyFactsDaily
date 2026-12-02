import { RankingBars } from "../../../components/cinematic/BarChart";
import { useCinematicLayout } from "../../../components/cinematic/layout";
import { displayFamily, normalizeAccent, palette } from "../../../components/cinematic/theme";
import { SceneFrame } from "../SceneFrame";
import { SceneHeader } from "../SceneHeader";
import type { VideoScene, VideoSpec } from "../spec";

export const RankingScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
}> = ({ scene, spec, durationInFrames }) => {
  const { isVertical, safeTop, safeBottom, safeX } = useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);
  const ranking = scene.ranking;

  return (
    <SceneFrame scene={scene} spec={spec} durationInFrames={durationInFrames}>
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
          kicker={scene.kicker ?? "The ranking"}
          heading={scene.heading ?? ranking?.title ?? "Ranked"}
          body={scene.body}
          accent={accent}
          size={isVertical ? 68 : 70}
        />

        <div style={{ flex: 1, minHeight: isVertical ? 60 : 24 }} />

        <RankingBars
          items={ranking?.items ?? []}
          accent={accent}
          unit={ranking?.unit}
        />

        <div style={{ flex: 0.5, minHeight: isVertical ? 26 : 12 }} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: displayFamily,
            fontSize: 10,
            letterSpacing: 2.8,
            textTransform: "uppercase",
            color: palette.mutedDeep,
          }}
        >
          <span style={{ width: 18, height: 1, background: accent, opacity: 0.6 }} />
          {ranking?.title ?? "Ranked by the stated metric"}
        </div>
      </div>
    </SceneFrame>
  );
};
