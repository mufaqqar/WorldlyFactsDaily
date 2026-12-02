import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { amberGradient, displayFamily, palette } from "./theme";

type Props = {
  /** Price in lakhs of rupees. Values of 100+ are shown in crore. */
  value: number;
  startFrame?: number;
  durationInFrames?: number;
  fontSize?: number;
  delay?: number;
};

export const PriceCounter: React.FC<Props> = ({
  value,
  startFrame = 10,
  durationInFrames = 44,
  fontSize = 132,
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

  const isCrore = value >= 100;
  const digits = isCrore ? (count / 100).toFixed(2) : count.toFixed(1);
  const unit = isCrore ? "CR" : "L";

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
        lineHeight: 0.95,
        opacity: enter,
        scale: interpolate(enter, [0, 1], [0.82, 1]) * (1 + bump * 0.03),
        translate: `0px ${interpolate(enter, [0, 1], [28, 0])}px`,
      }}
    >
      <span
        style={{
          fontSize: fontSize * 0.42,
          color: palette.amberSoft,
          letterSpacing: 1,
          marginRight: 4,
        }}
      >
        ₹
      </span>
      <span
        style={{
          fontSize,
          letterSpacing: -fontSize * 0.055,
          background: amberGradient,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
        }}
      >
        {digits}
      </span>
      <span
        style={{
          fontSize: fontSize * 0.3,
          marginLeft: fontSize * 0.04,
          color: palette.amberSoft,
          letterSpacing: 2,
        }}
      >
        {unit}
      </span>
    </div>
  );
};
