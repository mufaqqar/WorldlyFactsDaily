import { useCinematicLayout } from "../../../components/cinematic/layout";
import { StatsGrid } from "../../../components/cinematic/Stats";
import { normalizeAccent, palette } from "../../../components/cinematic/theme";
import { SceneFrame } from "../SceneFrame";
import { SceneHeader } from "../SceneHeader";
import type { VideoScene, VideoSpec } from "../spec";

export const StatsScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
}> = ({ scene, spec, durationInFrames }) => {
  const { isVertical, safeTop, safeBottom, safeX } = useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);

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
          kicker={scene.kicker ?? "By the numbers"}
          heading={scene.heading ?? "The numbers"}
          body={scene.body}
          accent={accent}
          size={isVertical ? 70 : 72}
        />

        <div style={{ flex: 1, minHeight: isVertical ? 70 : 30 }} />

        <StatsGrid stats={scene.stats ?? []} accent={accent} />

        <div style={{ flex: 0.7, minHeight: isVertical ? 40 : 18 }} />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: 13,
            letterSpacing: 1.2,
            color: palette.mutedDeep,
          }}
        >
          <span style={{ width: 18, height: 1, background: accent, opacity: 0.6 }} />
          Rounded figures · full attribution in sources
        </div>
      </div>
    </SceneFrame>
  );
};
