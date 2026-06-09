/* GitHub Unwrapped 2025 — slide components.
   Each slide receives { data, scheme, theme, active, onReplay }. The outer
   .slide wrapper (in App.tsx) owns the background + the .is-active class
   that drives the entrance reveal. */
import type { CSSProperties } from "react";
import { useCountUp, fmt, fmtK, hourLabel } from "./hooks";
import { Eyebrow, MiniStat, ContribGrid } from "./components/atoms";
import type { SlideProps } from "./types";

// Helper: build a style object that carries the `--i` reveal-order custom prop.
const reveal = (i: number, extra: CSSProperties = {}): CSSProperties =>
  ({ "--i": i, ...extra }) as CSSProperties;

// ─── 0 · Intro ───────────────────────────────────────────────────────────────
export function SlideIntro({ data, scheme }: SlideProps) {
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>
          GitHub Unwrapped · {data.year}
        </Eyebrow>
      </div>
      <h1 className="display giant reveal" style={reveal(1)}>
        Your year
        <br />
        in <span style={{ color: scheme.accent }}>commits</span>
      </h1>
      <p className="lede reveal" style={reveal(2, { maxWidth: 560 })}>
        Every push, every late night, every "fix typo" — {data.year} in review for
        <span className="mono handle" style={{ color: scheme.accent }}>
          {" "}
          @{data.user.handle}
        </span>
        .
      </p>
      <div className="hint reveal" style={reveal(4)}>
        <kbd>→</kbd> or click anywhere to begin
      </div>
    </div>
  );
}

// ─── 1 · Total commits ───────────────────────────────────────────────────────
export function SlideCommits({ data, scheme, active }: SlideProps) {
  const n = useCountUp(data.totalCommits, active, { duration: 1800 });
  const perDay = (data.totalCommits / data.activeDays).toFixed(1);
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>This year you pushed</Eyebrow>
      </div>
      <div className="bignum display reveal" style={reveal(1, { color: scheme.ink })}>
        {fmt(n)}
      </div>
      <p className="lede reveal" style={reveal(2)}>
        commits to your repositories.
      </p>
      <div className="pill-row reveal" style={reveal(3)}>
        <span className="pill" style={{ background: scheme.soft }}>
          Top <b style={{ color: scheme.accent }}>{data.commitsRankPct}%</b> of developers
        </span>
        <span className="pill" style={{ background: scheme.soft }}>
          ≈ <b style={{ color: scheme.accent }}>{perDay}</b> a day
        </span>
      </div>
    </div>
  );
}

// ─── 2 · Streak + contribution grid ──────────────────────────────────────────
export function SlideStreak({ data, scheme, active, theme }: SlideProps) {
  const streak = useCountUp(data.longestStreak, active, { duration: 1400, delay: 200 });
  return (
    <div className="wrap">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>Your year, one square a day</Eyebrow>
      </div>
      <div className="grid-stage reveal" style={reveal(1)}>
        <ContribGrid weeks={data.contributions} grid={theme.grid} active={active} />
      </div>
      <div className="stat-duo reveal" style={reveal(2)}>
        <div className="stat-block">
          <div className="stat-num display" style={{ color: scheme.accent }}>
            {fmt(streak)}
          </div>
          <div className="stat-lbl">day longest streak</div>
        </div>
        <div className="rule" />
        <div className="stat-block">
          <div className="stat-num display" style={{ color: scheme.ink }}>
            {data.activeDays}
          </div>
          <div className="stat-lbl">days you showed up</div>
        </div>
      </div>
    </div>
  );
}

// ─── 3 · Lines of code ───────────────────────────────────────────────────────
export function SlideLines({ data, scheme, active }: SlideProps) {
  const add = useCountUp(data.linesAdded, active, { duration: 1700 });
  const rem = useCountUp(data.linesRemoved, active, { duration: 1700, delay: 150 });
  const net = data.linesAdded - data.linesRemoved;
  const total = data.linesAdded + data.linesRemoved;
  const addPct = (data.linesAdded / total) * 100;
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>You moved a lot of code</Eyebrow>
      </div>
      <div className="lines-rows">
        <div className="line-row reveal" style={reveal(1)}>
          <span className="line-sign" style={{ color: scheme.accent }}>
            +
          </span>
          <span className="line-num display" style={{ color: scheme.ink }}>
            {fmt(add)}
          </span>
          <span className="line-lbl">added</span>
        </div>
        <div className="line-row reveal" style={reveal(2)}>
          <span className="line-sign" style={{ color: scheme.ink, opacity: 0.55 }}>
            −
          </span>
          <span className="line-num display" style={{ color: scheme.ink, opacity: 0.55 }}>
            {fmt(rem)}
          </span>
          <span className="line-lbl">removed</span>
        </div>
      </div>
      <div className="bar reveal" style={reveal(3)}>
        <span
          className="bar-fill"
          style={{ width: (active ? addPct : 0) + "%", background: scheme.accent }}
        />
      </div>
      <p className="lede reveal" style={reveal(4)}>
        A net <b style={{ color: scheme.accent }}>+{fmt(net)}</b> lines — and{" "}
        {fmt(data.filesChanged)} files touched.
      </p>
    </div>
  );
}

