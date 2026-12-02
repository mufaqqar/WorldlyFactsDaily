import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { useCinematicLayout } from "./layout";
import { displayFamily, hexToRgba, interFamily, normalizeAccent, palette } from "./theme";

export type TimelineEvent = {
  year: string;
  title: string;
  detail?: string;
  accent?: string;
};

const dot = (color: string, active: boolean) => ({
  width: active ? 18 : 12,
  height: active ? 18 : 12,
  borderRadius: 99,
  background: active ? color : "#0b0e14",
  border: `2px solid ${active ? color : hexToRgba(color, 0.55)}`,
  boxShadow: active ? `0 0 18px ${hexToRgba(color, 0.8)}` : "none",
});

/** Vertical rail for portrait, alternating rail for landscape. */
export const Timeline: React.FC<{
  events: TimelineEvent[];
  accent?: string;
}> = ({ events, accent = palette.amber }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { isVertical } = useCinematicLayout();
  const color = normalizeAccent(accent);
  if (!events.length) return null;

  if (isVertical) {
    return (
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 26, paddingLeft: 46 }}>
        <div
          style={{
            position: "absolute",
            left: 9,
            top: 10,
            bottom: 10,
            width: 2,
            background: `linear-gradient(180deg, ${hexToRgba(color, 0.65)}, ${hexToRgba(color, 0.06)})`,
          }}
        />
        {events.map((event, index) => {
          const enter = spring({
            frame,
            fps,
            delay: 8 + index * 7,
            durationInFrames: 26,
            config: { damping: 200 },
          });
          return (
            <div
              key={`${event.year}-${index}`}
              style={{ position: "relative", opacity: enter, transform: `translateX(${(1 - enter) * 22}px)` }}
            >
              <div style={{ position: "absolute", left: -46, top: 10, ...dot(normalizeAccent(event.accent ?? color), index === events.length - 1) }} />
              <div
                style={{
                  fontFamily: displayFamily,
                  fontSize: 15,
                  letterSpacing: 3.6,
                  color,
                  marginBottom: 5,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {event.year}
              </div>
              <div
                style={{
                  fontFamily: displayFamily,
                  fontSize: 32,
                  fontWeight: 600,
                  lineHeight: 1.14,
                  letterSpacing: -0.8,
                  color: palette.ink,
                }}
              >
                {event.title}
              </div>
              {event.detail ? (
                <div
                  style={{
                    marginTop: 7,
                    fontFamily: interFamily,
                    fontSize: 18,
                    lineHeight: 1.45,
                    color: palette.body,
                    opacity: 0.86,
                    maxWidth: "96%",
                  }}
                >
                  {event.detail}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    );
  }

  const progress = spring({
    frame,
    fps,
    delay: 6,
    durationInFrames: 34,
    config: { damping: 200 },
  });

  return (
    <div style={{ position: "relative", height: 380, marginTop: 28 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 188,
          height: 2,
          background: "rgba(255,255,255,0.09)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 188,
          height: 2,
          width: `${progress * 100}%`,
          background: `linear-gradient(90deg, ${hexToRgba(color, 0.15)}, ${color})`,
          boxShadow: `0 0 18px ${hexToRgba(color, 0.55)}`,
        }}
      />
      {events.map((event, index) => {
        const enter = spring({
          frame,
          fps,
          delay: 14 + index * 6,
          durationInFrames: 26,
          config: { damping: 200 },
        });
        const above = index % 2 === 0;
        const columnWidth = 100 / events.length;
        return (
          <div
            key={`${event.year}-${index}`}
            style={{
              position: "absolute",
              left: `${index * columnWidth}%`,
              width: `${columnWidth}%`,
              top: above ? 0 : 200,
              height: above ? 176 : 176,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              padding: "0 14px",
              opacity: enter,
              transform: `translateY(${(1 - enter) * (above ? 18 : -18)}px)`,
            }}
          >
            {above ? (
              <>
                <div style={{ fontFamily: displayFamily, fontSize: 17, letterSpacing: 3, color, marginBottom: 6 }}>{event.year}</div>
                <div style={{ fontFamily: displayFamily, fontSize: 26, fontWeight: 600, lineHeight: 1.12, color: palette.ink }}>{event.title}</div>
                {event.detail ? (
                  <div style={{ marginTop: 6, fontFamily: interFamily, fontSize: 15, lineHeight: 1.4, color: palette.muted }}>{event.detail}</div>
                ) : null}
              </>
            ) : null}
            <div style={{ position: "absolute", top: above ? 166 : 0, ...dot(normalizeAccent(event.accent ?? color), index === events.length - 1) }} />
            {!above ? (
              <>
                <div style={{ fontFamily: displayFamily, fontSize: 17, letterSpacing: 3, color, marginBottom: 6, marginTop: 8 }}>{event.year}</div>
                <div style={{ fontFamily: displayFamily, fontSize: 26, fontWeight: 600, lineHeight: 1.12, color: palette.ink }}>{event.title}</div>
                {event.detail ? (
                  <div style={{ marginTop: 6, fontFamily: interFamily, fontSize: 15, lineHeight: 1.4, color: palette.muted }}>{event.detail}</div>
                ) : null}
              </>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
