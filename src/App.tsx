/* GitHub Unwrapped 2025 — app shell: profile input → live fetch → story */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { WRAPPED_THEMES } from "./data";
import { fetchWrapped, parseUsername, WrappedError } from "./github";
import type { SlideProps, Theme, ThemeKey, Tweaks, WrappedData } from "./types";
import {
  SlideIntro,
  SlideContributions,
  SlideStreak,
  SlideStarsRepos,
  SlideTopRepo,
  SlideLanguages,
  SlideActiveMonth,
  SlideBusiestDay,
  SlidePRsIssues,
  SlideArchetype,
  SlidePoster,
} from "./slides";
import {
  useTweaks,
  TweaksPanel,
  TweakSection,
  TweakRadio,
  TweakSelect,
  TweakToggle,
  TweakSlider,
} from "./TweaksPanel";

const SLIDES: { C: ComponentType<SlideProps>; w: number }[] = [
  { C: SlideIntro, w: 1.0 },
  { C: SlideContributions, w: 1.0 },
  { C: SlideStreak, w: 1.4 },
  { C: SlideStarsRepos, w: 1.1 },
  { C: SlideTopRepo, w: 1.3 },
  { C: SlideLanguages, w: 1.1 },
  { C: SlideActiveMonth, w: 1.2 },
  { C: SlideBusiestDay, w: 1.1 },
  { C: SlidePRsIssues, w: 1.1 },
  { C: SlideArchetype, w: 1.2 },
  { C: SlidePoster, w: 2.0 },
];

const TWEAK_DEFAULTS: Tweaks = {
  theme: "github",
  displayFont: "Bricolage Grotesque",
  autoplay: true,
  slideSeconds: 6,
};

const FONT_OPTIONS = [
  { value: "Bricolage Grotesque", label: "Bricolage" },
  { value: "Space Grotesk", label: "Space Grotesk" },
  { value: "Archivo", label: "Archivo" },
  { value: "Syne", label: "Syne" },
];

const THEME_OPTIONS: { value: ThemeKey; label: string }[] = [
  { value: "github", label: "Green" },
  { value: "synthwave", label: "Synth" },
  { value: "sunset", label: "Sunset" },
];

const YEARS = [2025, 2024, 2023];

const EXAMPLES = ["torvalds", "sindresorhus", "gaearon"];

type Screen = "home" | "loading" | "story" | "error";

function errorMessage(kind: WrappedError["kind"], login: string): string {
  switch (kind) {
    case "empty":
      return "Enter a GitHub username or profile URL to begin.";
    case "not-found":
      return `No GitHub user “${login}”. Check the spelling and try again.`;
    case "rate-limit":
      return "GitHub's public API is rate-limited right now (60 requests/hour without a token). Give it a minute and retry.";
    default:
      return "Couldn't reach GitHub. Check your connection and try again.";
  }
}

