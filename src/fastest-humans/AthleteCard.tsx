import { Img, staticFile } from "remotion";
import type { Athlete } from "./data";
import { displayFamily, palette } from "./theme";

export const AthleteCard: React.FC<{
  athlete: Athlete;
  enter: number;
  kenBurns: number;
  shine: number;
  flagIn: number;
}> = ({ athlete, enter, kenBurns, shine, flagIn }) => {
  return (
    <div
      style={{
        position: "relative",
        width: 852,
        height: 724,
        borderRadius: 38,
        overflow: "hidden",
        border: `1px solid ${athlete.accent}55`,
        background: `linear-gradient(160deg, ${athlete.accent}18, #050B14 64%)`,
        boxShadow:
          "0 40px 90px rgba(0,0,0,0.55), 0 0 70px rgba(56,225,240,0.08)",
        opacity: enter,
        scale: 0.94 + enter * 0.06,
      }}
    >
      {athlete.image ? (
        <Img
          src={staticFile(athlete.image)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 26%",
            scale: kenBurns,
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
            background: `radial-gradient(circle at 50% 38%, ${athlete.accent}30 0%, #0A1524 52%, #04080E 100%)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -110,
              width: 640,
              height: 640,
              borderRadius: "50%",
              border: `1px solid ${athlete.accent}33`,
              boxShadow: `inset 0 0 120px ${athlete.accent}18`,
            }}
          />
          <div
            style={{
              fontFamily: displayFamily,
              fontSize: 262,
              fontWeight: 700,
              letterSpacing: -16,
              lineHeight: 1,
              color: "transparent",
              WebkitTextStroke: `2px ${athlete.accent}aa`,
              opacity: 0.92,
            }}
          >
            {athlete.monogram}
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: displayFamily,
              fontSize: 15,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: palette.muted,
            }}
          >
            {athlete.country}
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(2,5,10,0.18) 0%, transparent 34%, rgba(2,5,10,0.28) 62%, rgba(2,5,10,0.94) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: -220,
          bottom: -220,
          left: -620 + shine * 2100,
          width: 240,
          rotate: "18deg",
          background:
            "linear-gradient(90deg, transparent, rgba(255,250,220,0.13), rgba(165,243,252,0.08), transparent)",
          filter: "blur(22px)",
          mixBlendMode: "screen",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 28,
          left: 28,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 18px",
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.18)",
          background: "rgba(3,8,15,0.62)",
          fontFamily: displayFamily,
          fontSize: 13,
          letterSpacing: 3,
          color: palette.goldSoft,
          opacity: enter,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 99,
            backgroundColor: athlete.accent,
            boxShadow: `0 0 12px ${athlete.accent}`,
          }}
        />
        WORLD ATHLETICS · 100 M
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 28,
          left: 30,
          display: "flex",
          alignItems: "center",
          gap: 14,
          opacity: flagIn,
          translate: `0px ${(1 - flagIn) * 18}px`,
        }}
      >
        <Img
          src={staticFile(`flags/${athlete.countryCode}.png`)}
          style={{
            width: 62,
            height: 42,
            objectFit: "cover",
            borderRadius: 5,
            border: "1px solid rgba(255,255,255,0.22)",
          }}
        />
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: 23,
            fontWeight: 700,
            letterSpacing: 0.4,
            color: palette.ink,
            textShadow: "0 8px 24px rgba(0,0,0,0.7)",
          }}
        >
          {athlete.country}
        </div>
      </div>
    </div>
  );
};
