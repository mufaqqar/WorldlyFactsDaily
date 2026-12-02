import { ComparisonScene } from "./scenes/ComparisonScene";
import { FactScene } from "./scenes/FactScene";
import { IntroScene } from "./scenes/IntroScene";
import { MapScene } from "./scenes/MapScene";
import { OutroScene } from "./scenes/OutroScene";
import { QuoteScene } from "./scenes/QuoteScene";
import { RankingScene } from "./scenes/RankingScene";
import { StatsScene } from "./scenes/StatsScene";
import { TimelineScene } from "./scenes/TimelineScene";
import type { VideoScene, VideoSpec } from "./spec";

export const SceneRouter: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
  index: number;
  total: number;
}> = ({ scene, spec, durationInFrames, index, total }) => {
  switch (scene.type) {
    case "intro":
      return (
        <IntroScene scene={scene} spec={spec} durationInFrames={durationInFrames} index={index} total={total} />
      );
    case "map":
      return <MapScene scene={scene} spec={spec} durationInFrames={durationInFrames} />;
    case "timeline":
      return <TimelineScene scene={scene} spec={spec} durationInFrames={durationInFrames} />;
    case "stats":
      return <StatsScene scene={scene} spec={spec} durationInFrames={durationInFrames} />;
    case "comparison":
      return <ComparisonScene scene={scene} spec={spec} durationInFrames={durationInFrames} />;
    case "ranking":
      return <RankingScene scene={scene} spec={spec} durationInFrames={durationInFrames} />;
    case "quote":
      return <QuoteScene scene={scene} spec={spec} durationInFrames={durationInFrames} />;
    case "outro":
      return <OutroScene scene={scene} spec={spec} durationInFrames={durationInFrames} />;
    case "fact":
    default:
      return (
        <FactScene scene={scene} spec={spec} durationInFrames={durationInFrames} index={index} total={total} />
      );
  }
};
