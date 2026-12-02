import { Img, staticFile } from "remotion";
import type { CricketPlayer } from "./data";
import { displayFamily, palette } from "./theme";

export const PlayerCard: React.FC<{
  player: CricketPlayer;
  enter: number;
  kenBurns: number;
  shine: number;
  flagIn: number;
}> = ({ player, enter, kenBurns, shine, flagIn }) => {
  return (
    <div
      style={{
        position: "relative",
        width: 852,
        height: 724,
        borderRadius: 38,
        overflow: "hidden",
        border: `1px solid ${player.accent}55`,
        background: `linear-gradient(160deg, ${player.accent}18, #06110C 64%)`,
        boxShadow:
          "0 40px 90px rgba(0,0,0,0.55), 0 0 70px rgba(34,197,94,0.08)",
        opacity: enter,
        scale: 0.94 + enter * 0.06,
      }}
    >
      {player.image ? (
        <Img
          src={staticFile(player.image)}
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
            background: `radial-gradient(circle at 50% 38%, ${player.accent}30 0%, #091810 52%, #040B07 100%)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -110,
              width: 640,
              height: 640,
              borderRadius: "50%",
              border: `1px solid ${player.accent}33`,
              boxShadow: `inset 0 0 120px ${player.accent}18`,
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
              WebkitTextStroke: `2px ${player.accent}aa`,
              opacity: 0.92,
            }}
          >
            {player.monogram}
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
            {player.country}
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(180deg, rgba(2,6,4,0.18) 0%, transparent 34%, rgba(2,6,4,0.28) 62%, rgba(2,6,4,0.94) 100%)`,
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
            "linear-gradient(90deg, transparent, rgba(255,250,220,0.13), rgba(134,239,172,0.08), transparent)",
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
          background: "rgba(3,10,7,0.62)",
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
            backgroundColor: player.accent,
            boxShadow: `0 0 12px ${player.accent}`,
          }}
        />
        ICC · {player.discipline.toUpperCase()}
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
          src={staticFile(`flags/${player.countryCode}.png`)}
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
          {player.country}
        </div>
      </div>
    </div>
  );
};
