import { Img, staticFile } from "remotion";
import type { Company } from "./data";
import { displayFamily, goldGradient } from "./theme";

type Props = {
  company: Company;
  enter: number;
  kenBurns: number;
  shine: number;
  flagIn: number;
  rankPulse: number;
};

const Corner: React.FC<{ top?: boolean; left?: boolean }> = ({ top, left }) => (
  <div
    style={{
      position: "absolute",
      [top ? "top" : "bottom"]: 18,
      [left ? "left" : "right"]: 18,
      width: 34,
      height: 34,
      borderTop: top ? "2px solid rgba(251,191,36,0.82)" : "none",
      borderBottom: top ? "none" : "2px solid rgba(251,191,36,0.82)",
      borderLeft: left ? "2px solid rgba(251,191,36,0.82)" : "none",
      borderRight: left ? "none" : "2px solid rgba(251,191,36,0.82)",
      borderTopLeftRadius: top && left ? 8 : 0,
      borderBottomRightRadius: !top && !left ? 8 : 0,
      opacity: 0.8,
      zIndex: 4,
    }}
  />
);

export const CompanyCard: React.FC<Props> = ({
  company,
  enter,
  kenBurns,
  shine,
  flagIn,
  rankPulse,
}) => {
  const translateX =
    (company.rank % 4 === 0 ? -110 : company.rank % 4 === 2 ? 110 : 0) *
    (1 - enter);
  const translateY =
    (company.rank % 4 === 3 ? -90 : company.rank % 4 === 1 ? 110 : 0) *
    (1 - enter);

  return (
    <div
      style={{
        position: "relative",
        width: 720,
        height: 556,
        padding: 5,
        borderRadius: 42,
        background:
          "linear-gradient(160deg, rgba(254,243,199,0.82) 0%, rgba(251,191,36,0.28) 22%, rgba(255,255,255,0.06) 48%, rgba(217,119,6,0.3) 100%)",
        boxShadow: `0 50px 120px rgba(0,0,0,0.7), 0 0 80px ${company.accent}22`,
        opacity: enter,
        scale: 0.93 + 0.07 * enter,
        translate: `${translateX}px ${translateY}px`,
        rotate: `${(1 - enter) * (company.rank % 2 === 0 ? -2 : 2)}deg`,
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 37,
          overflow: "hidden",
          backgroundColor: "#0A1420",
        }}
      >
        {company.image ? (
          <Img
            src={staticFile(company.image)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              objectPosition: "50% 50%",
              padding: 84,
              scale: kenBurns,
              filter: "contrast(1.06) saturate(1.04) brightness(1.02)",
              backgroundColor: "#0B1420",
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
              background: `radial-gradient(circle at 50% 38%, ${company.accent}30 0%, #0A1420 54%, #040912 100%)`,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -110,
                width: 640,
                height: 640,
                borderRadius: "50%",
                border: `1px solid ${company.accent}33`,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 74,
                fontFamily: displayFamily,
                fontSize: 12,
                letterSpacing: 4.4,
                textTransform: "uppercase",
                color: "#93A4BC",
              }}
            >
              Reference card · no free logo
            </div>
            <div
              style={{
                fontFamily: displayFamily,
                fontSize: company.monogram.length > 2 ? 176 : 220,
                fontWeight: 700,
                letterSpacing: company.monogram.length > 2 ? -12 : -16,
                lineHeight: 1,
                color: "transparent",
                WebkitTextStroke: `2px ${company.accent}bb`,
              }}
            >
              {company.monogram}
            </div>
            <div
              style={{
                marginTop: 20,
                fontFamily: displayFamily,
                fontSize: 15,
                letterSpacing: 6,
                textTransform: "uppercase",
                color: "#93A4BC",
              }}
            >
              {company.country}
            </div>
          </div>
        )}

        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(4,9,18,0.1) 0%, transparent 42%, rgba(4,9,18,0.44) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.32,
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent 0px, transparent 4px, rgba(254,243,199,0.045) 4px, rgba(254,243,199,0.045) 5px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 80% 50% at 50% 18%, ${company.accent}12 0%, transparent 62%)`,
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
            background: "rgba(4,9,18,0.78)",
            border: "1px solid rgba(251,191,36,0.44)",
            scale: 1 + rankPulse * 0.06,
          }}
        >
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 24,
              fontWeight: 700,
              lineHeight: 1,
              background: goldGradient,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {String(company.rank).padStart(2, "0")}
          </span>
          <span
            style={{
              fontFamily: displayFamily,
              fontSize: 11,
              letterSpacing: 2.6,
              color: "rgba(255,255,255,0.68)",
            }}
          >
            RANK
          </span>
        </div>

        <div
          style={{
            position: "absolute",
            top: 22,
            right: 22,
            padding: "9px 16px",
            borderRadius: 999,
            background: "rgba(4,9,18,0.74)",
            border: `1px solid ${company.accent}66`,
            fontFamily: displayFamily,
            fontSize: 13,
            letterSpacing: 2.4,
            textTransform: "uppercase",
            color: company.accent,
          }}
        >
          {company.industry}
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
            background: "rgba(4,9,18,0.82)",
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
              src={staticFile(`flags/${company.countryCode}.png`)}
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
              color: "rgba(255,255,255,0.92)",
            }}
          >
            {company.country}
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
              "linear-gradient(90deg, transparent, rgba(254,243,199,0.14), transparent)",
            opacity: 0.85,
          }}
        />
      </div>
    </div>
  );
};
