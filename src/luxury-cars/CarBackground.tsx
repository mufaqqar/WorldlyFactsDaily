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

const GLINTS = new Array(16).fill(true).map((_, i) => ({
  left: pseudoRandom(i + 7) * 104 - 2,
  top: pseudoRandom(i + 63) * 100,
  width: 120 + pseudoRandom(i + 111) * 320,
  speed: 0.18 + pseudoRandom(i + 167) * 0.45,
  phase: pseudoRandom(i + 211) * 6.28,
  rotate: -18 + (pseudoRandom(i + 257) - 0.5) * 20,
  opacity: 0.02 + pseudoRandom(i + 301) * 0.04,
}));

const DUST = new Array(42).fill(true).map((_, i) => ({
  left: pseudoRandom(i + 13) * 100,
  size: 1.2 + pseudoRandom(i + 73) * 2.4,
  speed: 0.3 + pseudoRandom(i + 127) * 1.1,
  phase: pseudoRandom(i + 181) * 100,
  drift: (pseudoRandom(i + 233) - 0.5) * 60,
  alt: i % 4 === 0,
}));

const TICKER = [
  "LUXURY",
  "CRAFT",
  "POWER",
  "PRESTIGE",
  "DESIGN",
  "HERITAGE",
  "SPEED",
  "ICON",
  "BESPOKE",
  "LEGEND",
];

export const CarBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;

  const sway = (amount: number, speed: number, offset = 0) =>
    Math.sin(seconds * speed + offset) * amount;

  const chartProgress = interpolate(frame, [0, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tickerOffset = (frame * 1.05) % 760;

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
          left: -520 + sway(46, 0.16),
          top: -640 + sway(34, 0.13, 1.2),
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(212,175,55,0.16) 0%, rgba(212,175,55,0.05) 44%, transparent 70%)",
          filter: "blur(72px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 1180,
          height: 1180,
          right: -560 + sway(40, 0.2, 2.4),
          bottom: -600 + sway(30, 0.16, 0.5),
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(125,211,252,0.18) 0%, rgba(125,211,252,0.06) 46%, transparent 72%)",
          filter: "blur(76px)",
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 1500,
          height: 1500,
          left: -210,
          top: 80,
          borderRadius: "50%",
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(212,175,55,0.1) 18deg, transparent 42deg, transparent 180deg, rgba(125,211,252,0.09) 200deg, transparent 226deg)",
          filter: "blur(2px)",
          opacity: 0.24,
          rotate: `${seconds * 3.6}deg`,
          maskImage:
            "radial-gradient(circle, transparent 42%, black 52%, black 68%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 42%, black 52%, black 68%, transparent 78%)",
        }}
      />

      {/* road / speed lines */}
      <svg
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.09,
        }}
      >
        <defs>
          <linearGradient id="roadLine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(212,175,55,0)" />
            <stop offset="50%" stopColor="rgba(212,175,55,0.6)" />
            <stop offset="100%" stopColor="rgba(212,175,55,0)" />
          </linearGradient>
        </defs>
        <line x1="540" y1="140" x2="540" y2="1780" stroke="url(#roadLine)" strokeWidth="3" strokeDasharray="28 36" />
        <path d="M 120 1880 C 420 1200, 420 720, 540 120" stroke="rgba(125,211,252,0.25)" strokeWidth="2" fill="none" />
        <path d="M 960 1880 C 660 1200, 660 720, 540 120" stroke="rgba(125,211,252,0.25)" strokeWidth="2" fill="none" />
        <ellipse cx="540" cy="1520" rx="520" ry="140" fill="none" stroke="rgba(212,175,55,0.18)" strokeWidth="2" />
      </svg>

      {GLINTS.map((glint, i) => {
        const travel = (glint.top + frame * glint.speed * 0.05) % 120;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${glint.left}%`,
              top: `${travel - 10}%`,
              width: glint.width,
              height: 2,
              borderRadius: 99,
              background:
                "linear-gradient(90deg, transparent, rgba(243,227,163,0.7), transparent)",
              opacity: glint.opacity,
              rotate: `${glint.rotate}deg`,
              filter: "blur(1px)",
            }}
          />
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
              opacity: fade * 0.5,
              boxShadow: dust.alt
                ? "0 0 12px rgba(186,230,253,0.6)"
                : "0 0 14px rgba(243,227,163,0.7)",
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
          opacity: 0.14,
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
            "linear-gradient(180deg, rgba(2,3,5,0.82) 0%, transparent 17%, transparent 72%, rgba(2,3,5,0.78) 92%, rgba(2,3,5,0.96) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 82% 66% at 50% 44%, transparent 26%, rgba(2,3,5,0.42) 72%, rgba(2,3,5,0.9) 100%)",
        }}
      />

      <AbsoluteFill
        style={{
          opacity: chartProgress * 0.16,
          mixBlendMode: "overlay",
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, transparent 1px, transparent 6px)",
        }}
      />
    </AbsoluteFill>
  );
};