// ─── 4 · Top repository ──────────────────────────────────────────────────────
export function SlideTopRepo({ data, scheme, active }: SlideProps) {
  const max = data.repos[0].commits;
  return (
    <div className="wrap">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>Your home base</Eyebrow>
      </div>
      <div className="repo-hero reveal" style={reveal(1)}>
        <span className="repo-glyph" style={{ color: scheme.accent }}>
          {"{ }"}
        </span>
        <h2 className="display repo-name">{data.topRepo.name}</h2>
      </div>
      <p className="lede reveal" style={reveal(2)}>
        <b style={{ color: scheme.accent }}>{fmt(data.topRepo.commits)}</b> commits ·
        <b style={{ color: scheme.ink }}> {fmt(data.topRepo.stars)}</b> stars ·
        <span className="mono"> {data.topRepo.lang}</span>
      </p>
      <div className="repo-list reveal" style={reveal(3)}>
        {data.repos.map((r, i) => (
          <div className="repo-line" key={r.name}>
            <span className="repo-rank">{i + 1}</span>
            <span className="repo-line-name mono">{r.name}</span>
            <span className="repo-track">
              <span
                className="repo-bar"
                style={{
                  width: (active ? (r.commits / max) * 100 : 0) + "%",
                  background: i === 0 ? scheme.accent : scheme.soft,
                  transitionDelay: 120 * i + "ms",
                }}
              />
            </span>
            <span
              className="repo-count mono"
              style={{ color: i === 0 ? scheme.accent : undefined }}
            >
              {r.commits}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 5 · Languages ───────────────────────────────────────────────────────────
export function SlideLanguages({ data, scheme, active }: SlideProps) {
  return (
    <div className="wrap">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>The languages you spoke</Eyebrow>
      </div>
      <h2 className="display headline reveal" style={reveal(1)}>
        <span style={{ color: scheme.ink }}>{data.languages[0].name}</span> ran the show.
      </h2>
      <div className="lang-bar reveal" style={reveal(2)}>
        {data.languages.map((l) => (
          <span
            key={l.name}
            className="lang-seg"
            style={{ width: (active ? l.pct : 0) + "%", background: l.color }}
            title={`${l.name} ${l.pct}%`}
          />
        ))}
      </div>
      <div className="lang-legend reveal" style={reveal(3)}>
        {data.languages.map((l) => (
          <div className="lang-item" key={l.name}>
            <span className="lang-dot" style={{ background: l.color }} />
            <span className="lang-name">{l.name}</span>
            <span className="lang-pct mono">{l.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 6 · Night owl — hourly histogram ────────────────────────────────────────
export function SlideNightOwl({ data, scheme, active }: SlideProps) {
  const max = Math.max(...data.hourHistogram);
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>When you ship</Eyebrow>
      </div>
      <h2 className="display headline reveal" style={reveal(1)}>
        You're a <span style={{ color: scheme.accent }}>Night Owl</span>.
      </h2>
      <p className="lede reveal" style={reveal(2)}>
        Peak focus at <b style={{ color: scheme.accent }}>{hourLabel(data.peakHour)}</b> — when
        the office is empty.
      </p>
      <div className="hours reveal" style={reveal(3)}>
        {data.hourHistogram.map((v, h) => (
          <span key={h} className="hour-col">
            <span
              className="hour-bar"
              style={{
                height: (active ? (v / max) * 100 : 0) + "%",
                background: h === data.peakHour ? scheme.accent : scheme.soft,
                transitionDelay: h * 22 + "ms",
              }}
            />
          </span>
        ))}
      </div>
      <div className="hours-axis reveal mono" style={reveal(3)}>
        <span>12 AM</span>
        <span>6 AM</span>
        <span>12 PM</span>
        <span>6 PM</span>
        <span>11 PM</span>
      </div>
    </div>
  );
}

// ─── 7 · Busiest day ─────────────────────────────────────────────────────────
export function SlideBusiestDay({ data, scheme, active }: SlideProps) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const max = Math.max(...data.dayHistogram);
  const peak = data.dayHistogram.indexOf(max);
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>Your power day</Eyebrow>
      </div>
      <h2 className="display giant2 reveal" style={reveal(1, { color: scheme.ink })}>
        {data.busiestDayName}
      </h2>
      <div className="days reveal" style={reveal(2)}>
        {days.map((d, i) => (
          <div className="day-col" key={d}>
            <span className="day-track">
              <span
                className="day-bar"
                style={{
                  height: (active ? (data.dayHistogram[i] / max) * 100 : 0) + "%",
                  background: i === peak ? scheme.accent : scheme.soft,
                  transitionDelay: i * 70 + "ms",
                }}
              />
            </span>
            <span
              className="day-lbl mono"
              style={{ color: i === peak ? scheme.accent : undefined }}
            >
              {d}
            </span>
          </div>
        ))}
      </div>
      <p className="lede reveal" style={reveal(3)}>
        Your record: <b style={{ color: scheme.accent }}>{data.maxCommitsOneDay} commits</b> in a
        single day, on {data.maxCommitDate}.
      </p>
    </div>
  );
}

// ─── 8 · Beyond commits — reviews ────────────────────────────────────────────
export function SlideReviews({ data, scheme, active }: SlideProps) {
  const pr = useCountUp(data.pullRequests, active, { duration: 1400 });
  const rv = useCountUp(data.reviews, active, { duration: 1600, delay: 120 });
  const is = useCountUp(data.issuesClosed, active, { duration: 1400, delay: 240 });
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>It wasn't all your code</Eyebrow>
      </div>
      <div className="triple reveal" style={reveal(1)}>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.accent }}>
            {fmt(pr)}
          </div>
          <div className="triple-lbl">PRs merged</div>
        </div>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.ink }}>
            {fmt(rv)}
          </div>
          <div className="triple-lbl">reviews left</div>
        </div>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.ink }}>
            {fmt(is)}
          </div>
          <div className="triple-lbl">issues closed</div>
        </div>
      </div>
      <p className="lede reveal" style={reveal(2)}>
        You reviewed more code than you wrote. The team noticed.
      </p>
    </div>
  );
}

// ─── 9 · Developer archetype ─────────────────────────────────────────────────
export function SlideArchetype({ data, scheme }: SlideProps) {
  const a = data.archetype;
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>Your {data.year} developer type</Eyebrow>
      </div>
      <h2 className="display archetype reveal" style={reveal(1, { color: scheme.ink })}>
        {a.title}
      </h2>
      <p className="lede reveal" style={reveal(2, { maxWidth: 600 })}>
        {a.tagline}
      </p>
      <div className="trait-row reveal" style={reveal(3)}>
        {a.traits.map((t) => (
          <span key={t} className="trait" style={{ borderColor: scheme.accent, color: scheme.ink }}>
            {t}
          </span>
        ))}
      </div>
      <p className="footnote reveal" style={reveal(4)}>
        Only <b style={{ color: scheme.accent }}>{a.sharePct}%</b> of developers share your type.
      </p>
    </div>
  );
}

