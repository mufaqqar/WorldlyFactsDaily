import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DATA_DATE, DATA_SOURCE, METHODOLOGY, TICKER } from "./data";
import {
  displayFamily,
  goldGradient,
  interFamily,
  palette,
} from "./theme";

export const IntroScene: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const exit = spring({
    frame,
    fps,
    delay: durationInFrames - 12,
    durationInFrames: 12,
    config: { damping: 200 },
  });
  const kickerIn = spring({
    frame,
    fps,
    durationInFrames: 22,
    config: { damping: 200 },
  });
  const worldIn = spring({
    frame,
    fps,
    delay: 4,
    durationInFrames: 28,
    config: { damping: 18, stiffness: 120 },
  });
  const numberIn = spring({
    frame,
    fps,
    delay: 6,
    durationInFrames: 30,
    config: { damping: 13, stiffness: 130 },
  });
  const titleIn = spring({
    frame,
    fps,
    delay: 11,
    durationInFrames: 28,
    config: { damping: 18, stiffness: 120 },
  });
  const subIn = spring({
    frame,
    fps,
    delay: 18,
    durationInFrames: 26,
    config: { damping: 200 },
  });
  const pillIn = spring({
    frame,
    fps,
    delay: 26,
    durationInFrames: 26,
    config: { damping: 15, stiffness: 120 },
  });

  const count = Math.min(
    10,
    Math.max(
      1,
      Math.round(
        interpolate(frame, [8, 30], [1, 10], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        }),
      ),
    ),
  );
  const settle = spring({
    frame,
    fps,
    delay: 30,
    durationInFrames: 18,
    config: { damping: 10, stiffness: 180 },
  });
  const zoom = interpolate(frame, [0, 36], [1.12, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const ticker = (frame * 1.2) % 900;

  return (
    <AbsoluteFill style={{ opacity: 1 - exit, scale: zoom * (1 + exit * 0.05) }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(251,191,36,0.22) 0%, rgba(217,119,6,0.09) 18%, transparent 56%)",
          opacity: interpolate(frame, [0, 4, 22], [0.9, 0.5, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 268,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: displayFamily,
          fontSize: 880,
          fontWeight: 700,
          lineHeight: 0.8,
          letterSpacing: -60,
          color: "transparent",
          WebkitTextStroke: "2px rgba(251,191,36,0.1)",
          opacity: 0.46 * numberIn,
          scale: interpolate(numberIn, [0, 1], [1.24, 1]),
        }}
      >
        10
      </div>

      <div
        style={{
          position: "absolute",
          top: 520,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "0 64px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: kickerIn,
            translate: `0px ${(1 - kickerIn) * 16}px`,
          }}
        >
          <span
            style={{ width: 40, height: 1, background: "rgba(251,191,36,0.6)" }}
          />
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 15,
              letterSpacing: 5.2,
              textTransform: "uppercase",
              color: palette.goldSoft,
            }}
          >
            Education · 2022 Data
          </span>
          <span
            style={{ width: 40, height: 1, background: "rgba(251,191,36,0.6)" }}
          />
        </div>

        <div
          style={{
            marginTop: 26,
            fontFamily: displayFamily,
            fontSize: 46,
            letterSpacing: 13,
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.76)",
            opacity: worldIn,
            translate: `0px ${(1 - worldIn) * 22}px`,
          }}
        >
          The World&apos;s
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            marginTop: -10,
          }}
        >
          <div
            style={{
              fontFamily: displayFamily,
              fontSize: 330,
              fontWeight: 700,
              lineHeight: 0.94,
              letterSpacing: -18,
              fontVariantNumeric: "tabular-nums",
              background: goldGradient,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              opacity: numberIn,
              scale:
                interpolate(numberIn, [0, 1], [0.62, 1]) * (1 + settle * 0.03),
            }}
          >
            {count}
          </div>
          <div style={{ overflow: "hidden", paddingBottom: 12 }}>
            <div
              style={{
                fontFamily: displayFamily,
                fontSize: 78,
                fontWeight: 700,
                lineHeight: 0.98,
                letterSpacing: -3,
                color: palette.ink,
                opacity: titleIn,
                translate: `0px ${(1 - titleIn) * 120}px`,
                textShadow: "0 20px 60px rgba(0,0,0,0.6)",
              }}
            >
              MOST EDUCATED
              <br />
              COUNTRIES
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 14,
            fontFamily: displayFamily,
            fontSize: 27,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.82)",
            opacity: subIn,
            translate: `0px ${(1 - subIn) * 20}px`,
          }}
        >
          Degrees · Adults · Attainment
        </div>

        <div
          style={{
            marginTop: 38,
            display: "flex",
            alignItems: "center",
            gap: 15,
            padding: "14px 28px",
            borderRadius: 999,
            border: "1px solid rgba(251,191,36,0.34)",
            background:
              "linear-gradient(180deg, rgba(251,191,36,0.13), rgba(251,191,36,0.02))",
            boxShadow: "0 24px 60px rgba(0,0,0,0.42)",
            opacity: pillIn,
            scale: interpolate(pillIn, [0, 1], [0.92, 1]),
          }}
        >
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 16,
              letterSpacing: 3.4,
              textTransform: "uppercase",
              color: palette.goldSoft,
            }}
          >
            Countdown
          </span>
          <span
            style={{
              width: 1,
              height: 18,
              backgroundColor: "rgba(251,191,36,0.34)",
            }}
          />
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 16,
              letterSpacing: 3.4,
              color: palette.ink,
            }}
          >
            #10 → #01
          </span>
        </div>

        <div
          style={{
            marginTop: 22,
            maxWidth: 900,
            fontFamily: interFamily,
            fontSize: 16,
            lineHeight: 1.45,
            color: palette.muted,
            opacity: pillIn * 0.84,
          }}
        >
          {METHODOLOGY}
        </div>
        <div
          style={{
            marginTop: 10,
            maxWidth: 900,
            fontFamily: interFamily,
            fontSize: 13,
            lineHeight: 1.4,
            color: palette.mutedDeep,
            opacity: pillIn * 0.8,
          }}
        >
          Source: {DATA_SOURCE} · {DATA_DATE}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 1560,
          left: 0,
          right: 0,
          overflow: "hidden",
          opacity: pillIn * 0.32,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 50,
            whiteSpace: "nowrap",
            transform: `translateX(${-ticker}px)`,
            fontFamily: displayFamily,
            fontSize: 13,
            letterSpacing: 4.2,
            color: palette.goldSoft,
          }}
        >
          {[...TICKER, ...TICKER, ...TICKER].map((name, index) => (
            <span key={index}>
              {name}
              <span style={{ color: palette.gold, marginLeft: 50 }}>•</span>
            </span>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
