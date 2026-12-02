import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Sequence,
  interpolate,
  staticFile,
} from "remotion";
import { getAudioDuration } from "@remotion/media-utils";
import { CinematicBackground } from "../../components/cinematic/Background";
import { GlobalFade } from "../../components/cinematic/Transition";
import { palette } from "../../components/cinematic/theme";
import { Hud } from "./Hud";
import { SceneRouter } from "./SceneRouter";
import {
  FALLBACK_FRAMES,
  FALLBACK_SPEC,
  FPS,
  HEIGHT,
  WIDTH,
  framesForScene,
  normalizeSpec,
  sceneFramesFromSeconds,
  type VideoSpec,
} from "./spec";

export type WorldlyFactsProps = Partial<VideoSpec>;

export const VIDEO_FPS = FPS;
export const VIDEO_WIDTH = WIDTH;
export const VIDEO_HEIGHT = HEIGHT;
export const VIDEO_FALLBACK_FRAMES = FALLBACK_FRAMES;
export const VIDEO_FALLBACK_SPEC = FALLBACK_SPEC;

/**
 * Size the composition from the real narration files. Missing audio (early
 * preview) falls back to the scene duration hint, so Studio never breaks.
 */
export const calculateMetadata: CalculateMetadataFunction<WorldlyFactsProps> = async ({
  props,
}) => {
  const spec = normalizeSpec(props);
  const sceneFrames = await Promise.all(
    spec.scenes.map(async (scene) => {
      if (!scene.audio) return framesForScene(scene, spec.fps);
      try {
        const seconds = await getAudioDuration(staticFile(scene.audio));
        return sceneFramesFromSeconds(seconds, spec.fps);
      } catch {
        return framesForScene(scene, spec.fps);
      }
    }),
  );

  return {
    durationInFrames: sceneFrames.reduce((sum, frames) => sum + frames, 0),
    fps: spec.fps,
    width: spec.width,
    height: spec.height,
    props: { ...spec, sceneFrames },
  };
};

const MusicBed: React.FC<{
  music: string;
  base: number;
  ranges: Array<[number, number]>;
  total: number;
}> = ({ music, base, ranges, total }) => {
  return (
    <Audio
      src={staticFile(music)}
      loop
      volume={(frame) => {
        const fadeIn = interpolate(frame, [0, 24], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const fadeOut = interpolate(frame, [total - 60, total - 6], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const ducked = ranges.some(([start, end]) => frame >= start - 6 && frame <= end + 6);
        return base * fadeIn * fadeOut * (ducked ? 0.42 : 1);
      }}
    />
  );
};

export const WorldlyFactsVideo: React.FC<WorldlyFactsProps> = (props) => {
  const spec = normalizeSpec(props);
  const frames =
    Array.isArray(props.sceneFrames) &&
    props.sceneFrames.length === spec.scenes.length &&
    props.sceneFrames.every((value) => Number.isFinite(value) && value > 0)
      ? props.sceneFrames
      : spec.scenes.map((scene) => framesForScene(scene, spec.fps));

  const total = frames.reduce((sum, value) => sum + value, 0);
  const offsets = frames.reduce<number[]>((acc, value, index) => {
    acc.push(index === 0 ? 0 : acc[index - 1] + frames[index - 1]);
    return acc;
  }, []);
  const ranges: Array<[number, number]> = offsets.map((start, index) => [
    start,
    start + frames[index],
  ]);
  const finalOffset = offsets[offsets.length - 1] ?? 0;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.void }}>
      <CinematicBackground accent={spec.accent} seed={3} />

      {spec.scenes.map((scene, index) => (
        <Sequence
          key={`${scene.id}-${index}`}
          from={offsets[index]}
          durationInFrames={frames[index]}
          name={`${String(index + 1).padStart(2, "0")} · ${scene.id}`}
        >
          {scene.audio ? <Audio src={staticFile(scene.audio)} /> : null}
          <SceneRouter
            scene={scene}
            spec={spec}
            durationInFrames={frames[index]}
            index={index}
            total={spec.scenes.length}
          />
        </Sequence>
      ))}

      {spec.music ? (
        <MusicBed music={spec.music} base={spec.musicVolume ?? 0.16} ranges={ranges} total={total} />
      ) : null}

      {spec.sfx?.whoosh
        ? offsets.slice(1).map((offset) => (
            <Sequence
              key={`whoosh-${offset}`}
              from={offset}
              durationInFrames={20}
              name={`SFX · whoosh ${offset}`}
            >
              <Audio src={staticFile(spec.sfx?.whoosh ?? "")} volume={0.2} />
            </Sequence>
          ))
        : null}

      {spec.sfx?.impact ? (
        <>
          <Sequence durationInFrames={26} name="SFX · opening impact">
            <Audio src={staticFile(spec.sfx.impact)} volume={0.3} />
          </Sequence>
          <Sequence from={finalOffset} durationInFrames={26} name="SFX · finale impact">
            <Audio src={staticFile(spec.sfx.impact)} volume={0.34} />
          </Sequence>
        </>
      ) : null}

      <Hud spec={spec} sceneFrames={frames} />
      <GlobalFade total={total} />
    </AbsoluteFill>
  );
};