export default function App() {
  const [t, setTweak] = useTweaks<Tweaks>(TWEAK_DEFAULTS);
  const theme = WRAPPED_THEMES[t.theme] || WRAPPED_THEMES.github;

  const [screen, setScreen] = useState<Screen>("home");
  const [input, setInput] = useState("");
  const [year, setYear] = useState(YEARS[0]);
  const [data, setData] = useState<WrappedData | null>(null);
  const [errorText, setErrorText] = useState("");
  const [pendingLogin, setPendingLogin] = useState("");

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--display",
      `"${t.displayFont}", "Space Grotesk", system-ui, sans-serif`,
    );
  }, [t.displayFont]);

  const run = useCallback(
    async (raw: string, yr: number) => {
      const login = parseUsername(raw);
      if (!login) {
        setErrorText(errorMessage("empty", ""));
        setScreen("error");
        return;
      }
      setPendingLogin(login);
      setScreen("loading");
      try {
        const result = await fetchWrapped(raw, yr);
        setData(result);
        setScreen("story");
      } catch (err) {
        const kind = err instanceof WrappedError ? err.kind : "network";
        setErrorText(errorMessage(kind, login));
        setScreen("error");
      }
    },
    [],
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void run(input, year);
  };

  const goHome = () => {
    setData(null);
    setScreen("home");
  };

  const scheme0 = theme.schemes[0];

  // ── Home / loading / error share a simple single-scheme stage ──
  if (screen !== "story") {
    return (
      <div className="stage is-static" style={{ background: scheme0.bg, color: scheme0.ink }}>
        <div className="glow" style={{ background: scheme0.accent }} />
        <div className="grain" />
        <div className="brand">
          <span className="brand-mark" style={{ background: scheme0.ink, color: scheme0.bg }}>
            GH
          </span>
          <span className="brand-text">
            Unwrapped <b>{year}</b>
          </span>
        </div>

        <div className="slides">
          <section className="slide is-active">
            {screen === "home" && (
              <div className="wrap center">
                <div className="reveal">
                  <span className="eyebrow">
                    <span className="eyebrow-dot" />
                    GitHub Unwrapped · {year}
                  </span>
                </div>
                <h1 className="display giant reveal">
                  Your year
                  <br />
                  in <span style={{ color: scheme0.accent }}>commits</span>
                </h1>
                <p className="lede reveal" style={{ maxWidth: 560 }}>
                  Drop any GitHub profile and we'll unwrap its {year} — pulled live from the public
                  API, nothing stored.
                </p>

                <form className="home-form reveal" onSubmit={onSubmit}>
                  <input
                    className="home-input mono"
                    type="text"
                    inputMode="url"
                    autoFocus
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    placeholder="github.com/torvalds  ·  or just  torvalds"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    aria-label="GitHub profile URL or username"
                  />
                  <button
                    className="home-go"
                    type="submit"
                    style={{ background: scheme0.accent, color: scheme0.bg }}
                  >
                    Unwrap →
                  </button>
                </form>

                <div className="year-seg reveal" role="radiogroup" aria-label="Year">
                  {YEARS.map((y) => (
                    <button
                      key={y}
                      type="button"
                      role="radio"
                      aria-checked={y === year}
                      className={"year-chip mono" + (y === year ? " on" : "")}
                      style={y === year ? { borderColor: scheme0.accent, color: scheme0.accent } : undefined}
                      onClick={() => setYear(y)}
                    >
                      {y}
                    </button>
                  ))}
                </div>

                <div className="example-row reveal">
                  <span className="example-lbl">Try</span>
                  {EXAMPLES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      className="example-chip mono"
                      onClick={() => {
                        setInput(ex);
                        void run(ex, year);
                      }}
                    >
                      @{ex}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {screen === "loading" && (
              <div className="wrap center">
                <div className="spinner" style={{ borderTopColor: scheme0.accent }} />
                <p className="lede" style={{ marginTop: 28 }}>
                  Unwrapping{" "}
                  <span className="mono" style={{ color: scheme0.accent }}>
                    @{pendingLogin}
                  </span>
                  …
                </p>
              </div>
            )}

            {screen === "error" && (
              <div className="wrap center">
                <div className="reveal">
                  <span className="eyebrow">
                    <span className="eyebrow-dot" />
                    Hmm
                  </span>
                </div>
                <h2 className="display headline reveal" style={{ maxWidth: 760 }}>
                  Couldn't unwrap that.
                </h2>
                <p className="lede reveal" style={{ maxWidth: 620 }}>
                  {errorText}
                </p>
                <div className="poster-actions reveal" style={{ justifyContent: "center" }}>
                  <button
                    className="btn primary"
                    style={{ background: scheme0.accent, color: scheme0.bg }}
                    onClick={() => setScreen("home")}
                  >
                    ← Back
                  </button>
                  {pendingLogin && (
                    <button className="btn ghost" onClick={() => void run(pendingLogin, year)}>
                      Retry
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>

        <TweaksPanel title="Tweaks">
          <TweakSection label="Theme" />
          <TweakRadio
            label="Palette"
            value={t.theme}
            options={THEME_OPTIONS}
            onChange={(v) => setTweak("theme", v)}
          />
          <TweakSelect
            label="Display font"
            value={t.displayFont}
            options={FONT_OPTIONS}
            onChange={(v) => setTweak("displayFont", v)}
          />
          <TweakSection label="Playback" />
          <TweakToggle
            label="Auto-play"
            value={t.autoplay}
            onChange={(v) => setTweak("autoplay", v)}
          />
          <TweakSlider
            label="Seconds / slide"
            value={t.slideSeconds}
            min={3}
            max={12}
            step={1}
            unit="s"
            onChange={(v) => setTweak("slideSeconds", v)}
          />
        </TweaksPanel>
      </div>
    );
  }

  // ── Story ──
  return (
    <Story
      data={data!}
      theme={theme}
      tweaks={t}
      onHome={goHome}
      tweaksPanel={
        <TweaksPanel title="Tweaks">
          <TweakSection label="Theme" />
          <TweakRadio
            label="Palette"
            value={t.theme}
            options={THEME_OPTIONS}
            onChange={(v) => setTweak("theme", v)}
          />
          <TweakSelect
            label="Display font"
            value={t.displayFont}
            options={FONT_OPTIONS}
            onChange={(v) => setTweak("displayFont", v)}
          />
          <TweakSection label="Playback" />
          <TweakToggle
            label="Auto-play"
            value={t.autoplay}
            onChange={(v) => setTweak("autoplay", v)}
          />
          <TweakSlider
            label="Seconds / slide"
            value={t.slideSeconds}
            min={3}
            max={12}
            step={1}
            unit="s"
            onChange={(v) => setTweak("slideSeconds", v)}
          />
        </TweaksPanel>
      }
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Story engine — navigation, autoplay, keyboard. Mounted only when data exists.
// ─────────────────────────────────────────────────────────────────────────────
function Story({
  data,
  theme,
  tweaks,
  onHome,
  tweaksPanel,
}: {
  data: WrappedData;
  theme: Theme;
  tweaks: Tweaks;
  onHome: () => void;
  tweaksPanel: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const elapsedRef = useRef(0);
  const last = SLIDES.length - 1;

  const playing = tweaks.autoplay && index < last && !paused;

  const go = useCallback(
    (i: number) => {
      const ni = Math.max(0, Math.min(last, i));
      elapsedRef.current = 0;
      setProgress(0);
      setIndex(ni);
    },
    [last],
  );
  const next = useCallback(
    () =>
      setIndex((i) => {
        elapsedRef.current = 0;
        setProgress(0);
        return Math.min(last, i + 1);
      }),
    [last],
  );
  const prev = useCallback(
    () =>
      setIndex((i) => {
        elapsedRef.current = 0;
        setProgress(0);
        return Math.max(0, i - 1);
      }),
    [],
  );

  // auto-advance progress loop
  useEffect(() => {
    if (!playing) return;
    const dur = SLIDES[index].w * tweaks.slideSeconds * 1000;
    let raf = 0;
    let lastT = performance.now();
    const loop = (now: number) => {
      elapsedRef.current += now - lastT;
      lastT = now;
      const p = Math.min(1, elapsedRef.current / dur);
      setProgress(p);
      if (p >= 1) {
        next();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [index, playing, tweaks.slideSeconds, next]);

  // pause when tab hidden
  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key.toLowerCase() === "p") {
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const onStageClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("button, a, input, .no-advance, .twk-panel")) return;
    const x = e.clientX / window.innerWidth;
    if (x < 0.32) prev();
    else next();
  };

  const scheme = theme.schemes[index] || theme.schemes[0];
  const Active = SLIDES[index].C;

  return (
    <div className="stage" style={{ background: scheme.bg, color: scheme.ink }} onClick={onStageClick}>
      <div className="glow" style={{ background: scheme.accent }} />
      <div className="grain" />

      {/* progress segments */}
      <div className="bars no-advance">
        {SLIDES.map((_, i) => (
          <span
            key={i}
            className="bar-seg"
            onClick={(e) => {
              e.stopPropagation();
              go(i);
            }}
          >
            <span
              className="bar-seg-fill"
              style={{
                width: i < index ? "100%" : i === index ? progress * 100 + "%" : "0%",
                background: scheme.ink,
              }}
            />
          </span>
        ))}
      </div>

      {/* top brand row — click to return home */}
      <button className="brand brand-home no-advance" onClick={onHome} aria-label="Unwrap another profile">
        <span className="brand-mark" style={{ background: scheme.ink, color: scheme.bg }}>
          GH
        </span>
        <span className="brand-text">
          Unwrapped <b>{data.year}</b>
        </span>
      </button>

      <div className="slides">
        <section key={index} data-screen-label={String(index).padStart(2, "0")} className="slide is-active">
          <Active data={data} scheme={scheme} theme={theme} active onReplay={() => go(0)} onHome={onHome} />
        </section>
      </div>

      {index < last && (
        <div className="controls no-advance">
          <button
            className="ctl"
            aria-label={paused ? "Play" : "Pause"}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? "►" : "❚❚"}
          </button>
          <div className="counter mono">
            <b>{String(index + 1).padStart(2, "0")}</b> / {String(SLIDES.length).padStart(2, "0")}
          </div>
          <button className="ctl" aria-label="Next" onClick={next}>
            →
          </button>
        </div>
      )}

      {tweaksPanel}
    </div>
  );
}
