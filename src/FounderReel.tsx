import {
  AbsoluteFill,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

// ─── Palette ────────────────────────────────────────────────────────────────
const BG = "#0D141A";
const WHITE = "#FFFFFF";
const GREEN = "#1A8C6B";
const WHITE_DIM = "rgba(255,255,255,0.55)";

// ─── Easing curves ──────────────────────────────────────────────────────────
const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT = Easing.bezier(0.45, 0, 0.55, 1);

// ─── Reusable fade+drift helper ─────────────────────────────────────────────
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

// ─── Fade-out helper (for scene exit) ───────────────────────────────────────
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

// ─── Grain overlay (static noise texture via CSS) ───────────────────────────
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

// ─── Thin green accent bar ───────────────────────────────────────────────────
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

// ─── Scene 1: Hook (0–4s) ────────────────────────────────────────────────────
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const headline = useFadeUp(frame, fps, 0.1);
  const subtitle = useFadeUp(frame, fps, 0.55);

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
        <AccentBar frame={frame} fps={fps} delay={0} />
        <div
          style={{
            ...headline,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 88,
            lineHeight: 1.05,
            color: WHITE,
            letterSpacing: "-0.03em",
          }}
        >
          I played professional
          <br />
          rugby league.
        </div>
        <div
          style={{
            ...subtitle,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 400,
            fontSize: 40,
            lineHeight: 1.4,
            color: WHITE_DIM,
            marginTop: 36,
            maxWidth: 760,
          }}
        >
          I had the opportunity.
          <br />I didn't have the system.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2: Problem (4–10s) ────────────────────────────────────────────────
const SceneProblem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const line1 = useFadeUp(frame, fps, 0.1);
  const line2 = useFadeUp(frame, fps, 0.6);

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
        }}
      >
        <AccentBar frame={frame} fps={fps} delay={0.1} />
        <div
          style={{
            ...line1,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 700,
            fontSize: 68,
            lineHeight: 1.12,
            color: WHITE,
            letterSpacing: "-0.025em",
          }}
        >
          Working long hours
          <br />
          away from my family.
        </div>
        <div
          style={{
            ...line2,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 400,
            fontSize: 44,
            lineHeight: 1.35,
            color: WHITE_DIM,
            marginTop: 40,
          }}
        >
          I didn't commit.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: Turn (10–18s) ──────────────────────────────────────────────────
const SceneTurn: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const line1 = useFadeUp(frame, fps, 0.1);
  const line2 = useFadeUp(frame, fps, 0.8);
  const line3 = useFadeUp(frame, fps, 1.6);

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
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 0,
        }}
      >
        <AccentBar frame={frame} fps={fps} delay={0.1} />
        <div
          style={{
            ...line1,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 400,
            fontSize: 44,
            lineHeight: 1.4,
            color: WHITE_DIM,
          }}
        >
          The thing that changed everything
          <br />
          wasn't an app or a program.
        </div>
        <div
          style={{
            ...line2,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 72,
            lineHeight: 1.1,
            color: WHITE,
            letterSpacing: "-0.03em",
            marginTop: 48,
          }}
        >
          It was two mates
        </div>
        <div
          style={{
            ...line3,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 72,
            lineHeight: 1.1,
            color: GREEN,
            letterSpacing: "-0.03em",
          }}
        >
          who wouldn't let me quit.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 4: Solution (18–24s) ──────────────────────────────────────────────
const SceneSolution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const logo = useFadeUp(frame, fps, 0.1);
  const tagline = useFadeUp(frame, fps, 0.6);

  // Subtle green glow pulsing
  const glowOpacity = interpolate(
    frame,
    [0, 1.5 * fps, 3 * fps, 4.5 * fps, 6 * fps],
    [0.06, 0.12, 0.06, 0.12, 0.06],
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
        padding: "0 96px",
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
        {/* App name as wordmark */}
        <div
          style={{
            ...logo,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 100,
            letterSpacing: "-0.04em",
            color: WHITE,
          }}
        >
          On
          <span style={{ color: GREEN }}>Track</span>
        </div>
        <div
          style={{
            ...logo,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 300,
            fontSize: 28,
            letterSpacing: "0.18em",
            color: WHITE_DIM,
            textTransform: "uppercase",
            marginTop: 8,
            marginBottom: 56,
          }}
        >
          Focus
        </div>
        <div
          style={{
            ...tagline,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 700,
            fontSize: 52,
            lineHeight: 1.2,
            color: WHITE,
            letterSpacing: "-0.02em",
            maxWidth: 800,
          }}
        >
          "The group that won't
          <br />
          <span style={{ color: GREEN }}>let you quit."</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 5: CTA (24–28s) ───────────────────────────────────────────────────
const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps, 0.3);
  const pill = useFadeUp(frame, fps, 0.1);
  const url = useFadeUp(frame, fps, 0.5);
  const sub = useFadeUp(frame, fps, 0.9);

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
          Free on TestFlight
        </div>
        <div
          style={{
            ...url,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 500,
            fontSize: 40,
            color: WHITE_DIM,
            letterSpacing: "0.02em",
            marginBottom: 24,
          }}
        >
          ontrack-focus.com
        </div>
        <div
          style={{
            ...sub,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 400,
            fontSize: 32,
            color: "rgba(255,255,255,0.3)",
          }}
        >
          iOS only · App Store coming soon
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 6: Hold on logo (28–30s) ──────────────────────────────────────────
const SceneHold: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = useFadeUp(frame, fps, 0.05, 0.5);

  return (
    <AbsoluteFill
      style={{
        background: BG,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Grain />
      <div style={{ ...fadeIn, textAlign: "center" }}>
        <div
          style={{
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 90,
            letterSpacing: "-0.04em",
            color: WHITE,
          }}
        >
          On<span style={{ color: GREEN }}>Track</span>
        </div>
        <div
          style={{
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 300,
            fontSize: 26,
            letterSpacing: "0.2em",
            color: WHITE_DIM,
            textTransform: "uppercase",
            marginTop: 6,
          }}
        >
          Focus
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Root composition ─────────────────────────────────────────────────────────
export const FounderReel: React.FC = () => {
  const { fps } = useVideoConfig();

  // Scene timing in seconds → frames
  const s = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ background: BG }}>
      {/* Scene 1: Hook 0–4s */}
      <Sequence from={s(0)} durationInFrames={s(4)} premountFor={s(1)}>
        <SceneHook />
      </Sequence>

      {/* Scene 2: Problem 4–10s */}
      <Sequence from={s(4)} durationInFrames={s(6)} premountFor={s(1)}>
        <SceneProblem />
      </Sequence>

      {/* Scene 3: Turn 10–18s */}
      <Sequence from={s(10)} durationInFrames={s(8)} premountFor={s(1)}>
        <SceneTurn />
      </Sequence>

      {/* Scene 4: Solution 18–24s */}
      <Sequence from={s(18)} durationInFrames={s(6)} premountFor={s(1)}>
        <SceneSolution />
      </Sequence>

      {/* Scene 5: CTA 24–28s */}
      <Sequence from={s(24)} durationInFrames={s(4)} premountFor={s(1)}>
        <SceneCTA />
      </Sequence>

      {/* Scene 6: Hold 28–30s */}
      <Sequence from={s(28)} durationInFrames={s(2)} premountFor={s(1)}>
        <SceneHold />
      </Sequence>
    </AbsoluteFill>
  );
};
