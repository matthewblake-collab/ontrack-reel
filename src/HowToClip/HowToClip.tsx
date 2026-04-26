import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  getStaticFiles,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ─── Palette (match FounderReel) ────────────────────────────────────────────
const BG = "#0D141A";
const WHITE = "#FFFFFF";
const GREEN = "#1A8C6B";
const WHITE_DIM = "rgba(255,255,255,0.55)";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.45, 0, 0.55, 1);

// ─── Timing constants ───────────────────────────────────────────────────────
export const INTRO_FRAMES = 90; // 3s @ 30fps
export const OUTRO_FRAMES = 60; // 2s @ 30fps

// ─── Types ──────────────────────────────────────────────────────────────────
export type HowToClipProps = {
  feature: string;
  steps: string[];
  videoFile: string;
  audioFile?: string;
};

export const HowToClipDefaultProps: HowToClipProps = {
  feature: "Daily Habits",
  steps: [
    "Add your habits",
    "Check off each day",
    "Watch your streak build",
  ],
  videoFile: "placeholder.mp4",
};

// ─── Helpers ────────────────────────────────────────────────────────────────
function fadeUp(
  localFrame: number,
  fps: number,
  delaySeconds = 0,
  durationSeconds = 0.7,
) {
  const start = delaySeconds * fps;
  const end = start + durationSeconds * fps;
  const opacity = interpolate(localFrame, [start, end], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(localFrame, [start, end], [28, 0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { opacity, transform: `translateY(${y}px)` };
}

function fadeOut(
  localFrame: number,
  totalFrames: number,
  fps: number,
  durationSeconds = 0.5,
) {
  const start = totalFrames - durationSeconds * fps;
  return interpolate(localFrame, [start, totalFrames], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

// ─── Grain overlay (reused from FounderReel) ────────────────────────────────
const Grain: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundImage:
        "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
      backgroundSize: "200px 200px",
      opacity: 0.035,
      pointerEvents: "none",
    }}
  />
);

const AccentBar: React.FC<{ frame: number; fps: number; delay?: number }> = ({
  frame,
  fps,
  delay = 0,
}) => {
  const width = interpolate(
    frame,
    [delay * fps, (delay + 0.5) * fps],
    [0, 80],
    {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  return (
    <div
      style={{
        width,
        height: 3,
        background: GREEN,
        borderRadius: 2,
        marginBottom: 24,
      }}
    />
  );
};

// ─── Intro (0–3s) ───────────────────────────────────────────────────────────
const Intro: React.FC<{ feature: string }> = ({ feature }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const out = fadeOut(frame, durationInFrames, fps);
  const title = fadeUp(frame, fps, 0.15);
  const wordmark = fadeUp(frame, fps, 0.6);

  return (
    <AbsoluteFill
      style={{
        background: BG,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 96px",
        opacity: out,
      }}
    >
      <Grain />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <AccentBar frame={frame} fps={fps} delay={0.05} />
        <div
          style={{
            ...title,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 700,
            fontSize: 112,
            lineHeight: 1.05,
            color: WHITE,
            letterSpacing: "-0.03em",
          }}
        >
          {feature}
        </div>
        <div
          style={{
            ...wordmark,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 700,
            fontSize: 36,
            letterSpacing: "-0.02em",
            color: WHITE_DIM,
            marginTop: 48,
          }}
        >
          On<span style={{ color: GREEN }}>Track</span>
          <span
            style={{
              fontWeight: 300,
              fontSize: 22,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              marginLeft: 14,
              color: WHITE_DIM,
            }}
          >
            Focus
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Main (video + step captions) ───────────────────────────────────────────
const VideoPlaceholder: React.FC = () => (
  <AbsoluteFill
    style={{
      background: BG,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <div
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontWeight: 500,
        fontSize: 56,
        color: GREEN,
        letterSpacing: "-0.01em",
      }}
    >
      Drop screen recording here
    </div>
  </AbsoluteFill>
);

const StepCaption: React.FC<{
  text: string;
  index: number;
  startFrame: number;
  localFrame: number;
  fps: number;
  totalSteps: number;
}> = ({ text, index, startFrame, localFrame, fps, totalSteps }) => {
  // Fade in over 0.5s once this step's startFrame is reached.
  const opacity = interpolate(
    localFrame,
    [startFrame, startFrame + 0.5 * fps],
    [0, 1],
    {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  const y = interpolate(
    localFrame,
    [startFrame, startFrame + 0.5 * fps],
    [20, 0],
    {
      easing: EASE_OUT,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Stack upward: oldest caption on top, newest at the bottom.
  const bottomOffset = 40 + (totalSteps - 1 - index) * 108;

  return (
    <div
      style={{
        position: "absolute",
        bottom: bottomOffset,
        left: 40,
        maxWidth: 900,
        padding: "20px 32px",
        background: "rgba(13, 20, 26, 0.85)",
        borderLeft: `4px solid ${GREEN}`,
        borderRadius: 12,
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontWeight: 500,
        fontSize: 38,
        color: WHITE,
        letterSpacing: "-0.01em",
        opacity,
        transform: `translateY(${y}px)`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  );
};

const Main: React.FC<{
  videoFile: string;
  steps: string[];
  videoExists: boolean;
}> = ({ videoFile, steps, videoExists }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Space step captions evenly across main section.
  const interval = durationInFrames / (steps.length + 1);

  return (
    <AbsoluteFill style={{ background: BG }}>
      {videoExists ? (
        <OffthreadVideo
          src={staticFile(videoFile)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : (
        <VideoPlaceholder />
      )}
      {steps.map((text, i) => {
        const startFrame = Math.round(interval * (i + 1));
        return (
          <StepCaption
            key={i}
            text={text}
            index={i}
            startFrame={startFrame}
            localFrame={frame}
            fps={fps}
            totalSteps={steps.length}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ─── Outro (last 2s) ────────────────────────────────────────────────────────
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const head = fadeUp(frame, fps, 0.1, 0.6);
  const handle = fadeUp(frame, fps, 0.45, 0.6);

  return (
    <AbsoluteFill
      style={{
        background: BG,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 96px",
      }}
    >
      <Grain />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            ...head,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 700,
            fontSize: 72,
            lineHeight: 1.1,
            color: WHITE,
            letterSpacing: "-0.025em",
          }}
        >
          Now on the{" "}
          <span style={{ color: GREEN }}>App Store</span>
        </div>
        <div
          style={{
            ...handle,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 500,
            fontSize: 38,
            color: WHITE_DIM,
            marginTop: 36,
            letterSpacing: "0.02em",
          }}
        >
          @ontrack_focus
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Root composition ───────────────────────────────────────────────────────
export const HowToClip: React.FC<HowToClipProps> = ({
  feature,
  steps,
  videoFile,
  audioFile,
}) => {
  const { durationInFrames } = useVideoConfig();

  const mainStart = INTRO_FRAMES;
  const mainEnd = Math.max(mainStart + 1, durationInFrames - OUTRO_FRAMES);
  const mainLength = mainEnd - mainStart;

  // Detect whether the requested video is in public/. getStaticFiles is safe
  // at render time and runs in-browser during bundle, so no fs access.
  const staticFiles = getStaticFiles();
  const videoExists = staticFiles.some(
    (f) => f.name === videoFile || f.name === `/${videoFile}`,
  );

  return (
    <AbsoluteFill style={{ background: BG }}>
      <Sequence from={0} durationInFrames={INTRO_FRAMES} premountFor={30}>
        <Intro feature={feature} />
      </Sequence>

      <Sequence from={mainStart} durationInFrames={mainLength} premountFor={15}>
        <Main
          videoFile={videoFile}
          steps={steps}
          videoExists={videoExists}
        />
      </Sequence>

      <Sequence from={mainEnd} durationInFrames={OUTRO_FRAMES} premountFor={15}>
        <Outro />
      </Sequence>

      {audioFile && <Audio src={staticFile(audioFile)} startFrom={0} />}
    </AbsoluteFill>
  );
};
