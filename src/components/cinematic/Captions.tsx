import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { useCinematicLayout } from "./layout";
import { displayFamily, interFamily, palette } from "./theme";

export type CaptionWord = { text: string; startMs: number; endMs: number };
export type CaptionCue = { words: CaptionWord[]; startMs: number; endMs: number };

export const buildCues = (
  words: CaptionWord[],
  language = "en",
  maxChars = 44,
): CaptionCue[] => {
  const cues: CaptionCue[] = [];
  let current: CaptionWord[] = [];
  let chars = 0;

  const flush = () => {
    if (!current.length) return;
    cues.push({
      words: current,
      startMs: current[0].startMs,
      endMs: current[current.length - 1].endMs,
    });
    current = [];
    chars = 0;
  };

  for (const word of words) {
    if (!word || !word.text) continue;
    const clean = word.text.trim();
    if (!clean) continue;
    const previous = current[current.length - 1];
    const gap = previous ? word.startMs - previous.endMs : 0;
    const limit = language.startsWith("es") ? maxChars + 6 : maxChars;
    const punctuation = /[.!?…]$/.test(previous?.text ?? "");
    if (current.length && (chars + clean.length + 1 > limit || gap > 520 || punctuation)) {
      flush();
    }
    current.push({ ...word, text: clean });
    chars += clean.length + 1;
  }
  flush();
  return cues;
};

const Cue: React.FC<{
  cue: CaptionCue;
  timeMs: number;
  language: string;
  accent: string;
  fontSize: number;
}> = ({ cue, timeMs, language, accent, fontSize }) => {
  const activeIndex = cue.words.findIndex(
    (word) => timeMs >= word.startMs && timeMs < word.endMs + 40,
  );

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "flex-end",
        gap: `0 ${Math.round(fontSize * 0.26)}px`,
        fontFamily: language.startsWith("es") ? interFamily : displayFamily,
        fontSize,
        lineHeight: 1.24,
        fontWeight: 600,
        letterSpacing: -0.4,
        textAlign: "center",
        textShadow: "0 3px 18px rgba(0,0,0,0.92), 0 1px 2px rgba(0,0,0,0.9)",
      }}
    >
      {cue.words.map((word, index) => {
        const active = index === activeIndex;
        const spoken = activeIndex === -1 || index < activeIndex;
        return (
          <span
            key={`${word.text}-${index}-${word.startMs}`}
            style={{
              color: active ? accent : spoken ? palette.ink : "rgba(247,244,236,0.55)",
              transform: active ? "translateY(-2px)" : "translateY(0)",
              transition: "none",
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Word-synced captions. Words come from Edge TTS boundaries, so the highlight
 * follows the actual narration rather than an estimate.
 */
export const SceneCaptions: React.FC<{
  words?: CaptionWord[];
  accent?: string;
  offsetMs?: number;
  bottom?: number;
  compact?: boolean;
  language?: string;
}> = ({ words, accent = palette.amber, offsetMs = 0, bottom, compact, language = "en" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { isVertical, captionWidth, safeBottom } = useCinematicLayout();
  const timeMs = (frame / fps) * 1000 + offsetMs;

  if (!words || words.length === 0) return null;
  const cues = buildCues(words);
  if (cues.length === 0) return null;
  const cue =
    cues.find((entry) => timeMs >= entry.startMs - 80 && timeMs <= entry.endMs + 140) ??
    (timeMs < cues[0].startMs ? cues[0] : cues[cues.length - 1]);

  const first = cues[0].startMs;
  const last = cues[cues.length - 1].endMs;
  const visibility = Math.min(
    interpolate(timeMs, [first - 120, first + 80], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
    interpolate(timeMs, [last + 60, last + 320], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const fontSize = compact ? (isVertical ? 32 : 26) : isVertical ? 40 : 32;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: bottom ?? (isVertical ? safeBottom + 78 : 62),
        width: captionWidth,
        translate: "-50% 0",
        opacity: visibility,
        padding: isVertical ? "18px 26px" : "12px 22px",
        borderRadius: 18,
        background:
          "linear-gradient(180deg, rgba(4,5,8,0.44), rgba(4,5,8,0.72))",
        border: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(6px)",
        pointerEvents: "none",
      }}
    >
      <Cue
        cue={cue}
        timeMs={timeMs}
        language={language}
        accent={accent}
        fontSize={fontSize}
      />
    </div>
  );
};
