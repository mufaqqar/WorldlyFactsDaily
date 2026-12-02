import { Img, staticFile, useCurrentFrame } from "remotion";
import { gradients, hexToRgba, normalizeAccent } from "./theme";

export type PhotoTone = "cool" | "warm" | "neutral";

const toneFilter = (tone: PhotoTone): string => {
  if (tone === "warm") return "saturate(1.02) contrast(1.06) sepia(0.06)";
  if (tone === "cool") return "saturate(1.04) contrast(1.08) hue-rotate(-6deg)";
  return "saturate(1.05) contrast(1.06)";
};

/**
 * Full-bleed photo with a slow Ken Burns push and a readable scrim.
 * The photo is optional: a designed fallback keeps the frame intentional.
 */
export const PhotoBackdrop: React.FC<{
  src?: string;
  accent?: string;
  tone?: PhotoTone;
  zoom?: number;
  position?: string;
  scrim?: "bottom" | "left" | "full";
  dim?: number;
  children?: React.ReactNode;
}> = ({
  src,
  accent = "#e8b44a",
  tone = "neutral",
  zoom = 0.09,
  position = "50% 42%",
  scrim = "bottom",
  dim = 0.42,
  children,
}) => {
  const frame = useCurrentFrame();
  const color = normalizeAccent(accent);
  const scale = 1.04 + frame * 0.00035 * (zoom / 0.09);
  const shiftX = Math.sin(frame / 260) * 8;
  const shiftY = Math.cos(frame / 300) * 6;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", backgroundColor: "#05060a" }}>
      {src ? (
        <Img
          src={src.startsWith("http") ? src : staticFile(src)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: position,
            filter: `${toneFilter(tone)} brightness(${1 - dim * 0.55})`,
            transform: `scale(${scale}) translate(${shiftX}px, ${shiftY}px)`,
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 80% 65% at 62% 30%, ${hexToRgba(
              color,
              0.22,
            )} 0%, transparent 62%), linear-gradient(160deg, #0d1118, #05060a 72%)`,
          }}
        />
      )}

      {scrim === "bottom" ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(4,5,7,0.28) 0%, rgba(4,5,7,0.10) 34%, rgba(4,5,7,0.80) 76%, rgba(4,5,7,0.97) 100%)",
          }}
        />
      ) : null}
      {scrim === "left" ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(90deg, rgba(4,5,7,0.96) 0%, rgba(4,5,7,0.74) 42%, rgba(4,5,7,0.16) 78%, rgba(4,5,7,0.38) 100%)",
          }}
        />
      ) : null}
      {scrim === "full" ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 78% 70% at 50% 44%, ${hexToRgba(
              color,
              0.08,
            )} 0%, rgba(4,5,7,0.52) 58%, rgba(4,5,7,0.92) 100%)`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: gradients.scrim,
          opacity: 0.22,
          mixBlendMode: "multiply",
        }}
      />
      {children}
    </div>
  );
};

/** A contained photo card with a gradient edge and caption. */
export const PhotoCard: React.FC<{
  src?: string;
  accent?: string;
  label?: string;
  height: number;
  radius?: number;
  children?: React.ReactNode;
}> = ({ src, accent = "#e8b44a", label, height, radius = 22, children }) => {
  const frame = useCurrentFrame();
  const color = normalizeAccent(accent);
  const scale = 1.02 + frame * 0.00028;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height,
        borderRadius: radius,
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.12)",
        background: "#0b0e14",
        boxShadow: "0 26px 70px rgba(0,0,0,0.52)",
      }}
    >
      {src ? (
        <Img
          src={src.startsWith("http") ? src : staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            background: `radial-gradient(ellipse 80% 70% at 50% 40%, ${hexToRgba(
              color,
              0.25,
            )} 0%, transparent 66%), linear-gradient(150deg, #12161f, #06070b)`,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, transparent 42%, rgba(4,5,7,0.55) 76%, rgba(4,5,7,0.9) 100%)",
        }}
      />
      {label ? (
        <div
          style={{
            position: "absolute",
            left: 18,
            bottom: 14,
            fontFamily: "Inter, system-ui, sans-serif",
            fontSize: 13,
            letterSpacing: 2.4,
            textTransform: "uppercase",
            color: "rgba(247,244,236,0.86)",
          }}
        >
          {label}
        </div>
      ) : null}
      {children}
    </div>
  );
};
