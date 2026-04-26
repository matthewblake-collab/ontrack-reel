import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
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

// ─── Scene 1: Hook (0–6s) ─────────────────────────────────────────────────────
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const headline = useFadeUp(frame, fps, 0.1);
  const sub = useFadeUp(frame, fps, 0.65);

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
        }}
      >
        <AccentBar frame={frame} fps={fps} delay={0.05} />
        <div
          style={{
            ...headline,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 82,
            lineHeight: 1.08,
            color: WHITE,
            letterSpacing: "-0.03em",
          }}
        >
          Two types of people
          <br />
          download OnTrack.
        </div>
        <div
          style={{
            ...sub,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 400,
            fontSize: 38,
            lineHeight: 1.4,
            color: WHITE_DIM,
            marginTop: 36,
          }}
        >
          Which one are you?
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 2: Type 1 (6–14s) ─────────────────────────────────────────────────
const SceneTypeOne: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const label = useFadeUp(frame, fps, 0.1, 0.5);
  const headline = useFadeUp(frame, fps, 0.5);
  const sub = useFadeUp(frame, fps, 1.2);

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
        }}
      >
        <div
          style={{
            ...label,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 600,
            fontSize: 28,
            letterSpacing: "0.12em",
            color: GREEN,
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          Type 1
        </div>
        <AccentBar frame={frame} fps={fps} delay={0.4} />
        <div
          style={{
            ...headline,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 74,
            lineHeight: 1.1,
            color: WHITE,
            letterSpacing: "-0.03em",
          }}
        >
          You've been grinding
          <br />
          for months.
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
            maxWidth: 780,
          }}
        >
          Consistent-ish. But you know
          <br />
          you're capable of more.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 3: Type 2 (14–22s) ────────────────────────────────────────────────
const SceneTypeTwo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps);
  const label = useFadeUp(frame, fps, 0.1, 0.5);
  const headline = useFadeUp(frame, fps, 0.5);
  const sub = useFadeUp(frame, fps, 1.2);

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
        }}
      >
        <div
          style={{
            ...label,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 600,
            fontSize: 28,
            letterSpacing: "0.12em",
            color: GREEN,
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          Type 2
        </div>
        <AccentBar frame={frame} fps={fps} delay={0.4} />
        <div
          style={{
            ...headline,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 74,
            lineHeight: 1.1,
            color: WHITE,
            letterSpacing: "-0.03em",
          }}
        >
          You've been saying
          <br />
          "I'll start Monday."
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
            maxWidth: 780,
          }}
        >
          For the last six months.
          <br />
          You're finally done with that.
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Scene 4: Payoff (22–30s) ─────────────────────────────────────────────────
const ScenePayoff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeOut = useFadeOut(frame, durationInFrames, fps, 0.4);
  const headline = useFadeUp(frame, fps, 0.1);
  const green = useFadeUp(frame, fps, 0.6);
  const logo = useFadeUp(frame, fps, 1.2);
  const cta = useFadeUp(frame, fps, 1.7);

  // Subtle green glow
  const glowOpacity = interpolate(
    frame,
    [0, 1.5 * fps, 3 * fps, 4.5 * fps, 6 * fps],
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
          gap: 0,
        }}
      >
        <AccentBar frame={frame} fps={fps} delay={0.05} />
        <div
          style={{
            ...headline,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 80,
            lineHeight: 1.1,
            color: WHITE,
            letterSpacing: "-0.03em",
          }}
        >
          Both of you are
        </div>
        <div
          style={{
            ...green,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 80,
            lineHeight: 1.1,
            color: GREEN,
            letterSpacing: "-0.03em",
            marginBottom: 56,
          }}
        >
          welcome here.
        </div>
        {/* OnTrack wordmark */}
        <div
          style={{
            ...logo,
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 52,
            letterSpacing: "-0.03em",
            color: WHITE,
            marginBottom: 36,
          }}
        >
          On<span style={{ color: GREEN }}>Track</span>{" "}
          <span
            style={{
              fontWeight: 300,
              fontSize: 32,
              letterSpacing: "0.15em",
              color: WHITE_DIM,
              textTransform: "uppercase",
            }}
          >
            Focus
          </span>
        </div>
        {/* CTA pill */}
        <div
          style={{
            ...cta,
            background: GREEN,
            borderRadius: 100,
            padding: "22px 60px",
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontWeight: 800,
            fontSize: 42,
            color: WHITE,
            letterSpacing: "-0.01em",
          }}
        >
          Now on the App Store
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── Root composition ──────────────────────────────────────────────────────────
export const TwoAudiences: React.FC = () => {
  const { fps } = useVideoConfig();
  const s = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ background: BG }}>
      {/* Scene 1: Hook 0–6s */}
      <Sequence from={s(0)} durationInFrames={s(6)} premountFor={s(1)}>
        <SceneHook />
      </Sequence>

      {/* Scene 2: Type 1 — 6–14s */}
      <Sequence from={s(6)} durationInFrames={s(8)} premountFor={s(1)}>
        <SceneTypeOne />
      </Sequence>

      {/* Scene 3: Type 2 — 14–22s */}
      <Sequence from={s(14)} durationInFrames={s(8)} premountFor={s(1)}>
        <SceneTypeTwo />
      </Sequence>

      {/* Scene 4: Payoff — 22–30s */}
      <Sequence from={s(22)} durationInFrames={s(8)} premountFor={s(1)}>
        <ScenePayoff />
      </Sequence>

      <Audio src={staticFile("audio/vo-two-audiences.mp3")} startFrom={0} />
    </AbsoluteFill>
  );
};
