import type { CaptionWord } from "../../components/cinematic/Captions";
import type { MapMarker } from "../../components/cinematic/WorldMap";
import type { Stat } from "../../components/cinematic/Stats";
import type { TimelineEvent } from "../../components/cinematic/Timeline";
import type { BarItem } from "../../components/cinematic/BarChart";

export type SceneType =
  | "intro"
  | "fact"
  | "map"
  | "timeline"
  | "stats"
  | "quote"
  | "comparison"
  | "ranking"
  | "outro";

export type ComparisonSide = {
  label: string;
  value?: string;
  detail?: string;
  image?: string;
  accent?: string;
  stats?: Stat[];
  ratio?: number;
};

export type Comparison = {
  left: ComparisonSide;
  right: ComparisonSide;
  verdict?: string;
};

export type QuoteBlock = {
  text: string;
  author?: string;
  role?: string;
};

export type RankingBlock = {
  title?: string;
  unit?: string;
  items: BarItem[];
};

export type VideoScene = {
  id: string;
  type: SceneType;
  narration: string;
  heading?: string;
  kicker?: string;
  subtitle?: string;
  body?: string;
  image?: string;
  images?: string[];
  accent?: string;
  durationHint?: number;
  durationMs?: number;
  audio?: string;
  audioDurationMs?: number;
  captions?: CaptionWord[];
  stats?: Stat[];
  map?: {
    markers: MapMarker[];
    caption?: string;
  };
  timeline?: TimelineEvent[];
  comparison?: Comparison;
  ranking?: RankingBlock;
  quote?: QuoteBlock;
  sourceLabel?: string;
};

export type VideoSource = {
  label: string;
  url?: string;
  date?: string;
};

export type VideoSpec = {
  slug: string;
  title: string;
  subtitle?: string;
  hook?: string;
  language: string;
  format: "vertical" | "landscape" | "square";
  fps?: number;
  width?: number;
  height?: number;
  series?: string;
  brand?: string;
  accent?: string;
  asOf?: string;
  cover?: string;
  music?: string;
  musicVolume?: number;
  sfx?: {
    whoosh?: string;
    impact?: string;
    tick?: string;
    shimmer?: string;
  };
  sources?: VideoSource[];
  scenes: VideoScene[];
  sceneFrames?: number[];
};

export const FORMAT_SIZES: Record<VideoSpec["format"], [number, number]> = {
  vertical: [1080, 1920],
  landscape: [1920, 1080],
  square: [1080, 1080],
};

export const FPS = 30;
export const WIDTH = FORMAT_SIZES.vertical[0];
export const HEIGHT = FORMAT_SIZES.vertical[1];
export const SCENE_PADDING_SECONDS = 0.25;
export const MIN_SCENE_FRAMES = 45;

export const sceneFramesFromSeconds = (seconds: number, fps = FPS): number =>
  Math.max(MIN_SCENE_FRAMES, Math.ceil((Math.max(0, seconds) + SCENE_PADDING_SECONDS) * fps));

export const framesForScene = (scene: VideoScene, fps = FPS): number => {
  if (scene.durationMs && scene.durationMs > 0) {
    return sceneFramesFromSeconds(scene.durationMs / 1000, fps);
  }
  return sceneFramesFromSeconds(scene.durationHint ?? 6, fps);
};

const inferFormat = (spec: Partial<VideoSpec>): VideoSpec["format"] => {
  if (spec.format && spec.format in FORMAT_SIZES) return spec.format;
  const width = spec.width ?? 0;
  const height = spec.height ?? 0;
  if (width && height) {
    if (height > width * 1.1) return "vertical";
    if (width > height * 1.1) return "landscape";
    return "square";
  }
  return "vertical";
};

/**
 * Input props come from production/<slug>/spec.json. Normalisation keeps the
 * template safe to preview even when an agent has only filled part of the spec.
 */
export const normalizeSpec = (input: Partial<VideoSpec> | null | undefined): VideoSpec => {
  const source = input ?? {};
  const format = inferFormat(source);
  const [defaultWidth, defaultHeight] = FORMAT_SIZES[format];
  const scenes = Array.isArray(source.scenes) ? source.scenes.filter(Boolean) : [];
  const cleanScenes: VideoScene[] = scenes.map((scene, index) => ({
    ...scene,
    id: scene.id || `scene-${index + 1}`,
    type: scene.type ?? (index === 0 ? "intro" : "fact"),
    narration: scene.narration ?? "",
    durationHint: scene.durationHint ?? 6,
  }));

  return {
    slug: source.slug || "untitled",
    title: source.title || "Untitled documentary",
    subtitle: source.subtitle || "",
    hook: source.hook || "",
    language: source.language || "en",
    format,
    fps: source.fps && source.fps >= 12 && source.fps <= 60 ? source.fps : FPS,
    width: source.width ?? defaultWidth,
    height: source.height ?? defaultHeight,
    series: source.series || "WorldlyFactsDaily",
    brand: source.brand || "WORLDLY FACTS",
    accent: source.accent || "#E8B44A",
    asOf: source.asOf || "",
    cover: source.cover,
    music: source.music,
    musicVolume: typeof source.musicVolume === "number" ? source.musicVolume : 0.16,
    sfx: source.sfx,
    sources: Array.isArray(source.sources) ? source.sources.filter(Boolean) : [],
    scenes: cleanScenes,
    sceneFrames: source.sceneFrames,
  };
};

