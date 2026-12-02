import { Img, staticFile } from "remotion";
import type { Thing } from "./data";
import { displayFamily, panelGradient, palette } from "./theme";

export const ThingCard: React.FC<{
  thing: Thing;
  enter: number;
  kenBurns: number;
  shine: number;
  metaIn: number;
}> = ({ thing, enter, kenBurns, shine, metaIn }) => {
  const contain =
    thing.category === "Musical instrument" ||
    thing.category === "Manuscript" ||
    thing.category === "Postage stamp";
  const position =
    thing.category === "Painting" ? "50% 30%" : thing.category === "Car" ? "50% 50%" : "50% 45%";

  return (
    <div
      style={{
        position: "relative",
        width: 852,
        height: 724,
        borderRadius: 38,
        overflow: "hidden",
        border: `1px solid ${thing.accent}55`,
        background: `linear-gradient(160deg, ${thing.accent}1c, #04060B 66%)`,
        boxShadow:
          "0 40px 90px rgba(0,0,0,0.58), 0 0 70px rgba(245,200,106,0.06)",
        opacity: enter,
        scale: 0.94 + enter * 0.06,
      }}
    >
      {thing.image ? (
        <Img
          src={staticFile(thing.image)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: contain ? "contain" : "cover",
            objectPosition: position,
            scale: kenBurns,
            padding: contain ? 26 : 0,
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
            background: `radial-gradient(circle at 50% 38%, ${thing.accent}34 0%, #0B1020 52%, #04060B 100%)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -110,
              width: 640,
              height: 640,
              borderRadius: "50%",
              border: `1px solid ${thing.accent}38`,
              boxShadow: `inset 0 0 120px ${thing.accent}1c`,
            }}
          />
          <div
            style={{
              fontFamily: displayFamily,
              fontSize: thing.monogram.length > 2 ? 190 : 250,
              fontWeight: 700,
              letterSpacing: -14,
              lineHeight: 1,
              color: "transparent",
              WebkitTextStroke: `2px ${thing.accent}bb`,
              opacity: 0.94,
            }}
          >
            {thing.monogram}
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
            {thing.category} · Record holder
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(2,3,7,0.2) 0%, transparent 34%, rgba(2,3,7,0.3) 62%, rgba(2,3,7,0.95) 100%)",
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
            "linear-gradient(90deg, transparent, rgba(255,248,220,0.14), rgba(90,217,232,0.08), transparent)",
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
          background: "rgba(3,5,10,0.66)",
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
            backgroundColor: thing.accent,
            boxShadow: `0 0 12px ${thing.accent}`,
          }}
        />
        VERIFIED SALE · {thing.year}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 28,
          left: 30,
          right: 30,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          opacity: metaIn,
          translate: `0px ${(1 - metaIn) * 18}px`,
        }}
      >
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,0.16)",
            background: panelGradient,
            fontFamily: displayFamily,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 0.4,
            color: palette.ink,
            textShadow: "0 8px 24px rgba(0,0,0,0.7)",
          }}
        >
          {thing.category}
        </div>
        <div
          style={{
            fontFamily: displayFamily,
            fontSize: 14,
            letterSpacing: 2.6,
            textTransform: "uppercase",
            color: palette.goldSoft,
            textAlign: "right",
          }}
        >
          {thing.venue}
        </div>
      </div>
    </div>
  );
};
