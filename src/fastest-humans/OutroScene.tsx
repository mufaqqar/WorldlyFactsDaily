import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CHAMPION, DATA_SOURCE } from "./data";
import { displayFamily, goldGradient, interFamily, palette } from "./theme";

const CTA = ["FOLLOW", "FOR", "MORE"];

export const OutroScene: React.FC<{ durationInFrames: number }> = ({
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const exit = spring({
    frame,
    fps,
    delay: durationInFrames - 10,
    durationInFrames: 10,
    config: { damping: 200 },
  });
  const iconIn = spring({ frame, fps, delay: 2, durationInFrames: 24, config: { damping: 9, stiffness: 140 } });
  const kickerIn = spring({ frame, fps, delay: 6, durationInFrames: 20, config: { damping: 200 } });
  const lineOneIn = spring({ frame, fps, delay: 9, durationInFrames: 22, config: { damping: 17, stiffness: 120 } });
  const lineTwoIn = spring({ frame, fps, delay: 14, durationInFrames: 24, config: { damping: 16, stiffness: 130 } });
  const ctaIn = spring({ frame, fps, delay: 24, durationInFrames: 22, config: { damping: 12, stiffness: 150 } });
  const footIn = spring({ frame, fps, delay: 33, durationInFrames: 20, config: { damping: 200 } });
  const recapIn = spring({ frame, fps, delay: 30, durationInFrames: 22, config: { damping: 16, stiffness: 130 } });
  const glowPulse = 0.72 + Math.sin((frame / fps) * 2.4) * 0.18;

  return (
    <AbsoluteFill style={{ opacity: 1 - exit, scale: 1 + exit * 0.02 }}>
      <div
        style={{
          position: "absolute",
          left: -180,
          right: -180,
          top: 280,
          height: 1100,
          background:
            "radial-gradient(ellipse 52% 42% at 50% 38%, rgba(245,185,66,0.2) 0%, rgba(56,225,240,0.07) 44%, transparent 74%)",
          filter: "blur(30px)",
          opacity: glowPulse,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 380,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 138,
          opacity: iconIn,
          scale: interpolate(iconIn, [0, 1], [0.55, 1]),
          filter: "drop-shadow(0 24px 44px rgba(245,185,66,0.32))",
        }}
      >
        ⚡
      </div>

      <div
        style={{
          position: "absolute",
          top: 566,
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
            gap: 14,
            opacity: kickerIn,
            translate: `0px ${(1 - kickerIn) * 14}px`,
          }}
        >
          <span style={{ width: 44, height: 1, background: "rgba(245,185,66,0.6)" }} />
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 14,
              letterSpacing: 5,
              textTransform: "uppercase",
              color: palette.goldSoft,
            }}
          >
            The countdown ends
          </span>
          <span style={{ width: 44, height: 1, background: "rgba(245,185,66,0.6)" }} />
        </div>

        <div
          style={{
            marginTop: 30,
            fontFamily: displayFamily,
            fontWeight: 700,
            fontSize: 68,
            lineHeight: 1,
            letterSpacing: -2,
            color: palette.ink,
            opacity: lineOneIn,
            translate: `0px ${(1 - lineOneIn) * 70}px`,
            textShadow: "0 18px 50px rgba(0,0,0,0.6)",
          }}
        >
          CAN ANYONE
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: displayFamily,
            fontWeight: 700,
            fontSize: 112,
            lineHeight: 0.98,
            letterSpacing: -4,
            background: goldGradient,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            opacity: lineTwoIn,
            scale: interpolate(lineTwoIn, [0, 1], [0.86, 1]),
            filter: "drop-shadow(0 20px 50px rgba(245,185,66,0.26))",
          }}
        >
          BEAT
        </div>
        <div
          style={{
            marginTop: 4,
            fontFamily: displayFamily,
            fontWeight: 700,
            fontSize: 68,
            lineHeight: 1,
            letterSpacing: -2,
            color: palette.ink,
            opacity: lineTwoIn,
            textShadow: "0 18px 50px rgba(0,0,0,0.6)",
          }}
        >
          BOLT?
        </div>

        <div
          style={{
            marginTop: 36,
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "18px 34px",
            borderRadius: 999,
            border: "1px solid rgba(245,185,66,0.48)",
            background:
              "linear-gradient(180deg, rgba(245,185,66,0.16), rgba(245,185,66,0.04))",
            boxShadow:
              "0 24px 60px rgba(0,0,0,0.45), 0 0 40px rgba(245,185,66,0.16)",
            opacity: ctaIn,
            scale: interpolate(ctaIn, [0, 1], [0.9, 1]),
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 30,
              height: 30,
              borderRadius: 99,
              border: "1.5px solid rgba(245,185,66,0.75)",
              color: palette.gold,
              fontFamily: interFamily,
              fontSize: 23,
              lineHeight: 1,
              paddingBottom: 2,
            }}
          >
            +
          </span>
          <span
            style={{
              display: "flex",
              gap: 9,
              fontFamily: displayFamily,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 4.6,
              color: palette.goldSoft,
            }}
          >
            {CTA.map((word) => (
              <span key={word}>{word}</span>
            ))}
          </span>
        </div>

        <div
          style={{
            marginTop: 28,
            fontFamily: interFamily,
            fontSize: 20,
            color: palette.muted,
            opacity: footIn * 0.9,
          }}
        >
          More data-driven speed rankings every week.
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 1200,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          opacity: recapIn,
          translate: `0px ${(1 - recapIn) * 22}px`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ width: 60, height: 1, background: "rgba(245,185,66,0.45)" }} />
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 11,
              letterSpacing: 4.4,
              textTransform: "uppercase",
              color: palette.goldSoft,
            }}
          >
            The world record holder
          </span>
          <span style={{ width: 60, height: 1, background: "rgba(245,185,66,0.45)" }} />
        </div>

        <div
          style={{
            marginTop: 14,
            fontFamily: displayFamily,
            fontWeight: 700,
            fontSize: 42,
            letterSpacing: -0.4,
            color: palette.ink,
          }}
        >
          {CHAMPION.name.toUpperCase()}
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: displayFamily,
            fontWeight: 700,
            fontSize: 30,
            background: goldGradient,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {CHAMPION.time.toFixed(2)} S · BERLIN 2009
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 1450,
          left: 70,
          right: 70,
          textAlign: "center",
          fontFamily: interFamily,
          fontSize: 19,
          lineHeight: 1.5,
          color: palette.muted,
          opacity: footIn * 0.86,
        }}
      >
        Women&apos;s world record: 10.49 — Florence Griffith Joyner (1988)
      </div>

      <div
        style={{
          position: "absolute",
          top: 1540,
          left: 70,
          right: 70,
          textAlign: "center",
          fontFamily: interFamily,
          fontSize: 14,
          lineHeight: 1.5,
          color: palette.mutedDeep,
          opacity: footIn * 0.8,
        }}
      >
        Source: {DATA_SOURCE} · accessed 24 Nov 2026
      </div>
    </AbsoluteFill>
  );
};
