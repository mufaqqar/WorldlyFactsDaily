import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useCinematicLayout } from "./layout";
import { gradients, hexToRgba, normalizeAccent, palette } from "./theme";

const Orb: React.FC<{
  color: string;
  size: number;
  x: number;
  y: number;
  driftX: number;
  driftY: number;
  opacity: number;
  frame: number;
  slow?: boolean;
}> = ({ color, size, x, y, driftX, driftY, opacity, frame, slow }) => {
  const speed = slow ? 0.004 : 0.007;
  const dx = Math.sin(frame * speed + x) * driftX;
  const dy = Math.cos(frame * speed * 0.8 + y) * driftY;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${hexToRgba(color, opacity)} 0%, ${hexToRgba(
          color,
          opacity * 0.28,
        )} 38%, transparent 70%)`,
        filter: "blur(46px)",
        transform: `translate(${dx}px, ${dy}px)`,
      }}
    />
  );
};

/**
 * Persistent background: deep ink, two slow accent orbs, a faint technical
 * grid and a film-grain layer. No CSS animation; everything is frame-driven.
 */
export const CinematicBackground: React.FC<{
  accent?: string;
  seed?: number;
  intensity?: number;
}> = ({ accent, seed = 0, intensity = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { isVertical } = useCinematicLayout();
  const color = normalizeAccent(accent);
  const pulse = interpolate(
    Math.sin(frame / 70 + seed),
    [-1, 1],
    [0.62, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: gradients.night }}>
      <Orb
        color={color}
        size={Math.round(width * 0.92)}
        x={isVertical ? 70 : 78}
        y={isVertical ? 24 : 20}
        driftX={26}
        driftY={18}
        opacity={0.12 * intensity * pulse}
        frame={frame}
      />
      <Orb
        color={palette.sea}
        size={Math.round(width * 0.7)}
        x={isVertical ? 18 : 14}
        y={isVertical ? 72 : 82}
        driftX={22}
        driftY={26}
        opacity={0.07 * intensity}
        frame={frame}
        slow
      />
      <Orb
        color={palette.ember}
        size={Math.round(width * 0.44)}
        x={isVertical ? 86 : 90}
        y={isVertical ? 86 : 74}
        driftX={16}
        driftY={14}
        opacity={0.05 * intensity}
        frame={frame}
        slow
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${palette.line} 1px, transparent 1px), linear-gradient(90deg, ${palette.line} 1px, transparent 1px)`,
          backgroundSize: `${isVertical ? 120 : 96}px ${isVertical ? 120 : 96}px`,
          opacity: 0.16,
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 78%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 95% 78% at 50% 46%, transparent 32%, rgba(2,3,5,0.72) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: -height * 0.08,
          opacity: 0.13,
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='140' height='140' filter='url(%23n)' opacity='0.55'/></svg>\")",
          backgroundSize: "140px 140px",
          transform: `translate(${(frame * 7) % 140}px, ${(frame * 11) % 140}px)`,
          mixBlendMode: "overlay",
        }}
      />
    </div>
  );
};
