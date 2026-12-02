import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export const SOFT_SPRING = { damping: 200 } as const;
export const SNAP_SPRING = { damping: 18, stiffness: 120 } as const;

export const useEnter = (
  delay = 0,
  durationInFrames = 24,
  config: { damping?: number; stiffness?: number } = SOFT_SPRING,
): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame, fps, delay, durationInFrames, config });
};

export type SceneMotion = {
  enter: number;
  exit: number;
  opacity: number;
  translateY: number;
  scale: number;
  drift: number;
};

/** Consistent scene entrance and exit used by every scene type. */
export const useSceneMotion = (durationInFrames: number): SceneMotion => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    durationInFrames: 22,
    config: SOFT_SPRING,
  });
  const exit = spring({
    frame,
    fps,
    delay: Math.max(0, durationInFrames - 12),
    durationInFrames: 12,
    config: SOFT_SPRING,
  });
  return {
    enter,
    exit,
    opacity: Math.min(1, enter) * (1 - exit),
    translateY: (1 - enter) * 26 - exit * 20,
    scale: 1 + enter * 0.008 + exit * 0.01,
    drift: frame / Math.max(1, durationInFrames),
  };
};

/** Staggered reveal for a list of rows. */
export const stagger = (index: number, base = 6, step = 5): number => base + index * step;
