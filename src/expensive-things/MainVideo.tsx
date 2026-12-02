import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { getAudioDuration } from "@remotion/media-utils";
import { Background } from "./Background";
import { THINGS } from "./data";
import { Hud } from "./Hud";
import { IntroScene } from "./IntroScene";
import { OutroScene } from "./OutroScene";
import { ThingProfile } from "./ThingProfile";

export type ExpensiveThingsProps = {
  sceneFrames: number[];
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const INTRO_AUDIO = "voiceover/expensive-things/01-intro.mp3";
const OUTRO_AUDIO = "voiceover/expensive-things/12-outro.mp3";
const MUSIC = "audio/music-billionaires.wav";
const WHOOSH = "audio/sfx-whoosh.wav";
const IMPACT = "audio/sfx-impact.wav";
const SHIMMER = "audio/sfx-shimmer.wav";
const TICK = "audio/sfx-tick.wav";

const AUDIO_FILES = [
  INTRO_AUDIO,
  ...THINGS.map((thing) => thing.audio),
  OUTRO_AUDIO,
];

// Fallback durations (30 fps); real values come from calculateMetadata.
export const FALLBACK_FRAMES = [
  357, 379, 363, 398, 352, 396, 345, 342, 383, 428, 429, 274,
];

export const calculateMetadata: CalculateMetadataFunction<
  ExpensiveThingsProps
> = async () => {
  const durations = await Promise.all(
    AUDIO_FILES.map((file) => getAudioDuration(staticFile(file))),
  );

  const sceneFrames = durations.map((seconds) =>
    Math.max(60, Math.ceil((seconds + 0.2) * FPS)),
  );

  return {
    durationInFrames: sceneFrames.reduce((sum, frames) => sum + frames, 0),
    props: { sceneFrames },
  };
};

const GlobalFade: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  const fade = Math.min(
    interpolate(frame, [0, 14], [1, 0], { extrapolateRight: "clamp" }),
    interpolate(frame, [total - 22, total], [0, 1], {
      extrapolateLeft: "clamp",
    }),
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#02050A",
        opacity: fade,
        pointerEvents: "none",
      }}
    />
  );
};

const MusicBed: React.FC<{ total: number }> = ({ total }) => {
  return (
    <Audio
      src={staticFile(MUSIC)}
      loop
      volume={(frame) => {
        const fadeIn = interpolate(frame, [0, 30], [0, 0.26], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const fadeOut = interpolate(frame, [total - 70, total - 6], [0.26, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return Math.min(fadeIn, fadeOut);
      }}
    />
  );
};

export const TopExpensiveThings: React.FC<ExpensiveThingsProps> = ({
  sceneFrames,
}) => {
  const frames = sceneFrames.length === 12 ? sceneFrames : FALLBACK_FRAMES;
  const intro = frames[0];
  const outro = frames[11];
  const total = frames.reduce((sum, value) => sum + value, 0);
  const profiles = frames.slice(1, 11);

  const offsets = frames.reduce<number[]>((acc, value, index) => {
    acc.push(index === 0 ? 0 : acc[index - 1] + frames[index - 1]);
    return acc;
  }, []);

  const finaleOffset = offsets[10];

  return (
    <AbsoluteFill style={{ backgroundColor: "#050A12" }}>
      <Background />

      <Sequence durationInFrames={intro} name="01 · Intro">
        <Audio src={staticFile(INTRO_AUDIO)} />
        <IntroScene durationInFrames={intro} />
      </Sequence>

      {THINGS.map((thing, index) => (
        <Sequence
          key={thing.rank}
          from={offsets[index + 1]}
          durationInFrames={profiles[index]}
          name={`${String(index + 2).padStart(2, "0")} · #${thing.rank} ${thing.name}`}
        >
          <Audio src={staticFile(thing.audio)} />
          <ThingProfile
            thing={thing}
            durationInFrames={profiles[index]}
            variant={index}
            isFinale={thing.rank === 1}
          />
        </Sequence>
      ))}

      <Sequence from={offsets[11]} durationInFrames={outro} name="12 · Outro">
        <Audio src={staticFile(OUTRO_AUDIO)} />
        <OutroScene durationInFrames={outro} />
      </Sequence>

      <MusicBed total={total} />

      {offsets.slice(1).map((offset) => (
        <Sequence
          key={`whoosh-${offset}`}
          from={offset}
          durationInFrames={22}
          name={`SFX · whoosh ${offset}`}
        >
          <Audio src={staticFile(WHOOSH)} volume={0.26} />
        </Sequence>
      ))}

      {offsets.slice(1, 11).map((offset) => (
        <Sequence
          key={`tick-${offset}`}
          from={offset + 5}
          durationInFrames={16}
          name={`SFX · tick ${offset}`}
        >
          <Audio src={staticFile(TICK)} volume={0.13} />
        </Sequence>
      ))}

      <Sequence durationInFrames={30} name="SFX · opening impact">
        <Audio src={staticFile(IMPACT)} volume={0.36} />
      </Sequence>
      <Sequence
        from={finaleOffset}
        durationInFrames={60}
        name="SFX · finale impact"
      >
        <Audio src={staticFile(IMPACT)} volume={0.44} />
      </Sequence>
      <Sequence
        from={finaleOffset + 18}
        durationInFrames={130}
        name="SFX · finale shimmer"
      >
        <Audio src={staticFile(SHIMMER)} volume={0.2} />
      </Sequence>

      <Hud sceneFrames={frames} />
      <GlobalFade total={total} />
    </AbsoluteFill>
  );
};
