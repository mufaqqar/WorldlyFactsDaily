import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Mansion } from "./data";
import { PriceBar } from "./PriceBar";
import { PriceCounter } from "./PriceCounter";
import { RankingBadge } from "./RankingBadge";
import { MansionCard } from "./MansionCard";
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
        translate: `0px ${(1 - enter) * 14}px`,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: displayFamily,
          fontSize: 12,
          letterSpacing: 2.6,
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
          fontSize: value.length > 10 ? 19 : 26,
          fontWeight: 700,
          lineHeight: 1.1,
          color: palette.ink,
        }}
      >
        {value}
      </div>
    </div>
  );
};

export const MansionProfile: React.FC<{
  mansion: Mansion;
  durationInFrames: number;
  variant: number;
  isFinale?: boolean;
}> = ({ mansion, durationInFrames, variant, isFinale = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const exit = spring({
    frame,
    fps,
    delay: durationInFrames - 12,
    durationInFrames: 12,
    config: { damping: 200 },
  });
  const enter = spring({
    frame,
    fps,
    durationInFrames: 26,
    config: { damping: 17, stiffness: 115 },
  });
  const nameIn = spring({
    frame,
    fps,
    delay: 7,
    durationInFrames: 26,
    config: { damping: 18, stiffness: 120 },
  });
  const statIn = spring({
    frame,
    fps,
    delay: 13,
    durationInFrames: 26,
    config: { damping: 18, stiffness: 120 },
  });
  const metaIn = spring({
    frame,
    fps,
    delay: 19,
    durationInFrames: 26,
    config: { damping: 200 },
  });
  const cardIn = spring({
    frame,
    fps,
    delay: 22,
    durationInFrames: 24,
    config: { damping: 15, stiffness: 130 },
  });

  const kenBurns = 1.02 + (frame / Math.max(1, durationInFrames)) * 0.06;
  const shine = spring({
    frame,
    fps,
    delay: isFinale ? 26 : 12,
    durationInFrames: 46,
    config: { damping: 200 },
  });

  return (
    <AbsoluteFill
      style={{
        opacity: 1 - exit,
        translate: `0px ${-24 * exit}px`,
        scale: 1 + exit * 0.012,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 150,
          left: -160,
          right: -160,
          height: 1000,
          background: `radial-gradient(ellipse 54% 44% at ${variant % 2 === 0 ? 42 : 58}% 34%, ${mansion.accent}30 0%, ${mansion.accent}0b 46%, transparent 74%)`,
          filter: "blur(30px)",
          opacity: 0.9,
        }}
      />

      <RankingBadge rank={mansion.rank} />

      <div
        style={{
          position: "absolute",
          top: 128,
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
            boxShadow: `0 0 14px ${palette.gold}`,
          }}
        />
        <span
          style={{
            fontFamily: displayFamily,
            fontSize: 15,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: palette.goldSoft,
          }}
        >
          Countdown · Rank {String(mansion.rank).padStart(2, "0")} / 10
        </span>
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 208 : 220,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <MansionCard
          mansion={mansion}
          enter={enter}
          kenBurns={kenBurns}
          shine={shine}
          metaIn={cardIn}
        />
      </div>

      {isFinale ? (
        <div
          style={{
            position: "absolute",
            top: 172,
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 62,
            color: palette.gold,
            opacity: enter,
            filter: "drop-shadow(0 14px 30px rgba(245,200,106,0.45))",
          }}
        >
          ★
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          top: isFinale ? 968 : 980,
          left: 60,
          right: 60,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: mansion.name.length > 22 ? 54 : mansion.name.length > 16 ? 62 : 70,
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: -2.2,
            color: palette.ink,
            opacity: nameIn,
            translate: `0px ${(1 - nameIn) * 60}px`,
            textShadow: "0 18px 50px rgba(0,0,0,0.65)",
          }}
        >
          {mansion.name}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1062 : 1074,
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
            gap: 14,
            padding: "11px 26px",
            borderRadius: 999,
            border: `1px solid ${mansion.accent}66`,
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0.015))",
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: 99,
              backgroundColor: mansion.accent,
              boxShadow: `0 0 14px ${mansion.accent}`,
            }}
          />
          <span
            style={{
              fontFamily: interFamily,
              fontSize: 22,
              fontWeight: 600,
              color: palette.ink,
            }}
          >
            {mansion.category}
          </span>
          <span
            style={{
              width: 1,
              height: 22,
              backgroundColor: "rgba(255,255,255,0.18)",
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
            {mansion.year} · {mansion.venue}
          </span>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1128 : 1140,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: statIn,
        }}
      >
        <PriceCounter
          value={mansion.price}
          startFrame={isFinale ? 32 : 12}
          durationInFrames={Math.min(52, Math.max(24, durationInFrames - 46))}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1342 : 1354,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: displayFamily,
          fontSize: 27,
          fontWeight: 600,
          letterSpacing: 1.2,
          color: palette.goldSoft,
          opacity: metaIn,
          translate: `0px ${(1 - metaIn) * 16}px`,
        }}
      >
        {mansion.highlight}
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1412 : 1424,
          left: 74,
          right: 74,
          display: "flex",
          gap: 14,
        }}
      >
        <StatBox
          label="Rank"
          value={`#${mansion.rank}`}
          delay={23}
          accent={`${mansion.accent}55`}
        />
        <StatBox label="Figure year" value={mansion.year} delay={26} />
        <StatBox label="Price" value={mansion.priceLabel} delay={29} />
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1542 : 1554,
          left: 104,
          right: 104,
          textAlign: "center",
          fontFamily: interFamily,
          fontSize: 24,
          lineHeight: 1.45,
          color: "#DCE4F2",
          opacity: metaIn * 0.94,
          translate: `0px ${(1 - metaIn) * 16}px`,
        }}
      >
        {mansion.descriptor}
      </div>

      <div
        style={{
          position: "absolute",
          top: isFinale ? 1700 : 1712,
          left: 86,
          right: 86,
          opacity: statIn,
        }}
      >
        <PriceBar value={mansion.price} />
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(245,200,106,0.03) 0%, transparent 24%, transparent 76%, ${mansion.accent}0d 100%)`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
