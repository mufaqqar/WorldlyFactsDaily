import { AbsoluteFill, useCurrentFrame } from "remotion";
import { displayFamily, palette } from "./theme";

export const Hud: React.FC<{ sceneFrames: number[] }> = ({ sceneFrames }) => {
  const frame = useCurrentFrame();
  let active = 0;
  let consumed = 0;
  for (let index = 0; index < sceneFrames.length; index++) {
    if (frame >= consumed + sceneFrames[index]) {
      consumed += sceneFrames[index];
      active = index + 1;
    } else {
      break;
    }
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 62,
          right: 62,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: displayFamily,
          fontSize: 14,
          letterSpacing: 4.2,
          textTransform: "uppercase",
          color: palette.mutedDeep,
        }}
      >
        <span>Worldly Facts · Cricket</span>
        <span style={{ color: palette.gold }}>2026</span>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 44,
          left: 62,
          right: 62,
          display: "flex",
          gap: 7,
        }}
      >
        {sceneFrames.map((value, index) => (
          <div
            key={index}
            style={{
              flex: 1,
              height: 3,
              borderRadius: 4,
              backgroundColor:
                index <= active
                  ? palette.gold
                  : "rgba(255,255,255,0.14)",
              opacity: index === active ? 1 : index < active ? 0.58 : 1,
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
