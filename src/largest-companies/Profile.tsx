import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AbsoluteFill } from "remotion";
import { CompanyCard } from "./CompanyCard";
import type { Company } from "./data";
import { DATA_DATE, DATA_SOURCE } from "./data";
import { RankingBadge } from "./RankingBadge";
import { RevenueBar } from "./RevenueBar";
import {
  displayFamily,
  interFamily,
  palette,
  steelGradient,
} from "./theme";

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
        background: steelGradient,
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
          fontSize: value.length > 15 ? 18 : value.length > 11 ? 21 : 25,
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

export const Profile: React.FC<{
  company: Company;
  durationInFrames: number;
  variant: number;
  isFinale?: boolean;
}> = ({ company, durationInFrames, variant, isFinale = false }) => {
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

  const kenBurns = 1.02 + (frame / Math.max(1, durationInFrames)) * 0.05;
  const shine = spring({
    frame,
    fps,
    delay: isFinale ? 30 : 14,
    durationInFrames: isFinale ? 48 : 40,
    config: { damping: 200 },
  });
  const rankPulse = Math.sin((frame / fps) * 2.6) * 0.5 + 0.5;
  const nameSize =
    company.name.length > 20
      ? 46
      : company.name.length > 15
        ? 54
        : company.name.length > 11
          ? 64
          : 80;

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
          background: `radial-gradient(ellipse 55% 46% at 50% 34%, ${company.accent}24 0%, ${company.accent}09 42%, transparent 74%)`,
          opacity: 0.9,
        }}
      />

      <RankingBadge rank={company.rank} variant={variant} />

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
            boxShadow: "0 0 14px rgba(251,191,36,0.9)",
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
          Countdown · Rank {String(company.rank).padStart(2, "0")} / 10
        </span>
      </div>

      {isFinale ? (
        <div
          style={{
            position: "absolute",
            top: 92,
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 58,
            opacity: enter,
          }}
        >
          🏆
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
        <CompanyCard
          company={company}
          enter={enter}
          kenBurns={kenBurns}
          shine={shine}
          flagIn={flagIn}
          rankPulse={rankPulse}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 764,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: 13,
            letterSpacing: 5.4,
            textTransform: "uppercase",
            color: isFinale ? palette.gold : palette.goldSoft,
            opacity: metaIn * 0.95,
            translate: `0px ${(1 - metaIn) * 14}px`,
          }}
        >
          {isFinale ? "The world's largest company" : company.industry}
        </div>

        <div style={{ overflow: "hidden", paddingBottom: 8, marginTop: 4 }}>
          <div
            style={{
              fontFamily: displayFamily,
              fontWeight: 700,
              fontSize: nameSize,
              lineHeight: 1.04,
              letterSpacing: nameSize > 60 ? -2.2 : -1.2,
              color: palette.ink,
              opacity: nameIn,
              translate: `0px ${(1 - nameIn) * 70}px`,
              textShadow: "0 18px 50px rgba(0,0,0,0.6)",
            }}
          >
            {company.name}
          </div>
        </div>

        <div
          style={{
            marginTop: 2,
            fontFamily: interFamily,
            fontSize: 19,
            letterSpacing: 0.4,
            color: palette.muted,
            opacity: metaIn * 0.9,
          }}
        >
          {company.headline}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 940,
          left: 88,
          right: 88,
        }}
      >
        <RevenueBar company={company} delay={22} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1082,
          left: 76,
          right: 76,
          display: "flex",
          gap: 14,
        }}
      >
        <StatBox
          label="Profit"
          value={company.profit}
          delay={24}
          accent="rgba(251,191,36,0.3)"
        />
        <StatBox label="Employees" value={company.employees} delay={27} />
        <StatBox label="Origin" value={company.country} delay={30} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1246,
          left: 110,
          right: 110,
          textAlign: "center",
          fontFamily: interFamily,
          fontSize: 22,
          lineHeight: 1.46,
          color: "#DCE6F2",
          opacity: metaIn * 0.92,
          translate: `0px ${(1 - metaIn) * 16}px`,
        }}
      >
        {company.descriptor}
      </div>

      {isFinale ? (
        <div
          style={{
            position: "absolute",
            top: 1420,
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
            Number one · Fortune Global 500 2026
            <span style={{ color: palette.gold }}>★</span>
          </div>
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          top: 1660,
          left: 90,
          right: 90,
          textAlign: "center",
          fontFamily: interFamily,
          fontSize: 12,
          lineHeight: 1.5,
          letterSpacing: 0.4,
          color: palette.mutedDeep,
          opacity: metaIn * 0.8,
        }}
      >
        Source: {DATA_SOURCE} · {DATA_DATE}
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(251,191,36,0.025) 0%, transparent 24%, transparent 74%, ${company.accent}0a 100%)`,
          pointerEvents: "none",
          opacity: 0.7,
        }}
      />
    </AbsoluteFill>
  );
};