const demoStat = (label: string, value: string, detail: string): Stat => ({
  label,
  value,
  detail,
});

/**
 * Default props for Remotion Studio. This is a deliberately small demo, not a
 * queued topic: it exercises every scene type without any narration files.
 */
export const FALLBACK_SPEC: VideoSpec = {
  slug: "demo-worldly-facts",
  title: "The Sahara Is Not What You Think",
  subtitle: "Five facts that redraw the map of the world's largest hot desert",
  hook: "It is almost as large as the United States, yet its border is still moving.",
  language: "en",
  format: "vertical",
  fps: FPS,
  width: 1080,
  height: 1920,
  series: "WorldlyFactsDaily · Demo",
  brand: "WORLDLY FACTS",
  accent: "#E8B44A",
  asOf: "2026-01-01",
  music: "audio/music-billionaires.wav",
  musicVolume: 0.14,
  sfx: {
    whoosh: "audio/sfx-whoosh.wav",
    impact: "audio/sfx-impact.wav",
  },
  sources: [
    { label: "Natural Earth · admin boundaries", url: "https://www.naturalearthdata.com/" },
    { label: "Encyclopaedia Britannica · Sahara", url: "https://www.britannica.com/place/Sahara" },
  ],
  scenes: [
    {
      id: "01-intro",
      type: "intro",
      narration:
        "The Sahara is not a single, fixed place. It is a living system, and its edge has moved for thousands of years.",
      heading: "The Sahara Is Not What You Think",
      subtitle: "Five facts that redraw the map of the world's largest hot desert",
      kicker: "WorldlyFactsDaily · Demo",
      durationHint: 7,
    },
    {
      id: "02-map",
      type: "map",
      narration:
        "At roughly nine point two million square kilometres, it is close to the size of the United States.",
      heading: "A desert larger than most countries",
      body: "The Sahara spans eleven countries and almost a third of Africa.",
      durationHint: 8,
      map: {
        markers: [
          { label: "Algeria", lat: 28.0, lon: 2.6, value: "2.38M km²", iso: "DZA" },
          { label: "Libya", lat: 26.3, lon: 17.2, value: "1.76M km²", iso: "LBY" },
          { label: "Egypt", lat: 26.8, lon: 30.8, value: "1.00M km²", iso: "EGY" },
          { label: "Mali", lat: 17.6, lon: -4.0, value: "0.74M km²", iso: "MLI" },
        ],
      },
    },
    {
      id: "03-timeline",
      type: "timeline",
      narration:
        "Six thousand years ago the region was green. Then the orbit shifted, the monsoon weakened, and the sands returned.",
      heading: "Green Sahara, then sand",
      body: "The transition was not instant, but it reshaped human history.",
      durationHint: 9,
      timeline: [
        { year: "11,000 BP", title: "A wetter Sahara", detail: "Lakes and grasslands spread across the region." },
        { year: "7,000 BP", title: "The green peak", detail: "Cattle herders and hippos lived where dunes stand now." },
        { year: "5,000 BP", title: "Monsoon retreat", detail: "Orbital change weakens the summer rains." },
        { year: "Today", title: "A moving edge", detail: "The desert boundary continues to shift with climate." },
      ],
    },
    {
      id: "04-stats",
      type: "stats",
      narration:
        "The numbers are hard to hold in your head: a desert the size of a superpower, with fewer people than a single megacity.",
      heading: "The Sahara by the numbers",
      durationHint: 7,
      stats: [
        demoStat("Area", "9.2M km²", "About 31% of Africa"),
        demoStat("Countries", "11", "Algeria to Sudan"),
        demoStat("Population", "~10M", "Sparser than Paris"),
        demoStat("Record heat", "58°C", "Disputed 1922 reading"),
      ],
    },
    {
      id: "05-ranking",
      type: "ranking",
      narration:
        "Compare it with the world's other great deserts: the Sahara is not just the largest hot desert, it is in a class of its own.",
      heading: "How the great deserts compare",
      durationHint: 8,
      ranking: {
        title: "Area · million km²",
        unit: "M km²",
        items: [
          { rank: 1, label: "Sahara", value: "9.2" },
          { rank: 2, label: "Arabian", value: "2.3" },
          { rank: 3, label: "Gobi", value: "1.3" },
          { rank: 4, label: "Kalahari", value: "0.9" },
          { rank: 5, label: "Great Victoria", value: "0.42" },
        ],
      },
    },
    {
      id: "06-outro",
      type: "outro",
      narration:
        "The Sahara is not a backdrop. It is a record of a changing planet, and it is still being written.",
      heading: "The map is still moving",
      body: "Follow WorldlyFactsDaily for one clear story, every day.",
      durationHint: 6,
    },
  ],
};

export const FALLBACK_SCENE_FRAMES = FALLBACK_SPEC.scenes.map((scene) =>
  framesForScene(scene, FPS),
);

export const FALLBACK_FRAMES = FALLBACK_SCENE_FRAMES.reduce((sum, frames) => sum + frames, 0);
