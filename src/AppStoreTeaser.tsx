import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

// ─── Palette (matches FounderReel) ──────────────────────────────────────────
const BG = "#0D141A";
const WHITE = "#FFFFFF";
const GREEN = "#1A8C6B";
const WHITE_DIM = "rgba(255,255,255,0.55)";

// ─── Easing curves ──────────────────────────────────────────────────────────
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.45, 0, 0.55, 1);

// ─── Fade+drift helper ───────────────────────────────────────────────────────
function useFadeUp(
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

// ─── Fade-out helper ─────────────────────────────────────────────────────────
function useFadeOut(
  localFrame: number,
  totalFrames: number,
  fps: number,
  durationSeconds = 0.5,
) {
  const start = totalFrames - durationSeconds * fps;
  const opacity = interpolate(localFrame, [start, totalFrames], [1, 0], {
    easing: EASE_IN_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return opacity;
}

// ─── Grain overlay ───────────────────────────────────────────────────────────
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

// ─── Accent bar ──────────────────────────────────────────────────────────────
const AccentBar: React.FC<{ frame: number; fps: number; delay?: number }> = ({
  frame,
  fps,
  delay = 0,
}) => {
  const width = interpolate(frame, [delay * fps, (delay + 0.5) * fps], [0, 80], {
    easing: EASE_OUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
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

// ─── Scene 1: TestFlight is free (0–10s) ─────────────────────────────────────
const SceneTestFlight: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const headline = useFadeUp(frame, fps, 0.1);
  const sub = useFadeUp(frame, fps, 0.7);

  // Pulsing glow tied to the scene
  const glowOpacity = interpolate(
    frame,
    [0, 2 * fps, 4 * fps, 6 * fps, 8 * fps, 10 * fps],
    [0.06, 0.14, 0.07, 0.15, 0.07, 0.12],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Subtle scale pulse on the headline text
  const scale = interpolate(
    frame,
    [0, 2 * fps, 4 * fps, 6 * fps, 8 * fps],
    [1, 1.015, 1, 1.015, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        background: BG,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 88px",
        opacity: fadeOut,
      }}
    >
      <Grain />
      {/* Large green glow */}
      <div
        style={{
          position: "absolute",
          width: 700,
          height: 700,
          borderRadius: "50%",
          background: GREEN,
          opacity: glowOpacity,
          filter: "blur(180px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          position: "relative",
        }}
      >
        <AccentBar frame={frame} fps={fps} delay={0.05} />
        <div
          style={{
            ...headline,
            transform: `${headline.transform} scale(${scale})`,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 96,
            lineHeight: 1.05,
            color: GREEN,
            letterSpacing: "-0.03em",
          }}
        >
          TestFlight
          <br />
          is free.
        </div>
        <div
          style={{
            ...sub,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 400,
            fontSize: 40,
            lineHeight: 1.4,
            color: WHITE_DIM,
            marginTop: 36,
            maxWidth: 760,
          }}
        >
          Every update. Every feature.
          <br />
          Free from day one.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2: App Store is coming (10–22s) ────────────────────────────────────
const SceneAppStore: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const logo = useFadeUp(frame, fps, 0.1);
  const line1 = useFadeUp(frame, fps, 0.7);
  const line2 = useFadeUp(frame, fps, 1.2);

  // Pulsing glow
  const glowOpacity = interpolate(
    frame,
    [0, 2 * fps, 4 * fps, 6 * fps, 8 * fps],
    [0.05, 0.10, 0.05, 0.10, 0.05],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        background: BG,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 88px",
        opacity: fadeOut,
      }}
    >
      <Grain />
      {/* Glow blob */}
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: GREEN,
          opacity: glowOpacity,
          filter: "blur(160px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          position: "relative",
        }}
      >
        {/* OnTrack wordmark */}
        <div
          style={{
            ...logo,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 88,
            letterSpacing: "-0.04em",
            color: WHITE,
            marginBottom: 8,
          }}
        >
          On<span style={{ color: GREEN }}>Track</span>
        </div>
        <div
          style={{
            ...logo,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 300,
            fontSize: 26,
            letterSpacing: "0.2em",
            color: WHITE_DIM,
            textTransform: "uppercase",
            marginBottom: 52,
          }}
        >
          Focus
        </div>
        <div
          style={{
            ...line1,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 700,
            fontSize: 60,
            lineHeight: 1.15,
            color: WHITE,
            letterSpacing: "-0.025em",
          }}
        >
          App Store is
        </div>
        <div
          style={{
            ...line2,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 68,
            lineHeight: 1.1,
            color: GREEN,
            letterSpacing: "-0.03em",
          }}
        >
          coming soon.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: Get in early CTA (22–30s) ──────────────────────────────────────
const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps, 0.4);
  const pill = useFadeUp(frame, fps, 0.1);
  const url = useFadeUp(frame, fps, 0.6);
  const sub = useFadeUp(frame, fps, 1.0);
  const fine = useFadeUp(frame, fps, 1.4);

  return (
    <AbsoluteFill
      style={{
        background: BG,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 96px",
        opacity: fadeOut,
      }}
    >
      <Grain />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 0,
        }}
      >
        {/* CTA pill */}
        <div
          style={{
            ...pill,
            background: GREEN,
            borderRadius: 100,
            padding: "28px 72px",
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 52,
            color: WHITE,
            letterSpacing: "-0.01em",
            marginBottom: 40,
          }}
        >
          Get in early.
        </div>
        <div
          style={{
            ...url,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 500,
            fontSize: 40,
            color: WHITE_DIM,
            letterSpacing: "0.02em",
            marginBottom: 20,
          }}
        >
          ontrack-focus.com
        </div>
        <div
          style={{
            ...sub,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 400,
            fontSize: 34,
            color: WHITE_DIM,
            marginBottom: 16,
          }}
        >
          link in bio
        </div>
        <div
          style={{
            ...fine,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 400,
            fontSize: 26,
            color: "rgba(255,255,255,0.28)",
          }}
        >
          iOS only · Free on TestFlight
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Root composition ──────────────────────────────────────────────────────────
export const AppStoreTeaser: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ background: BG }}>
      {/* Scene 1: TestFlight is free — 0–10s */}
      <Sequence from={s(0)} durationInFrames={s(10)} premountFor={s(1)}>
        <SceneTestFlight />
      </Sequence>

      {/* Scene 2: App Store coming — 10–22s */}
      <Sequence from={s(10)} durationInFrames={s(12)} premountFor={s(1)}>
        <SceneAppStore />
      </Sequence>

      {/* Scene 3: CTA — 22–30s */}
      <Sequence from={s(22)} durationInFrames={s(8)} premountFor={s(1)}>
        <SceneCTA />
      </Sequence>
    </AbsoluteFill>
  );
};
