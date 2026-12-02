import { AbsoluteFill } from "remotion";
import { SceneCaptions } from "../../components/cinematic/Captions";
import { useSceneMotion } from "../../components/cinematic/motion";
import type { VideoScene, VideoSpec } from "./spec";

/** Shared scene wrapper: entrance/exit motion plus word-synced captions. */
export const SceneFrame: React.FC<{
  scene: VideoScene;
  spec: VideoSpec;
  durationInFrames: number;
  children: React.ReactNode;
  captionBottom?: number;
  compactCaptions?: boolean;
}> = ({ scene, spec, durationInFrames, children, captionBottom, compactCaptions }) => {
  const motion = useSceneMotion(durationInFrames);

  return (
    <AbsoluteFill
      style={{
        opacity: motion.opacity,
        transform: `translateY(${motion.translateY}px) scale(${motion.scale})`,
      }}
    >
      {children}
      <SceneCaptions
        words={scene.captions}
        accent={spec.accent}
        language={spec.language}
        bottom={captionBottom}
        compact={compactCaptions}
      />
    </AbsoluteFill>
  );
};
