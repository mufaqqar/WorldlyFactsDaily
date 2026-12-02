import { interpolate, useCurrentFrame } from "remotion";
import { useCinematicLayout } from "../../../components/cinematic/layout";
import { PhotoCard } from "../../../components/cinematic/Photo";
import { useEnter } from "../../../components/cinematic/motion";
import {
  displayFamily,
  hexToRgba,
  interFamily,
  normalizeAccent,
  palette,
} from "../../../components/cinematic/theme";
import { SceneFrame } from "../SceneFrame";
import { SceneHeader } from "../SceneHeader";
import type { ComparisonSide, VideoScene, VideoSpec } from "../spec";

const Side: React.FC<{
  side: ComparisonSide;
  fallbackAccent: string;
  delay: number;
  compact: boolean;
  align: "left" | "right";
}> = ({ side, fallbackAccent, delay, compact, align }) => {
  const enter = useEnter(delay, 26);
  const frame = useCurrentFrame();
  const accent = normalizeAccent(side.accent ?? fallbackAccent);
  const ratio = side.ratio === undefined ? null : Math.max(0, Math.min(1, side.ratio));
  const grow = interpolate(frame, [delay + 6, delay + 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 22}px)`,
        display: "flex",
        flexDirection: "column",
        textAlign: align,
        alignItems: align === "right" ? "flex-end" : "flex-start",
      }}
    >
      {side.image ? (
        <PhotoCard
          src={side.image}
          accent={accent}
          height={compact ? 240 : 260}
          radius={18}
        />
      ) : null}
      <div
        style={{
          marginTop: side.image ? 18 : 0,
          fontFamily: displayFamily,
          fontSize: 11,
          letterSpacing: 3.4,
          textTransform: "uppercase",
          color: accent,
        }}
      >
        {side.label}
      </div>
      {side.value ? (
        <div
          style={{
            marginTop: 8,
            fontFamily: displayFamily,
            fontSize: compact ? 48 : 62,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: -1.8,
            color: palette.ink,
          }}
        >
          {side.value}
        </div>
      ) : null}
      {side.detail ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: interFamily,
            fontSize: compact ? 16 : 18,
            lineHeight: 1.4,
            color: palette.body,
            opacity: 0.82,
          }}
        >
          {side.detail}
        </div>
      ) : null}
      {ratio !== null ? (
        <div
          style={{
            marginTop: 16,
            width: "100%",
            height: 10,
            borderRadius: 99,
            background: "rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${ratio * grow * 100}%`,
              height: "100%",
              borderRadius: 99,
              background: `linear-gradient(90deg, ${hexToRgba(accent, 0.35)}, ${accent})`,
            }}
          />
        </div>
      ) : null}
      {side.stats?.length ? (
        <div style={{ marginTop: 16, width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
          {side.stats.slice(0, 3).map((stat, index) => (
            <div
              key={`${stat.label}-${index}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                paddingTop: 8,
                borderTop: "1px solid rgba(255,255,255,0.08)",
                fontFamily: interFamily,
                fontSize: compact ? 14 : 15,
              }}
            >
              <span style={{ color: palette.muted }}>{stat.label}</span>
              <span style={{ color: palette.ink, fontWeight: 600 }}>{stat.value}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export const ComparisonScene: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
}> = ({ scene, spec, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { isVertical, safeTop, safeBottom, safeX } = useCinematicLayout();
  const accent = normalizeAccent(scene.accent ?? spec.accent);
  const comparison = scene.comparison;
  const vs = useEnter(20, 24);
  if (!comparison) return null;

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
          kicker={scene.kicker ?? "Head to head"}
          heading={scene.heading ?? "A tale of two numbers"}
          body={scene.body}
          accent={accent}
          size={isVertical ? 68 : 70}
        />

        <div style={{ flex: 1, minHeight: isVertical ? 70 : 26 }} />

        <div
          style={{
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            alignItems: isVertical ? "stretch" : "center",
            gap: isVertical ? 22 : 30,
            position: "relative",
          }}
        >
          <Side
            side={comparison.left}
            fallbackAccent={accent}
            delay={12}
            compact={isVertical}
            align={isVertical ? "left" : "left"}
          />

          <div
            style={{
              alignSelf: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: isVertical ? 58 : 64,
              height: isVertical ? 58 : 64,
              borderRadius: "50%",
              border: `1px solid ${hexToRgba(accent, 0.45)}`,
              background: "rgba(7,9,13,0.9)",
              boxShadow: `0 0 34px ${hexToRgba(accent, 0.25)}`,
              fontFamily: displayFamily,
              fontSize: 19,
              letterSpacing: 1,
              color: accent,
              opacity: vs,
              scale: 0.7 + vs * 0.3,
              rotate: `${Math.sin(frame / 26) * 2}deg`,
              flex: "0 0 auto",
            }}
          >
            VS
          </div>

          <Side
            side={comparison.right}
            fallbackAccent={palette.sea}
            delay={30}
            compact={isVertical}
            align={isVertical ? "left" : "right"}
          />
        </div>

        <div style={{ flex: 0.6, minHeight: isVertical ? 20 : 10 }} />

        {comparison.verdict ? (
          <div
            style={{
              fontFamily: displayFamily,
              fontSize: 13,
              letterSpacing: 2.8,
              textTransform: "uppercase",
              color: palette.muted,
              textAlign: "center",
            }}
          >
            {comparison.verdict}
          </div>
        ) : null}
      </div>
    </SceneFrame>
  );
};
