import { useCinematicLayout } from "../../../components/cinematic/layout";
import { WorldMap } from "../../../components/cinematic/WorldMap";
import {
  displayFamily,
  hexToRgba,
  normalizeAccent,
  palette,
} from "../../../components/cinematic/theme";
import { SceneFrame } from "../SceneFrame";
import { SceneHeader } from "../SceneHeader";
import type { VideoScene, VideoSpec } from "../spec";

export const MapScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
}> = ({ scene, spec, durationInFrames }) => {
  const { isVertical, safeTop, safeBottom, safeX } = useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);
  const markers = scene.map?.markers ?? [];
  const heading = scene.heading ?? "Where it happens";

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
          kicker={scene.kicker ?? "The geography"}
          heading={heading}
          body={scene.body}
          accent={accent}
          size={isVertical ? 70 : 72}
        />

        <div style={{ flex: 1, minHeight: isVertical ? 440 : 300 }} />

        <div
          style={{
            position: "relative",
            width: "100%",
            height: isVertical ? "56%" : "62%",
            borderRadius: 22,
            overflow: "hidden",
            border: `1px solid ${hexToRgba(accent, 0.22)}`,
            boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
            background: "#070a0f",
          }}
        >
          <WorldMap markers={markers} accent={accent} />
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 22,
              boxShadow: `inset 0 0 90px ${hexToRgba(accent, 0.09)}`,
              pointerEvents: "none",
            }}
          />
        </div>

        <div
          style={{
            marginTop: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            fontFamily: displayFamily,
            fontSize: 11,
            letterSpacing: 2.8,
            textTransform: "uppercase",
            color: palette.muted,
          }}
        >
          <span>
            {markers.length} location{markers.length === 1 ? "" : "s"} · Natural Earth
          </span>
          {scene.map?.caption ? <span style={{ color: palette.mutedDeep }}>{scene.map.caption}</span> : null}
        </div>
      </div>
    </SceneFrame>
  );
};
