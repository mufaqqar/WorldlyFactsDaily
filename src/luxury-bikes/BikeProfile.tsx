import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AnimatedProgressBar } from "./AnimatedProgressBar";
import { BikeCard } from "./BikeCard";
import { MAX_PRICE } from "./data";
import type { LuxuryBike } from "./data";
import { PriceCounter } from "./PriceCounter";
import { RankingBadge } from "./RankingBadge";
import { displayFamily, interFamily, palette } from "./theme";

const StatBox: React.FC<{
  label: string;
  value: string;
  delay: number;
  accent?: string;
}> = ({ label, value, delay, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    delay,
    durationInFrames: 22,
    config: { damping: 200 },
  });

  return (
    <div
      style={{
        flex: 1,
        padding: "14px 10px",
        borderRadius: 18,
        border: `1px solid ${accent ?? "rgba(255,255,255,0.12)"}`,
        background:
          "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.015))",
        opacity: enter,
        translate: `0px ${(1 - enter) * 16}px`,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: displayFamily,
          fontSize: 11,
          letterSpacing: 2.4,
          textTransform: "uppercase",
          color: palette.muted,
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: displayFamily,
          fontSize: value.length > 14 ? 20 : 25,
          fontWeight: 700,
          letterSpacing: -0.5,
          color: palette.ink,
          lineHeight: 1.05,
        }}
      >
        {value}
      </div>
    </div>
  );
};

export const BikeProfile: React.FC<{
  bike: LuxuryBike;
  durationInFrames: number;
  variant: number;
  isFinale?: boolean;
}> = ({ bike, durationInFrames, variant, isFinale = false }) => {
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
  const sweepProgress = spring({
    frame,
    fps,
    delay: 2,
    durationInFrames: 22,
    config: { damping: 200 },
  });

  const kenBurns = 1.025 + (frame / Math.max(1, durationInFrames)) * 0.075;
  const shine = spring({
    frame,
    fps,
    delay: isFinale ? 30 : 14,
    durationInFrames: isFinale ? 48 : 40,
    config: { damping: 200 },
  });

  const rankPulse = Math.sin((frame / fps) * 2.6) * 0.5 + 0.5;
  const counterStart = isFinale ? 40 : 10;
  const counterDuration = isFinale ? 64 : Math.min(42, durationInFrames - 34);
  const nameSize =
    bike.name.length > 18 ? 46 : bike.name.length > 14 ? 54 : 64;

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
          background: `radial-gradient(ellipse 55% 46% at 50% 34%, ${bike.accent}2b 0%, ${bike.accent}0a 42%, transparent 74%)`,
          opacity: 0.9,
        }}
      />

      {hasSweep ? (
        <div
          style={{
            position: "absolute",
            top: -260,
            bottom: -260,
            left: -760 + sweepProgress * 2500,
            width: 280,
            rotate: "17deg",
            background:
              "linear-gradient(90deg, transparent, rgba(255,247,237,0.09), rgba(251,146,60,0.06), transparent)",
          }}
        />
      ) : null}

      <RankingBadge rank={bike.rank} variant={variant} />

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
            backgroundColor: palette.amber,
            boxShadow: "0 0 14px rgba(251,146,60,0.9)",
          }}
        />
        <span
          style={{
            fontFamily: displayFamily,
            fontSize: 15,
            letterSpacing: 4.2,
            textTransform: "uppercase",
            color: palette.amberSoft,
          }}
        >
          Countdown · Rank {String(bike.rank).padStart(2, "0")} / 10
        </span>
      </div>

      {isFinale ? (
        <div
          style={{
            position: "absolute",
            top: 92,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            fontSize: 64,
            opacity: enter,
          }}
        >
          👑
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          top: isFinale ? 184 : 176,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <BikeCard
          bike={bike}
          enter={enter}
          kenBurns={kenBurns}
          shine={shine}
          flagIn={flagIn}
          frame={frame}
          rankPulse={rankPulse}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 966,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: 14,
            letterSpacing: 5.4,
            textTransform: "uppercase",
            color: isFinale ? palette.amber : palette.amberSoft,
            opacity: metaIn * 0.95,
            translate: `0px ${(1 - metaIn) * 14}px`,
          }}
        >
          {isFinale ? "The most expensive bike" : bike.brand}
        </div>

        <div style={{ overflow: "hidden", paddingBottom: 12, marginTop: 4 }}>
          <div
            style={{
              fontFamily: displayFamily,
              fontWeight: 700,
              fontSize: nameSize,
              lineHeight: 1.02,
              letterSpacing: -2.2,
              color: palette.ink,
              opacity: nameIn,
              translate: `0px ${(1 - nameIn) * 70}px`,
              textShadow: "0 18px 50px rgba(0,0,0,0.6)",
            }}
          >
            {bike.name}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 1090,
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
            opacity: 0.85,
          }}
        >
          Approx. ex-showroom price
        </div>
        <PriceCounter
          value={bike.priceLakhs}
          fontSize={isFinale ? 142 : 128}
          startFrame={counterStart}
          durationInFrames={counterDuration}
          delay={12}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1284,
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
            border: `1px solid ${bike.accent}55`,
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
              backgroundColor: bike.accent,
              boxShadow: `0 0 14px ${bike.accent}`,
            }}
          />
          <span
            style={{
              fontFamily: interFamily,
              fontSize: 22,
              fontWeight: 600,
              color: palette.ink,
              letterSpacing: 0.2,
            }}
          >
            {bike.brand}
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
              fontSize: 13,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: palette.muted,
            }}
          >
            {bike.type}
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 1364,
          left: 76,
          right: 76,
          display: "flex",
          gap: 14,
        }}
      >
        <StatBox label="Engine" value={bike.engine} delay={22} accent="rgba(251,146,60,0.28)" />
        <StatBox label="Output" value={bike.power} delay={25} />
        <StatBox label="Segment" value={bike.type} delay={28} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1484,
          left: 76,
          right: 76,
        }}
      >
        <AnimatedProgressBar
          value={bike.priceLakhs}
          max={MAX_PRICE}
          delay={isFinale ? 30 : 24}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1586,
          left: 110,
          right: 110,
          textAlign: "center",
          fontFamily: interFamily,
          fontSize: 22,
          lineHeight: 1.46,
          color: "#D7DEE8",
          opacity: metaIn * 0.9,
          translate: `0px ${(1 - metaIn) * 16}px`,
        }}
      >
        {bike.descriptor}
      </div>

      {isFinale ? (
        <div
          style={{
            position: "absolute",
            top: 1752,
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
              color: palette.amberSoft,
            }}
          >
            <span style={{ color: palette.amber }}>★</span>
            Number one · 2026
            <span style={{ color: palette.amber }}>★</span>
          </div>
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(251,146,60,0.03) 0%, transparent 24%, transparent 74%, ${bike.accent}0a 100%)`,
          pointerEvents: "none",
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};
