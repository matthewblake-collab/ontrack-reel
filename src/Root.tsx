import "./index.css";
import { Composition, staticFile } from "remotion";
import {
  getAudioDurationInSeconds,
  getVideoMetadata,
} from "@remotion/media-utils";
import { FounderReel } from "./FounderReel";
import { TwoAudiences } from "./TwoAudiences";
import { AppStoreTeaser } from "./AppStoreTeaser";
import {
  FeatureDemo,
  FeatureDemoDefaultProps,
  FeatureDemoProps,
} from "./FeatureDemo";
import {
  HowToClip,
  HowToClipDefaultProps,
  HowToClipProps,
  INTRO_FRAMES,
  OUTRO_FRAMES,
} from "./HowToClip/HowToClip";

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FounderReel"
        component={FounderReel}
        durationInFrames={900}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="TwoAudiences"
        component={TwoAudiences}
        durationInFrames={900}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="AppStoreTeaser"
        component={AppStoreTeaser}
        durationInFrames={900}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="FeatureDemo"
        component={FeatureDemo}
        defaultProps={FeatureDemoDefaultProps}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        // Duration derived from voiceover length (plus 0.6s tail). Falls back to 30s if no audio.
        durationInFrames={900}
        calculateMetadata={async ({ props }) => {
          const p = props as FeatureDemoProps;
          if (!p.voiceoverPath) {
            return { props: p, durationInFrames: 900 };
          }
          try {
            const seconds = await getAudioDurationInSeconds(staticFile(p.voiceoverPath));
            const frames = Math.ceil((seconds + 0.6) * FPS);
            return { props: p, durationInFrames: Math.max(FPS, frames) };
          } catch {
            return { props: p, durationInFrames: 900 };
          }
        }}
      />
      <Composition
        id="HowToClip"
        component={HowToClip}
        defaultProps={HowToClipDefaultProps}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        // Duration = intro (90f) + video length + outro (60f). Falls back to 300 if video missing.
        durationInFrames={300}
        calculateMetadata={async ({ props }) => {
          const p = props as HowToClipProps;
          const fallback = 300;
          if (!p.videoFile) {
            return { props: p, durationInFrames: fallback };
          }
          try {
            const { durationInSeconds } = await getVideoMetadata(
              staticFile(p.videoFile),
            );
            const videoFrames = Math.ceil(durationInSeconds * FPS);
            return {
              props: p,
              durationInFrames: INTRO_FRAMES + videoFrames + OUTRO_FRAMES,
            };
          } catch {
            return { props: p, durationInFrames: fallback };
          }
        }}
      />
    </>
  );
};
