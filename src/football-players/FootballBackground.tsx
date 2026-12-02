import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { displayFamily, palette } from "./theme";

const pseudoRandom = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const BALLS = new Array(14).fill(true).map((_, i) => ({
  left: pseudoRandom(i + 5) * 104 - 2,
  top: pseudoRandom(i + 61) * 100,
  size: 34 + pseudoRandom(i + 113) * 110,
  speed: 0.22 + pseudoRandom(i + 167) * 0.55,
  phase: pseudoRandom(i + 211) * 6.28,
  rotate: (pseudoRandom(i + 257) - 0.5) * 30,
}));

const DUST = new Array(44).fill(true).map((_, i) => ({
  left: pseudoRandom(i + 13) * 100,
  size: 1.2 + pseudoRandom(i + 73) * 2.4,
  speed: 0.35 + pseudoRandom(i + 127) * 1.25,
  phase: pseudoRandom(i + 181) * 100,
  drift: (pseudoRandom(i + 233) - 0.5) * 60,
  alt: i % 4 === 0,
}));

const TICKER = [
  "PACE",
  "SKILL",
  "GOALS",
  "VISION",
  "POWER",
  "CONTROL",
  "IMPACT",
  "FORM",
  "CLASS",
  "GLORY",
];

export const FootballBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;

  const sway = (amount: number, speed: number, offset = 0) =>
    Math.sin(seconds * speed + offset) * amount;

  const chartProgress = interpolate(frame, [0, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tickerOffset = (frame * 1.15) % 720;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(168deg, ${palette.bg} 0%, ${palette.bgAlt} 58%, ${palette.bgDeep} 100%)`,
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 1260,
          height: 1260,
          left: -520 + sway(46, 0.18),
          top: -640 + sway(34, 0.14, 1.2),
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(230,255,87,0.16) 0%, rgba(230,255,87,0.05) 44%, transparent 70%)",
          filter: "blur(72px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 1180,
          height: 1180,
          right: -560 + sway(40, 0.22, 2.4),
          bottom: -600 + sway(30, 0.17, 0.5),
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(34,211,238,0.2) 0%, rgba(34,211,238,0.06) 46%, transparent 72%)",
          filter: "blur(76px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 1500,
          height: 1500,
          left: -210,
          top: 70,
          borderRadius: "50%",
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(230,255,87,0.1) 18deg, transparent 42deg, transparent 180deg, rgba(34,211,238,0.1) 200deg, transparent 226deg)",
          filter: "blur(2px)",
          opacity: 0.26,
          rotate: `${seconds * 4.2}deg`,
          maskImage:
            "radial-gradient(circle, transparent 42%, black 52%, black 68%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 42%, black 52%, black 68%, transparent 78%)",
        }}
      />

      {/* pitch lines */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.08,
        }}
      >
        <rect
          x="80"
          y="120"
          width="920"
          height="1680"
          rx="24"
          fill="none"
          stroke="white"
          strokeWidth="3"
        />
        <line x1="80" y1="960" x2="1000" y2="960" stroke="white" strokeWidth="3" />
        <circle cx="540" cy="960" r="180" fill="none" stroke="white" strokeWidth="3" />
        <rect x="260" y="120" width="560" height="260" fill="none" stroke="white" strokeWidth="3" />
        <rect x="260" y="1540" width="560" height="260" fill="none" stroke="white" strokeWidth="3" />
      </svg>

      {BALLS.map((ball, i) => {
        const travel = (ball.top + frame * ball.speed * 0.06) % 120;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${ball.left}%`,
              top: `${travel - 10}%`,
              fontFamily: displayFamily,
              fontSize: ball.size,
              fontWeight: 700,
              color: "rgba(230,255,87,0.045)",
              rotate: `${ball.rotate + sway(3, 0.2, ball.phase)}deg`,
            }}
          >
            ⚽
          </div>
        );
      })}

      {DUST.map((dust, i) => {
        const travel = ((frame * dust.speed + dust.phase * 9) % 1250) / 1250;
        const y = 106 - travel * 112;
        const x = dust.left + Math.sin(travel * 5 + i) * (dust.drift / 100);
        const fade =
          Math.sin(Math.min(1, travel * 1.1) * Math.PI) *
          (0.3 + 0.7 * pseudoRandom(i + 313));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: dust.size,
              height: dust.size,
              borderRadius: "50%",
              backgroundColor: dust.alt ? palette.blueSoft : palette.goldSoft,
              opacity: fade * 0.55,
              boxShadow: dust.alt
                ? "0 0 12px rgba(103,232,249,0.7)"
                : "0 0 14px rgba(230,255,87,0.75)",
            }}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          bottom: 96,
          left: 0,
          right: 0,
          display: "flex",
          gap: 46,
          whiteSpace: "nowrap",
          transform: `translateX(${-tickerOffset}px)`,
          opacity: 0.16,
          fontFamily: displayFamily,
          fontSize: 13,
          letterSpacing: 4,
          color: palette.goldSoft,
        }}
      >
        {[...TICKER, ...TICKER, ...TICKER].map((item, i) => (
          <span key={i}>
            {item}
            <span style={{ color: palette.blue, marginLeft: 46 }}>•</span>
          </span>
        ))}
      </div>

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(3,8,6,0.82) 0%, transparent 17%, transparent 72%, rgba(3,8,6,0.78) 92%, rgba(3,8,6,0.96) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 82% 66% at 50% 44%, transparent 26%, rgba(3,8,6,0.42) 72%, rgba(3,8,6,0.9) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          opacity: chartProgress * 0.18,
          mixBlendMode: "overlay",
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, transparent 1px, transparent 6px)",
        }}
      />
    </AbsoluteFill>
  );
};
