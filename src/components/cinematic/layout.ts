import { useVideoConfig } from "remotion";

export type CinematicLayout = {
  width: number;
  height: number;
  fps: number;
  isVertical: boolean;
  isLandscape: boolean;
  short: number;
  scale: number;
  safeTop: number;
  safeBottom: number;
  safeX: number;
  contentWidth: number;
  captionWidth: number;
  titleSize: number;
  bodySize: number;
  hudSize: number;
};

export const useCinematicLayout = (): CinematicLayout => {
  const { width, height, fps } = useVideoConfig();
  const isVertical = height > width * 1.1;
  const isLandscape = width > height * 1.1;
  const short = Math.min(width, height);
  const scale = short / 1080;
  const safeX = isVertical ? Math.round(width * 0.068) : Math.round(width * 0.055);
  const safeTop = isVertical ? 138 : 88;
  const safeBottom = isVertical ? 132 : 72;

  return {
    width,
    height,
    fps,
    isVertical,
    isLandscape,
    short,
    scale,
    safeTop,
    safeBottom,
    safeX,
    contentWidth: width - safeX * 2,
    captionWidth: isVertical ? Math.round(width * 0.86) : Math.round(width * 0.72),
    titleSize: isVertical ? 86 : 92,
    bodySize: isVertical ? 26 : 28,
    hudSize: isVertical ? 15 : 13,
  };
};
