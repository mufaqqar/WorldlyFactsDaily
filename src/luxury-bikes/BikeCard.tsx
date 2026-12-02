import { Img, staticFile } from "remotion";
import type { LuxuryBike } from "./data";
import { amberGradient, displayFamily, palette } from "./theme";

type Props = {
  bike: LuxuryBike;
  enter: number;
  kenBurns: number;
  shine: number;
  flagIn: number;
  frame: number;
  rankPulse: number;
};

const Corner: React.FC<{ top?: boolean; left?: boolean }> = ({ top, left }) => (
  <div
    style={{
      position: "absolute",
      [top ? "top" : "bottom"]: 20,
      [left ? "left" : "right"]: 20,
      width: 34,
      height: 34,
      borderTop: top ? "2px solid rgba(251,146,60,0.78)" : "none",
      borderBottom: top ? "none" : "2px solid rgba(251,146,60,0.78)",
      borderLeft: left ? "2px solid rgba(251,146,60,0.78)" : "none",
      borderRight: left ? "none" : "2px solid rgba(251,146,60,0.78)",
      borderTopLeftRadius: top && left ? 8 : 0,
      borderBottomRightRadius: !top && !left ? 8 : 0,
      opacity: 0.74,
      zIndex: 4,
    }}
  />
);

export const BikeCard: React.FC<Props> = ({
  bike,
  enter,
  kenBurns,
  shine,
  flagIn,
  frame,
  rankPulse,
}) => {
  const translateX =
    (bike.rank % 4 === 0 ? -110 : bike.rank % 4 === 2 ? 110 : 0) * (1 - enter);
  const translateY =
    (bike.rank % 4 === 3 ? -90 : bike.rank % 4 === 1 ? 110 : 0) * (1 - enter);

  return (
    <div
      style={{
        position: "relative",
        width: 690,
        height: 760,
        padding: 5,
        borderRadius: 42,
        background:
          "linear-gradient(160deg, rgba(254,215,170,0.82) 0%, rgba(251,146,60,0.28) 22%, rgba(255,255,255,0.06) 48%, rgba(239,68,68,0.28) 100%)",
        boxShadow: `0 50px 120px rgba(0,0,0,0.66), 0 0 80px ${bike.accent}22`,
        opacity: enter,
        scale: 0.93 + 0.07 * enter,
        translate: `${translateX}px ${translateY}px`,
        rotate: `${(1 - enter) * (bike.rank % 2 === 0 ? -2 : 2)}deg`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 37,
          overflow: "hidden",
          backgroundColor: "#0B0D12",
        }}
      >
        {bike.image ? (
          <Img
            src={staticFile(bike.image)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: bike.objectPosition ?? "50% 54%",
              scale: kenBurns,
              filter: "contrast(1.06) saturate(1.05) brightness(0.96)",
              backgroundColor: "#1F2937",
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: `radial-gradient(circle at 50% 38%, ${bike.accent}32 0%, #111319 54%, #060709 100%)`,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -110,
                width: 640,
                height: 640,
                borderRadius: "50%",
                border: `1px solid ${bike.accent}33`,
                boxShadow: `inset 0 0 120px ${bike.accent}18`,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 70,
                fontFamily: displayFamily,
                fontSize: 12,
                letterSpacing: 4.4,
                textTransform: "uppercase",
                color: palette.muted,
              }}
            >
              Reference card · no free photo
            </div>
            <div
              style={{
                fontFamily: displayFamily,
                fontSize: bike.monogram.length > 2 ? 196 : 244,
                fontWeight: 700,
                letterSpacing: bike.monogram.length > 2 ? -12 : -16,
                lineHeight: 1,
                color: "transparent",
                WebkitTextStroke: `2px ${bike.accent}bb`,
                opacity: 0.94,
              }}
            >
              {bike.monogram}
            </div>
            <div
              style={{
                marginTop: 20,
                fontFamily: displayFamily,
                fontSize: 15,
                letterSpacing: 6,
                textTransform: "uppercase",
                color: palette.muted,
              }}
            >
              {bike.country}
            </div>
          </div>
        )}

        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(6,7,9,0.10) 0%, transparent 32%, rgba(6,7,9,0.32) 66%, rgba(6,7,9,0.94) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 80% 50% at 50% 18%, ${bike.accent}12 0%, transparent 62%)`,
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 22,
            left: 22,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 18px 10px 14px",
            borderRadius: 999,
            background: "rgba(7,8,11,0.74)",
            border: "1px solid rgba(251,146,60,0.38)",
            scale: 1 + rankPulse * 0.06,
          }}
        >
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 24,
              fontWeight: 700,
              lineHeight: 1,
              background: amberGradient,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {String(bike.rank).padStart(2, "0")}
          </span>
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 11,
              letterSpacing: 2.6,
              color: "rgba(255,255,255,0.66)",
            }}
          >
            RANK
          </span>
        </div>

        <div
          style={{
            position: "absolute",
            left: 24,
            bottom: 24,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "9px 16px 9px 10px",
            borderRadius: 999,
            background: "rgba(7,8,11,0.76)",
            border: "1px solid rgba(255,255,255,0.14)",
            opacity: flagIn,
            translate: `0px ${(1 - flagIn) * 18}px`,
          }}
        >
          <span
            style={{
              display: "flex",
              borderRadius: 99,
              overflow: "hidden",
              boxShadow: "0 2px 10px rgba(0,0,0,0.45)",
            }}
          >
            <Img
              src={staticFile(`flags/${bike.countryCode}.png`)}
              style={{
                width: 42,
                height: 28,
                objectFit: "cover",
                display: "block",
              }}
            />
          </span>
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 16,
              letterSpacing: 0.6,
              color: "rgba(255,255,255,0.9)",
            }}
          >
            {bike.country}
          </span>
        </div>

        <Corner top left />
        <Corner />

        <div
          style={{
            position: "absolute",
            top: -140,
            bottom: -140,
            left: -320 + shine * 1160,
            width: 150,
            rotate: "16deg",
            background:
              "linear-gradient(90deg, transparent, rgba(255,247,237,0.14), transparent)",
            opacity: 0.85,
          }}
        />
      </div>
    </div>
  );
};
