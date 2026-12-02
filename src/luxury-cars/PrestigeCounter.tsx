import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { displayFamily, goldGradient, palette } from "./theme";

export const formatScore = (value: number) => Math.round(value).toString();

type Props = {
  value: number;
  startFrame?: number;
  durationInFrames?: number;
  fontSize?: number;
  delay?: number;
};

export const PrestigeCounter: React.FC<Props> = ({
  value,
  startFrame = 10,
  durationInFrames = 44,
  fontSize = 150,
  delay = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    delay,
    durationInFrames: 24,
    config: { damping: 16, stiffness: 120 },
  });

  const count = interpolate(
    frame,
    [startFrame, startFrame + durationInFrames],
    [0, value],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    },
  );

  const settled = frame >= startFrame + durationInFrames;
  const bump = settled
    ? spring({
        frame,
        fps,
        delay: startFrame + durationInFrames,
        durationInFrames: 16,
        config: { damping: 12, stiffness: 200 },
      })
    : 0;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "center",
        fontFamily: displayFamily,
        fontWeight: 700,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: -fontSize * 0.045,
        lineHeight: 0.95,
        opacity: enter,
        scale: interpolate(enter, [0, 1], [0.82, 1]) * (1 + bump * 0.035),
        translate: `0px ${interpolate(enter, [0, 1], [28, 0])}px`,
        filter: `drop-shadow(0 18px 50px rgba(0,0,0,0.55)) drop-shadow(0 0 ${28 + bump * 22}px rgba(212,175,55,${0.22 + bump * 0.18}))`,
      }}
    >
      <span
        style={{
          fontSize,
          background: goldGradient,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {formatScore(count)}
      </span>
      <span
        style={{
          fontSize: fontSize * 0.32,
          marginLeft: fontSize * 0.03,
          color: palette.goldSoft,
          letterSpacing: 2,
        }}
      >
        LUX
      </span>
      <span
        style={{
          fontSize: 15,
          fontFamily: displayFamily,
          letterSpacing: 4,
          color: palette.muted,
          marginLeft: 16,
          translate: "0 -0.35em",
          opacity: 0.7,
        }}
      >
        /100
      </span>
    </div>
  );
};
