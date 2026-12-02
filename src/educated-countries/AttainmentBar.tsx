import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Country } from "./data";
import { MAX_RATE, OECD_AVERAGE } from "./data";
import { displayFamily, goldGradient, monoFamily, palette } from "./theme";

export const AttainmentBar: React.FC<{ country: Country; delay?: number }> = ({
  country,
  delay = 20,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const grow = spring({
    frame,
    fps,
    delay,
    durationInFrames: 46,
    config: { damping: 200 },
  });
  const labelIn = spring({
    frame,
    fps,
    delay: delay - 6,
    durationInFrames: 22,
    config: { damping: 200 },
  });

  const target = country.rate / MAX_RATE;
  const progress = target * grow;
  const shown = interpolate(progress, [0, target], [0, country.rate]);

  return (
    <div style={{ opacity: labelIn, translate: `0px ${(1 - labelIn) * 16}px` }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <span
          style={{
            fontFamily: displayFamily,
            fontSize: 12,
            letterSpacing: 4.2,
            textTransform: "uppercase",
            color: palette.muted,
          }}
        >
          Tertiary attainment · ages 25 to 64
        </span>
        <span
          style={{
            fontFamily: displayFamily,
            fontSize: 44,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: -1,
            color: palette.gold,
            textShadow: "0 10px 35px rgba(251,191,36,0.28)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {shown.toFixed(2)}%
        </span>
      </div>

      <div
        style={{
          position: "relative",
          height: 26,
          borderRadius: 99,
          border: "1px solid rgba(251,191,36,0.22)",
          background: "rgba(255,255,255,0.05)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent 0px, transparent calc(10% - 1px), rgba(255,255,255,0.1) calc(10% - 1px), rgba(255,255,255,0.1) 10%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${progress * 100}%`,
            borderRadius: 99,
            background: goldGradient,
            boxShadow: "0 0 24px rgba(251,191,36,0.55)",
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 8,
          fontFamily: monoFamily,
          fontSize: 11,
          letterSpacing: 1.6,
          color: palette.mutedDeep,
          opacity: 0.8,
        }}
      >
        <span>0%</span>
        <span>OECD average {OECD_AVERAGE.toFixed(2)}%</span>
      </div>
    </div>
  );
};
