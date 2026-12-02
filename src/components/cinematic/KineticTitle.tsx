import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fitTitleSize, displayFamily, type as typeScale } from "./theme";

/**
 * Word-by-word title reveal. Words rise from a masked line with a small
 * stagger; the whole block drifts up slightly as the scene progresses.
 */
export const KineticTitle: React.FC<{
  text: string;
  baseSize?: number;
  minSize?: number;
  maxLines?: number;
  maxWidth?: number;
  color?: string;
  delay?: number;
  staggerFrames?: number;
  align?: "left" | "center";
  uppercase?: boolean;
  letterSpacing?: number;
  fontWeight?: number;
  lineHeight?: number;
}> = ({
  text,
  baseSize = typeScale.title,
  minSize = 38,
  maxLines = 3,
  maxWidth = 900,
  color = "#f7f4ec",
  delay = 4,
  staggerFrames = 4,
  align = "left",
  uppercase = false,
  letterSpacing = -2,
  fontWeight = 700,
  lineHeight = 1.04,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = fitTitleSize(text, baseSize, { min: minSize, maxLines, maxWidth });
  const words = text.trim().split(/\s+/).filter(Boolean);

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: `${Math.round(size * 0.24)}px`,
        rowGap: 0,
        fontFamily: displayFamily,
        fontSize: size,
        fontWeight,
        lineHeight,
        letterSpacing,
        color,
        textTransform: uppercase ? "uppercase" : "none",
        textShadow: "0 18px 46px rgba(0,0,0,0.55)",
      }}
    >
      {words.map((word, index) => {
        const progress = spring({
          frame,
          fps,
          delay: delay + index * staggerFrames,
          durationInFrames: 26,
          config: { damping: 200 },
        });
        return (
          <span
            key={`${word}-${index}`}
            style={{
              display: "inline-block",
              overflow: "hidden",
              paddingBottom: size * 0.08,
              marginBottom: -size * 0.08,
            }}
          >
            <span
              style={{
                display: "inline-block",
                opacity: progress,
                transform: `translateY(${(1 - progress) * 108}%)`,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Small all-caps label with an animated rule. */
export const Kicker: React.FC<{
  text: string;
  accent?: string;
  delay?: number;
  color?: string;
  width?: number;
}> = ({ text, accent = "#e8b44a", delay = 0, color, width = 46 }) => {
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
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 12}px)`,
        fontFamily: displayFamily,
        fontSize: 14,
        letterSpacing: 4.6,
        textTransform: "uppercase",
        color: color ?? accent,
      }}
    >
      <span
        style={{
          width: width * enter,
          height: 1,
          background: `linear-gradient(90deg, ${accent}, transparent)`,
        }}
      />
      <span>{text}</span>
    </div>
  );
};
