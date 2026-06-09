/* GitHub Unwrapped 2025 — story engine, navigation, Tweaks */
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { WRAPPED_DATA, WRAPPED_THEMES } from "./data";
import type { SlideProps, ThemeKey, Tweaks } from "./types";
import {
  SlideIntro,
  SlideCommits,
  SlideStreak,
  SlideLines,
  SlideTopRepo,
  SlideLanguages,
  SlideNightOwl,
  SlideBusiestDay,
  SlideReviews,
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
  TweakText,
  TweakNumber,
} from "./TweaksPanel";

const SLIDES: { C: ComponentType<SlideProps>; w: number }[] = [
  { C: SlideIntro, w: 1.0 },
  { C: SlideCommits, w: 1.0 },
  { C: SlideStreak, w: 1.4 },
  { C: SlideLines, w: 1.1 },
  { C: SlideTopRepo, w: 1.3 },
  { C: SlideLanguages, w: 1.1 },
  { C: SlideNightOwl, w: 1.2 },
  { C: SlideBusiestDay, w: 1.1 },
  { C: SlideReviews, w: 1.1 },
  { C: SlideArchetype, w: 1.2 },
  { C: SlidePoster, w: 2.0 },
];

const TWEAK_DEFAULTS: Tweaks = {
  theme: "github",
  displayFont: "Bricolage Grotesque",
  autoplay: true,
  slideSeconds: 6,
  handle: "maya-dev",
  totalCommits: 2847,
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

export default function App() {
  const [t, setTweak] = useTweaks<Tweaks>(TWEAK_DEFAULTS);
  const theme = WRAPPED_THEMES[t.theme] || WRAPPED_THEMES.github;

  // effective data (tweak overrides folded in)
  const data = useMemo(() => {
    const d = WRAPPED_DATA;
    return {
      ...d,
      user: { ...d.user, handle: t.handle || d.user.handle },
      totalCommits: t.totalCommits || d.totalCommits,
    };
  }, [t.handle, t.totalCommits]);

  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const elapsedRef = useRef(0);
  const last = SLIDES.length - 1;

  const playing = t.autoplay && index < last && !paused;

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--display",
      `"${t.displayFont}", "Space Grotesk", system-ui, sans-serif`,
    );
  }, [t.displayFont]);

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
    const dur = SLIDES[index].w * t.slideSeconds * 1000;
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
  }, [index, playing, t.slideSeconds, next]);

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

  const onStageClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("button, a, .no-advance, .twk-panel")) return;
    const x = e.clientX / window.innerWidth;
    if (x < 0.32) prev();
    else next();
  };

  const scheme = theme.schemes[index] || theme.schemes[0];
  const Active = SLIDES[index].C;

  return (
    <div className="stage" style={{ background: scheme.bg, color: scheme.ink }} onClick={onStageClick}>
      {/* ambient accent glow */}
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

      {/* top brand row */}
      <div className="brand no-advance">
        <span className="brand-mark" style={{ background: scheme.ink, color: scheme.bg }}>
          GH
        </span>
        <span className="brand-text">
          Unwrapped <b>{data.year}</b>
        </span>
      </div>

      {/* only the active slide is mounted — keyed so it remounts on change,
          re-triggering reveals + count-ups. Avoids stacked opacity cross-fades
          that can freeze if the animation timeline stalls. */}
      <div className="slides">
        <section
          key={index}
          data-screen-label={String(index).padStart(2, "0")}
          className="slide is-active"
        >
          <Active data={data} scheme={scheme} theme={theme} active onReplay={() => go(0)} />
        </section>
      </div>

      {/* bottom controls — hidden on the poster, which has its own actions */}
      {index < last && (
        <div className="controls no-advance">
          <button
            className="ctl"
            aria-label={paused ? "Play" : "Pause"}
            onClick={() => setPaused((p) => !p)}
            disabled={index >= last}
          >
            {paused || index >= last ? "►" : "❚❚"}
          </button>
          <div className="counter mono">
            <b>{String(index + 1).padStart(2, "0")}</b> / {String(SLIDES.length).padStart(2, "0")}
          </div>
          <button className="ctl" aria-label="Next" onClick={next}>
            →
          </button>
        </div>
      )}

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
        <TweakToggle label="Auto-play" value={t.autoplay} onChange={(v) => setTweak("autoplay", v)} />
        <TweakSlider
          label="Seconds / slide"
          value={t.slideSeconds}
          min={3}
          max={12}
          step={1}
          unit="s"
          onChange={(v) => setTweak("slideSeconds", v)}
        />

        <TweakSection label="Your data" />
        <TweakText label="Handle" value={t.handle} onChange={(v) => setTweak("handle", v)} />
        <TweakNumber
          label="Commits"
          value={t.totalCommits}
          min={0}
          max={99999}
          step={1}
          onChange={(v) => setTweak("totalCommits", v)}
        />
      </TweaksPanel>
    </div>
  );
}
