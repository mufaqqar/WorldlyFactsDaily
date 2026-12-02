import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  Interactive,
} from "remotion";
import { getAudioDuration } from "@remotion/media-utils";
import { FootballBackground } from "./FootballBackground";
import { FootballHud } from "./FootballHud";
import { IntroScene } from "./IntroScene";
import { OutroScene } from "./OutroScene";
import { PlayerProfile } from "./PlayerProfile";
import { PLAYERS } from "./data";

export type FootballPlayersProps = {
  sceneFrames: number[];
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

const INTRO_AUDIO = "voiceover/football-players/01-intro.mp3";
const OUTRO_AUDIO = "voiceover/football-players/12-outro.mp3";
const MUSIC = "audio/music-billionaires.wav";
const WHOOSH = "audio/sfx-whoosh.wav";
const IMPACT = "audio/sfx-impact.wav";
const SHIMMER = "audio/sfx-shimmer.wav";
const TICK = "audio/sfx-tick.wav";

const AUDIO_FILES = [INTRO_AUDIO, ...PLAYERS.map((p) => p.audio), OUTRO_AUDIO];

// Fallback durations (30 fps) with breathing room; real values come from metadata.
export const FALLBACK_FRAMES = [
  150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 120,
];

export const calculateMetadata: CalculateMetadataFunction<
  FootballPlayersProps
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
        backgroundColor: "#020503",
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
        const fadeIn = interpolate(f, [0, 30], [0, 0.3], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const fadeOut = interpolate(f, [total - 70, total - 6], [0.3, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return Math.min(fadeIn, fadeOut);
      }}
    />
  );
};

export const TopFootballPlayers: React.FC<FootballPlayersProps> = ({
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

  const outroOffset = offsets[11];
  const finaleOffset = offsets[10];

  return (
    <>
      <AbsoluteFill style={{ backgroundColor: "#06110B" }}>
        <FootballBackground />
      
        <Sequence durationInFrames={intro} name="01 · Intro">
          <Audio src={staticFile(INTRO_AUDIO)} />
          <IntroScene durationInFrames={intro} />
        </Sequence>
      
        {PLAYERS.map((player, index) => (
          <Sequence
            key={player.rank}
            from={offsets[index + 1]}
            durationInFrames={profiles[index]}
            name={`${String(index + 2).padStart(2, "0")} · #${player.rank} ${player.name}`}
          >
            <Audio src={staticFile(player.audio)} />
            <PlayerProfile
              player={player}
              durationInFrames={profiles[index]}
              variant={index}
              isFinale={player.rank === 1}
            />
          </Sequence>
        ))}
      
        <Sequence from={outroOffset} durationInFrames={outro} name="12 · Outro">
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
      
        <FootballHud sceneFrames={frames} />
        <GlobalFade total={total} />
      </AbsoluteFill>
      <Interactive.Div
        name="Text"
        style={{
          position: "absolute",
          translate: "465.7px 913.5px",
          fontFamily: "sans-serif",
          fontSize: 81,
          color: "white"
        }}
      >Text</Interactive.Div>
    </>
  );
};
