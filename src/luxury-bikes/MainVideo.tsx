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
import { BikeProfile } from "./BikeProfile";
import { LUXURY_BIKES } from "./data";
import { Hud } from "./Hud";
import { IntroScene } from "./IntroScene";
import { OutroScene } from "./OutroScene";

export type LuxuryBikesProps = {
  sceneFrames: number[];
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Google TTS narration is a little slow; keep the finished short under 150s. */
export const NARRATION_RATE = 1.12;

const INTRO_AUDIO = "voiceover/luxury-bikes/01-intro.mp3";
const OUTRO_AUDIO = "voiceover/luxury-bikes/12-outro.mp3";
const MUSIC = "audio/music-billionaires.wav";
const WHOOSH = "audio/sfx-whoosh.wav";
const IMPACT = "audio/sfx-impact.wav";
const SHIMMER = "audio/sfx-shimmer.wav";
const TICK = "audio/sfx-tick.wav";

const AUDIO_FILES = [
  INTRO_AUDIO,
  ...LUXURY_BIKES.map((bike) => bike.audio),
  OUTRO_AUDIO,
];

// Fallback durations (30 fps) from public/voiceover/luxury-bikes/durations.json.
export const FALLBACK_FRAMES = [
  462, 345, 316, 297, 303, 310, 340, 320, 303, 392, 519, 181,
];

export const calculateMetadata: CalculateMetadataFunction<
  LuxuryBikesProps
> = async () => {
  const durations = await Promise.all(
    AUDIO_FILES.map((file) => getAudioDuration(staticFile(file))),
  );

  const sceneFrames = durations.map((seconds) =>
    Math.max(60, Math.ceil((seconds / NARRATION_RATE + 0.2) * FPS)),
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
        backgroundColor: "#030405",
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
      volume={(f) => {
        const fadeIn = interpolate(f, [0, 30], [0, 0.28], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const fadeOut = interpolate(f, [total - 70, total - 6], [0.28, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return Math.min(fadeIn, fadeOut);
      }}
    />
  );
};

export const TopLuxuryBikes: React.FC<LuxuryBikesProps> = ({ sceneFrames }) => {
  const frames = sceneFrames.length === 12 ? sceneFrames : FALLBACK_FRAMES;
  const intro = frames[0];
  const outro = frames[11];
  const total = frames.reduce((sum, value) => sum + value, 0);
  const profiles = frames.slice(1, 11);

  const offsets = frames.reduce<number[]>((acc, value, index) => {
    acc.push(index === 0 ? 0 : acc[index - 1] + frames[index - 1]);
    return acc;
  }, []);

  const outroOffset = offsets[11];
  const finaleOffset = offsets[10];

  return (
    <AbsoluteFill style={{ backgroundColor: "#08090C" }}>
      <Background />

      <Sequence durationInFrames={intro} name="01 · Intro">
        <Audio src={staticFile(INTRO_AUDIO)} playbackRate={NARRATION_RATE} />
        <IntroScene durationInFrames={intro} />
      </Sequence>

      {LUXURY_BIKES.map((bike, index) => (
        <Sequence
          key={bike.rank}
          from={offsets[index + 1]}
          durationInFrames={profiles[index]}
          name={`${String(index + 2).padStart(2, "0")} · #${bike.rank} ${bike.brand} ${bike.name}`}
        >
          <Audio
            src={staticFile(bike.audio)}
            playbackRate={NARRATION_RATE}
          />
          <BikeProfile
            bike={bike}
            durationInFrames={profiles[index]}
            variant={index}
            isFinale={bike.rank === 1}
          />
        </Sequence>
      ))}

      <Sequence from={outroOffset} durationInFrames={outro} name="12 · Outro">
        <Audio src={staticFile(OUTRO_AUDIO)} playbackRate={NARRATION_RATE} />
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
          <Audio src={staticFile(WHOOSH)} volume={0.28} />
        </Sequence>
      ))}

      {offsets.slice(1, 11).map((offset) => (
        <Sequence
          key={`tick-${offset}`}
          from={offset + 5}
          durationInFrames={16}
          name={`SFX · tick ${offset}`}
        >
          <Audio src={staticFile(TICK)} volume={0.14} />
        </Sequence>
      ))}

      <Sequence durationInFrames={30} name="SFX · opening impact">
        <Audio src={staticFile(IMPACT)} volume={0.4} />
      </Sequence>
      <Sequence
        from={finaleOffset}
        durationInFrames={60}
        name="SFX · finale impact"
      >
        <Audio src={staticFile(IMPACT)} volume={0.48} />
      </Sequence>
      <Sequence
        from={finaleOffset + 18}
        durationInFrames={130}
        name="SFX · finale shimmer"
      >
        <Audio src={staticFile(SHIMMER)} volume={0.22} />
      </Sequence>

      <Hud sceneFrames={frames} />
      <GlobalFade total={total} />
    </AbsoluteFill>
  );
};
