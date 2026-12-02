import { Timeline } from "../../../components/cinematic/Timeline";
import { useCinematicLayout } from "../../../components/cinematic/layout";
import { displayFamily, normalizeAccent, palette } from "../../../components/cinematic/theme";
import { SceneFrame } from "../SceneFrame";
import { SceneHeader } from "../SceneHeader";
import type { VideoScene, VideoSpec } from "../spec";

export const TimelineScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
}> = ({ scene, spec, durationInFrames }) => {
  const { isVertical, safeTop, safeBottom, safeX } = useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);
  const events = scene.timeline ?? [];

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
          kicker={scene.kicker ?? "The timeline"}
          heading={scene.heading ?? "How it unfolded"}
          body={scene.body}
          accent={accent}
          size={isVertical ? 68 : 70}
        />

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            marginTop: isVertical ? 26 : 10,
          }}
        >
          <Timeline events={events} accent={accent} />
        </div>

        <div
          style={{
            fontFamily: displayFamily,
            fontSize: 10,
            letterSpacing: 2.8,
            textTransform: "uppercase",
            color: palette.mutedDeep,
            opacity: 0.75,
          }}
        >
          Dates are approximate · see sources
        </div>
      </div>
    </SceneFrame>
  );
};
