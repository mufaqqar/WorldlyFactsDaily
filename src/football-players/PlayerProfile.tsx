import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AnimatedProgressBar } from "./AnimatedProgressBar";
import { PortraitCard } from "./PortraitCard";
import { RankingBadge } from "./RankingBadge";
import { StatCounter } from "./StatCounter";
import type { Player } from "./data";
import { TOP_RATING } from "./data";
import { displayFamily, interFamily, palette } from "./theme";

export const PlayerProfile: React.FC<{
  player: Player;
  durationInFrames: number;
  variant: number;
  isFinale?: boolean;
}> = ({ player, durationInFrames, variant, isFinale = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const exitDelay = durationInFrames - (isFinale ? 15 : 11);
  const exit = spring({
    frame,
    fps,
    delay: exitDelay,
    durationInFrames: isFinale ? 15 : 11,
    config: { damping: 200 },
  });

  const enter = spring({
    frame,
    fps,
    delay: 0,
    durationInFrames: 24,
    config: { damping: 17, stiffness: 115 },
  });

  const nameIn = spring({
    frame,
    fps,
    delay: 6,
    durationInFrames: 26,
    config: { damping: 18, stiffness: 120 },
  });

  const statIn = spring({
    frame,
    fps,
    delay: 12,
    durationInFrames: 26,
    config: { damping: 18, stiffness: 120 },
  });

  const metaIn = spring({
    frame,
    fps,
    delay: 19,
    durationInFrames: 24,
    config: { damping: 200 },
  });

  const flagIn = spring({
    frame,
    fps,
    delay: 23,
    durationInFrames: 24,
    config: { damping: 15, stiffness: 130 },
  });

  const hasSweep = variant % 2 === 0;
  const sweep = interpolate(frame, [2, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const kenBurns = 1.025 + (frame / Math.max(1, durationInFrames)) * 0.075;
  const shine = interpolate(
    frame,
    [isFinale ? 30 : 14, isFinale ? 78 : 54],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const rankPulse = Math.sin((frame / fps) * 2.6) * 0.5 + 0.5;

  const counterStart = isFinale ? 40 : 10;
  const counterDuration = isFinale ? 64 : Math.min(42, durationInFrames - 34);
  const accentX = "50%";

  return (
    <AbsoluteFill
      style={{
        opacity: 1 - exit,
        scale: 1 + exit * 0.012,
        translate: `0px ${-28 * exit}px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -160,
          right: -160,
          top: 90,
          height: 1080,
          background: `radial-gradient(ellipse 55% 46% at ${accentX} 34%, ${player.accent}2b 0%, ${player.accent}0a 42%, transparent 72%)`,
          filter: "blur(28px)",
          opacity: 0.9,
        }}
      />

      {hasSweep ? (
        <div
          style={{
            position: "absolute",
            top: -260,
            bottom: -260,
            left: -760 + sweep * 2500,
            width: 280,
            rotate: "17deg",
            background:
              "linear-gradient(90deg, transparent, rgba(252,255,232,0.16), rgba(34,211,238,0.12), transparent)",
            filter: "blur(26px)",
            mixBlendMode: "screen",
          }}
        />
      ) : null}

      <RankingBadge rank={player.rank} variant={variant} />

      <div
        style={{
          position: "absolute",
          top: 126,
          left: 66,
          display: "flex",
          alignItems: "center",
          gap: 12,
          opacity: enter * 0.92,
          translate: `0px ${(1 - enter) * 14}px`,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 99,
            backgroundColor: palette.gold,
            boxShadow: "0 0 14px rgba(230,255,87,0.9)",
          }}
        />
        <span
          style={{
            fontFamily: displayFamily,
            fontSize: 15,
            letterSpacing: 4.2,
            textTransform: "uppercase",
            color: palette.goldSoft,
          }}
        >
          Countdown · Rank {String(player.rank).padStart(2, "0")} / 10
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 168 : 192,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <PortraitCard
          player={player}
          enter={enter}
          kenBurns={kenBurns}
          shine={shine}
          flagIn={flagIn}
          frame={frame}
          rankPulse={rankPulse}
        />
      </div>

      {isFinale ? (
        <div
          style={{
            position: "absolute",
            top: 104,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            fontSize: 72,
            opacity: enter,
            filter: "drop-shadow(0 14px 30px rgba(230,255,87,0.35))",
          }}
        >
          ⚽
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1000 : 1002,
          left: 56,
          right: 56,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: 14,
            letterSpacing: 5.4,
            textTransform: "uppercase",
            color: isFinale ? palette.gold : palette.blueSoft,
            opacity: metaIn * 0.95,
            translate: `0px ${(1 - metaIn) * 14}px`,
          }}
        >
          {isFinale ? "The best player in the world" : player.position}
        </div>

        <div style={{ overflow: "hidden", paddingBottom: 14, marginTop: 6 }}>
          <div
            style={{
              fontFamily: displayFamily,
              fontWeight: 700,
              fontSize: player.name.length > 14 ? 64 : 74,
              lineHeight: 1.02,
              letterSpacing: -2.4,
              color: palette.ink,
              opacity: nameIn,
              translate: `0px ${(1 - nameIn) * 78}px`,
              textShadow: "0 18px 50px rgba(0,0,0,0.6)",
            }}
          >
            {player.name}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1128 : 1118,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: statIn,
        }}
      >
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: 13,
            letterSpacing: 5,
            textTransform: "uppercase",
            color: palette.muted,
            marginBottom: 0,
            opacity: 0.85,
          }}
        >
          World rating
        </div>
        <StatCounter
          value={player.rating}
          fontSize={isFinale ? 162 : 146}
          startFrame={counterStart}
          durationInFrames={counterDuration}
          delay={12}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1348 : 1338,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: metaIn,
          translate: `0px ${(1 - metaIn) * 18}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 24px",
            borderRadius: 999,
            border: `1px solid ${player.accent}55`,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.015))",
            boxShadow: "0 16px 40px rgba(0,0,0,0.32)",
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: 99,
              backgroundColor: player.accent,
              boxShadow: `0 0 14px ${player.accent}`,
            }}
          />
          <span
            style={{
              fontFamily: interFamily,
              fontSize: 23,
              fontWeight: 600,
              color: palette.ink,
              letterSpacing: 0.2,
            }}
          >
            {player.club}
          </span>
          <span
            style={{
              width: 1,
              height: 22,
              backgroundColor: "rgba(255,255,255,0.16)",
            }}
          />
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 14,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: palette.muted,
            }}
          >
            {player.position}
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1426 : 1416,
          left: 76,
          right: 76,
        }}
      >
        <AnimatedProgressBar
          value={player.rating}
          max={TOP_RATING}
          delay={isFinale ? 28 : 22}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1552 : 1540,
          left: 110,
          right: 110,
          textAlign: "center",
          fontFamily: interFamily,
          fontSize: 24,
          lineHeight: 1.46,
          color: "#C9D6C8",
          opacity: metaIn * 0.9,
          translate: `0px ${(1 - metaIn) * 16}px`,
        }}
      >
        {player.descriptor}
      </div>

      {isFinale ? (
        <div
          style={{
            position: "absolute",
            top: 1618,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: metaIn,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: displayFamily,
              fontSize: 12,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: palette.goldSoft,
            }}
          >
            <span style={{ color: palette.gold }}>★</span>
            Number one · 2026
            <span style={{ color: palette.gold }}>★</span>
          </div>
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(230,255,87,0.03) 0%, transparent 24%, transparent 74%, ${player.accent}0a 100%)`,
          pointerEvents: "none",
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};
