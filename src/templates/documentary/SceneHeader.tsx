import { interpolate, useCurrentFrame } from "remotion";
import { useCinematicLayout } from "../../components/cinematic/layout";
import { Kicker, KineticTitle } from "../../components/cinematic/KineticTitle";
import { interFamily, palette } from "../../components/cinematic/theme";

/** Kicker + headline + optional body, reused by every content scene. */
export const SceneHeader: React.FC<{
  kicker?: string;
  heading: string;
  body?: string;
  accent?: string;
  delay?: number;
  maxWidth?: number;
  size?: number;
  align?: "left" | "center";
}> = ({ kicker, heading, body, accent = palette.amber, delay = 0, maxWidth, size, align = "left" }) => {
  const frame = useCurrentFrame();
  const { isVertical, titleSize, bodySize, contentWidth } = useCinematicLayout();
  const bodyIn = interpolate(frame, [10 + delay, 30 + delay], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ width: maxWidth ?? contentWidth, textAlign: align }}>
      {kicker ? (
        <div style={{ display: "flex", justifyContent: align === "center" ? "center" : "flex-start", marginBottom: 18 }}>
          <Kicker text={kicker} accent={accent} delay={delay} />
        </div>
      ) : null}
      <KineticTitle
        text={heading}
        baseSize={size ?? titleSize}
        minSize={isVertical ? 42 : 40}
        maxLines={3}
        maxWidth={maxWidth ?? contentWidth}
        delay={delay + 2}
        align={align}
        color={palette.ink}
      />
      {body ? (
        <div
          style={{
            marginTop: 18,
            fontFamily: interFamily,
            fontSize: bodySize,
            lineHeight: 1.48,
            color: palette.body,
            opacity: bodyIn * 0.9,
            transform: `translateY(${(1 - bodyIn) * 12}px)`,
            maxWidth: isVertical ? "100%" : 820,
            marginLeft: align === "center" ? "auto" : undefined,
            marginRight: align === "center" ? "auto" : undefined,
          }}
        >
          {body}
        </div>
      ) : null}
    </div>
  );
};