// ─── 10 · Shareable poster ───────────────────────────────────────────────────
export function SlidePoster({ data, scheme, onReplay }: SlideProps) {
  const net = data.linesAdded - data.linesRemoved;
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>That's a wrap</Eyebrow>
      </div>
      <div className="poster reveal" style={reveal(1)}>
        <div className="poster-top">
          <div className="poster-id">
            <span className="poster-avatar" style={{ background: scheme.accent }}>
              {data.user.initials}
            </span>
            <div>
              <div className="poster-handle mono">@{data.user.handle}</div>
              <div className="poster-sub">GitHub Unwrapped</div>
            </div>
          </div>
          <div className="poster-year display">{data.year}</div>
        </div>

        <div className="poster-grid">
          <MiniStat k="commits" v={fmt(data.totalCommits)} accent={scheme.accent} />
          <MiniStat k="longest streak" v={data.longestStreak + "d"} accent={scheme.accent} />
          <MiniStat k="PRs merged" v={fmt(data.pullRequests)} accent={scheme.accent} />
          <MiniStat k="net lines" v={"+" + fmtK(net)} accent={scheme.accent} />
        </div>

        <div className="poster-langbar">
          {data.languages.map((l) => (
            <span key={l.name} style={{ width: l.pct + "%", background: l.color }} />
          ))}
        </div>
        <div className="poster-foot">
          <span className="mono">
            {data.languages[0].name} · {data.languages[0].pct}%
          </span>
          <span className="poster-arche" style={{ color: scheme.accent }}>
            {data.archetype.title}
          </span>
        </div>
      </div>
      <div className="poster-actions reveal" style={reveal(2)}>
        <button
          className="btn primary"
          style={{ background: scheme.accent, color: scheme.bg }}
          onClick={() => alert("In a real build this would render a PNG to share. ✦")}
        >
          Share your card
        </button>
        <button className="btn ghost" onClick={onReplay}>
          Replay ↻
        </button>
      </div>
    </div>
  );
}
