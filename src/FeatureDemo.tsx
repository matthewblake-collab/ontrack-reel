import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ─── Palette ────────────────────────────────────────────────────────────────
const BG = "#0D141A";
const WHITE = "#FFFFFF";
const GREEN = "#1A8C6B";
const GREEN_BRIGHT = "#22B586";
const WHITE_DIM = "rgba(255,255,255,0.55)";

const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.45, 0, 0.55, 1);

// ─── Props ──────────────────────────────────────────────────────────────────
export type FeatureDemoProps = {
  voiceoverPath: string; // filename under public/
  screenClipPath?: string | null; // filename under public/ (if screenClipIsStatic), else full URL
  screenClipIsStatic?: boolean;
  hookText: string;
  points: [string, string, string];
  ctaText: string;
  voiceId?: string;
};

export const FeatureDemoDefaultProps: FeatureDemoProps = {
  voiceoverPath: "",
  screenClipPath: null,
  screenClipIsStatic: false,
  hookText: "Your habit tracker is lying to you.",
  points: [
    "Most apps log the tap, not the outcome.",
    "OnTrack ties every habit to a real result.",
    "See the streak that actually matters.",
  ],
  ctaText: "Available now on iOS — link in bio",
  voiceId: undefined,
};

// ─── Fade helpers ───────────────────────────────────────────────────────────
function useFadeUp(localFrame: number, fps: number, delaySec = 0, durSec = 0.6) {
  const start = delaySec * fps;
  const end = start + durSec * fps;
  const opacity = interpolate(localFrame, [start, end], [0, 1], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(localFrame, [start, end], [32, 0], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { opacity, transform: `translateY(${y}px)` };
}

function useFadeOut(localFrame: number, totalFrames: number, fps: number, durSec = 0.5) {
  const start = totalFrames - durSec * fps;
  return interpolate(localFrame, [start, totalFrames], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

// ─── Grain ──────────────────────────────────────────────────────────────────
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

// ─── Branded placeholder (shown when no screen clip is supplied) ───────────
const BrandedPlaceholder: React.FC<{ frame: number; fps: number; totalFrames: number }> = ({
  frame,
  fps,
  totalFrames,
}) => {
  // Two pulsing glows on a 3-second cycle to keep the background alive.
  const glowA = interpolate(
    (frame / fps) % 3,
    [0, 1.5, 3],
    [0.12, 0.22, 0.12],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const glowB = interpolate(
    (frame / fps + 1.5) % 3,
    [0, 1.5, 3],
    [0.08, 0.18, 0.08],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const wordmark = useFadeUp(frame, fps, 0.3, 0.7);
  const bar = interpolate(frame, [0.3 * fps, 1.1 * fps], [0, 140], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          top: 320,
          left: 140,
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: GREEN,
          opacity: glowA,
          filter: "blur(220px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 980,
          left: 180,
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: GREEN_BRIGHT,
          opacity: glowB,
          filter: "blur(180px)",
          pointerEvents: "none",
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 160 }}>
        <div
          style={{
            ...wordmark,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              width: bar,
              height: 4,
              background: GREEN_BRIGHT,
              borderRadius: 2,
            }}
          />
          <div
            style={{
              fontFamily: "system-ui, -apple-system, sans-serif",
              fontWeight: 800,
              fontSize: 72,
              letterSpacing: "-0.03em",
              color: WHITE,
              lineHeight: 1,
            }}
          >
            OnTrack<span style={{ color: GREEN_BRIGHT }}>.</span>
          </div>
          <div
            style={{
              fontFamily: "system-ui, -apple-system, sans-serif",
              fontWeight: 500,
              fontSize: 28,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: WHITE_DIM,
            }}
          >
            Habit · Supplement · Session
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ─── Screen layer ───────────────────────────────────────────────────────────
// Accepts either a video clip (.mp4 / .mov / .webm) or a still image
// (.png / .jpg / .jpeg / .webp). Auto-detected from the file extension.
// For stills we add a slow Ken-Burns-style zoom so the frame stays alive.
const IMG_EXT = /\.(png|jpe?g|webp|gif)$/i;

const ScreenLayer: React.FC<{
  path?: string | null;
  isStatic?: boolean;
  frame: number;
  fps: number;
  totalFrames: number;
}> = ({ path, isStatic, frame, fps, totalFrames }) => {
  if (!path) {
    return <BrandedPlaceholder frame={frame} fps={fps} totalFrames={totalFrames} />;
  }
  const src = isStatic ? staticFile(path) : path;
  const isImage = IMG_EXT.test(path);

  // Slow zoom from 1.00 → 1.06 across the whole clip for stills only.
  const zoom = isImage
    ? interpolate(frame, [0, totalFrames], [1.0, 1.06], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  return (
    <AbsoluteFill style={{ background: BG }}>
      {isImage ? (
        <Img
          src={src}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.95,
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
          }}
        />
      ) : (
        <OffthreadVideo
          src={src}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.95,
          }}
        />
      )}
      {/* Bottom gradient scrim so captions always have contrast */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(13,20,26,0.00) 40%, rgba(13,20,26,0.35) 65%, rgba(13,20,26,0.85) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ─── Caption ────────────────────────────────────────────────────────────────
const Caption: React.FC<{ text: string; frame: number; fps: number; delaySec?: number }> = ({
  text,
  frame,
  fps,
  delaySec = 0,
}) => {
  const s = useFadeUp(frame, fps, delaySec, 0.45);
  return (
    <div
      style={{
        ...s,
        color: WHITE,
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontWeight: 800,
        fontSize: 72,
        lineHeight: 1.12,
        letterSpacing: "-0.02em",
        textAlign: "center",
        padding: "32px 44px",
        background: "rgba(13,20,26,0.78)",
        borderRadius: 28,
        border: "1px solid rgba(255,255,255,0.06)",
        maxWidth: 960,
        textShadow: "0 4px 24px rgba(0,0,0,0.45)",
      }}
    >
      {text}
    </div>
  );
};

// ─── CTA beat (full-screen dramatic moment) ────────────────────────────────
// Renders the entire CTA string as a single uniform block — no em-dash splitting,
// no per-word emphasis. Previous design isolated "Live on iOS" in bright green
// which read like a live-stream indicator badge. Keep it plain text.
const CtaBeat: React.FC<{ text: string; frame: number; fps: number }> = ({ text, frame, fps }) => {
  const line = useFadeUp(frame, fps, 0.05, 0.55);
  const bar = interpolate(frame, [0.1 * fps, 0.8 * fps], [0, 180], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 50%, rgba(26,140,107,0.35) 0%, rgba(13,20,26,0.92) 62%)",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 80px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <div
          style={{
            width: bar,
            height: 5,
            background: GREEN_BRIGHT,
            borderRadius: 3,
          }}
        />
        <div
          style={{
            ...line,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 76,
            lineHeight: 1.18,
            letterSpacing: "-0.02em",
            color: WHITE,
            textAlign: "center",
            maxWidth: 920,
            textShadow: "0 4px 24px rgba(0,0,0,0.5)",
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Main composition ──────────────────────────────────────────────────────
export const FeatureDemo: React.FC<FeatureDemoProps> = ({
  voiceoverPath,
  screenClipPath,
  screenClipIsStatic,
  hookText,
  points,
  ctaText,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const fadeOut = useFadeOut(frame, durationInFrames, fps);

  // Beat plan (relative to total): hook 0→20, p1 20→42, p2 42→64, p3 64→86, cta 86→100
  const T = durationInFrames;
  const b = (from: number, to: number) => ({
    from: Math.round(T * from),
    durationInFrames: Math.max(1, Math.round(T * (to - from))),
  });

  // Captions sit in the vertical middle-bottom of the safe zone (IG/TikTok avoid the
  // bottom 15%). paddingBottom keeps them above the reserved UI gutter.
  const captionSafePadding = 360;

  const hasClip = Boolean(screenClipPath);

  return (
    <AbsoluteFill style={{ background: BG, opacity: fadeOut }}>
      <ScreenLayer
        path={screenClipPath ?? null}
        isStatic={screenClipIsStatic}
        frame={frame}
        fps={fps}
        totalFrames={T}
      />
      <Grain />

      {voiceoverPath ? <Audio src={staticFile(voiceoverPath)} /> : null}

      {/* Caption beats (everything up to CTA) */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: hasClip ? "flex-end" : "center",
          paddingBottom: hasClip ? captionSafePadding : 0,
        }}
      >
        <Sequence {...b(0, 0.2)}>
          <BeatHolder align={hasClip ? "end" : "center"} pad={hasClip ? captionSafePadding : 0}>
            <Caption text={hookText} frame={frame - Math.round(T * 0)} fps={fps} delaySec={0.05} />
          </BeatHolder>
        </Sequence>
        <Sequence {...b(0.2, 0.42)}>
          <BeatHolder align={hasClip ? "end" : "center"} pad={hasClip ? captionSafePadding : 0}>
            <Caption text={points[0]} frame={frame - Math.round(T * 0.2)} fps={fps} delaySec={0.05} />
          </BeatHolder>
        </Sequence>
        <Sequence {...b(0.42, 0.64)}>
          <BeatHolder align={hasClip ? "end" : "center"} pad={hasClip ? captionSafePadding : 0}>
            <Caption text={points[1]} frame={frame - Math.round(T * 0.42)} fps={fps} delaySec={0.05} />
          </BeatHolder>
        </Sequence>
        <Sequence {...b(0.64, 0.86)}>
          <BeatHolder align={hasClip ? "end" : "center"} pad={hasClip ? captionSafePadding : 0}>
            <Caption text={points[2]} frame={frame - Math.round(T * 0.64)} fps={fps} delaySec={0.05} />
          </BeatHolder>
        </Sequence>
      </AbsoluteFill>

      {/* CTA overlay — full-screen takeover for the final beat */}
      <Sequence {...b(0.86, 1.0)}>
        <CtaBeat text={ctaText} frame={frame - Math.round(T * 0.86)} fps={fps} />
      </Sequence>
    </AbsoluteFill>
  );
};

const BeatHolder: React.FC<
  React.PropsWithChildren<{ align: "end" | "center"; pad: number }>
> = ({ align, pad, children }) => (
  <AbsoluteFill
    style={{
      alignItems: "center",
      justifyContent: align === "end" ? "flex-end" : "center",
      paddingBottom: align === "end" ? pad : 0,
    }}
  >
    {children}
  </AbsoluteFill>
);
