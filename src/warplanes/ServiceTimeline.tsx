import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TIMELINE_END, TIMELINE_START } from "./data";
import type { Warplane } from "./data";
import { displayFamily, palette, signalGradient } from "./theme";

type Props = {
  plane: Warplane;
  delay?: number;
};

export const ServiceTimeline: React.FC<Props> = ({ plane, delay = 24 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    delay,
    durationInFrames: 24,
    config: { damping: 200 },
  });

  const share = Math.min(
    1,
    Math.max(
      0,
      (plane.serviceYear - TIMELINE_START) / (TIMELINE_END - TIMELINE_START),
    ),
  );

  const year = Math.round(
    interpolate(frame, [delay + 4, delay + 50], [TIMELINE_START, plane.serviceYear], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );

  const fill = interpolate(frame, [delay + 4, delay + 48], [0, share * 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div style={{ width: "100%", opacity: enter }}>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginBottom: 12,
          fontFamily: displayFamily,
        }}
      >
        <span
          style={{
            fontSize: 13,
            letterSpacing: 3.4,
            color: palette.muted,
            textTransform: "uppercase",
          }}
        >
          In service since
        </span>
        <span
          style={{
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 1.4,
            fontVariantNumeric: "tabular-nums",
            background: signalGradient,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {year}
        </span>
      </div>

      <div
        style={{
          position: "relative",
          height: 14,
          borderRadius: 99,
          background: "rgba(148,163,184,0.12)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${fill}%`,
            borderRadius: 99,
            background: signalGradient,
            boxShadow: "0 0 22px rgba(56,189,248,0.45)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: `${fill}%`,
            top: "50%",
            width: 20,
            height: 20,
            marginLeft: -10,
            marginTop: -10,
            borderRadius: "50%",
            background: palette.cyanPale,
            border: `3px solid ${plane.accent}`,
            boxShadow: `0 0 20px ${plane.accent}`,
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 10,
          fontFamily: displayFamily,
          fontSize: 12,
          letterSpacing: 2,
          color: palette.mutedDeep,
        }}
      >
        <span>{TIMELINE_START}</span>
        <span>{plane.serviceLabel}</span>
        <span>{TIMELINE_END}</span>
      </div>
    </div>
  );
};
