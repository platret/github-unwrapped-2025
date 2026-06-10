/* GitHub Unwrapped 2025 — slide components, bound to live data.
   Each slide receives { data, scheme, theme, active, onReplay, onHome }. */
import type { CSSProperties, ReactNode } from "react";
import { useCountUp, fmt } from "./hooks";
import { Eyebrow, MiniStat, ContribGrid } from "./components/atoms";
import type { SlideProps } from "./types";

const reveal = (i: number, extra: CSSProperties = {}): CSSProperties =>
  ({ "--i": i, ...extra }) as CSSProperties;

// A single big number that counts up when live, or "—" when the value is null.
function CountNum({
  value,
  active,
  duration = 1400,
  delay = 0,
}: {
  value: number | null;
  active: boolean;
  duration?: number;
  delay?: number;
}) {
  const n = useCountUp(value ?? 0, active && value != null, { duration, delay });
  return <>{value == null ? "—" : fmt(n)}</>;
}

const MONTH_INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

// ─── 0 · Intro ───────────────────────────────────────────────────────────────
export function SlideIntro({ data, scheme }: SlideProps) {
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        {data.user.avatarUrl ? (
          <img className="intro-avatar" src={data.user.avatarUrl} alt={data.user.login} />
        ) : null}
      </div>
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>GitHub Unwrapped · {data.year}</Eyebrow>
      </div>
      <h1 className="display giant reveal" style={reveal(1)}>
        Your year
        <br />
        in <span style={{ color: scheme.accent }}>commits</span>
      </h1>
      <p className="lede reveal" style={reveal(2, { maxWidth: 580 })}>
        Every push, every late night, every "fix typo" — {data.year} in review for
        <span className="mono handle" style={{ color: scheme.accent }}>
          {" "}
          @{data.user.login}
        </span>
        .
      </p>
      <div className="hint reveal" style={reveal(4)}>
        <kbd>→</kbd> or click anywhere to begin
      </div>
    </div>
  );
}

// ─── 1 · Total contributions ─────────────────────────────────────────────────
export function SlideContributions({ data, scheme, active }: SlideProps) {
  const n = useCountUp(data.totalContributions, active, { duration: 1800 });
  const perDay = data.activeDays ? (data.totalContributions / data.activeDays).toFixed(1) : "0";
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>This year you made</Eyebrow>
      </div>
      <div className="bignum display reveal" style={reveal(1, { color: scheme.ink })}>
        {fmt(n)}
      </div>
      <p className="lede reveal" style={reveal(2)}>
        contributions on GitHub.
      </p>
      <div className="pill-row reveal" style={reveal(3)}>
        <span className="pill" style={{ background: scheme.soft }}>
          Active on <b style={{ color: scheme.accent }}>{data.activeDays}</b> days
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
        {data.contributions.length ? (
          <ContribGrid weeks={data.contributions} grid={theme.grid} active={active} />
        ) : (
          <p className="lede">No public contribution data for {data.year}.</p>
        )}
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

// ─── 3 · Stars & repositories ────────────────────────────────────────────────
export function SlideStarsRepos({ data, scheme, active }: SlideProps) {
  const repos = useCountUp(data.publicRepos, active, { duration: 1400 });
  const stars = useCountUp(data.totalStars, active, { duration: 1700, delay: 120 });
  const followers = useCountUp(data.followers, active, { duration: 1400, delay: 240 });
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>What you put out there</Eyebrow>
      </div>
      <div className="triple reveal" style={reveal(1)}>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.accent }}>
            {fmt(repos)}
          </div>
          <div className="triple-lbl">public repos</div>
        </div>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.ink }}>
            {fmt(stars)}
          </div>
          <div className="triple-lbl">stars earned</div>
        </div>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.ink }}>
            {fmt(followers)}
          </div>
          <div className="triple-lbl">followers</div>
        </div>
      </div>
      <p className="lede reveal" style={reveal(2)}>
        {data.topRepo ? (
          <>
            Most-starred: <b style={{ color: scheme.accent }}>{data.topRepo.name}</b> with{" "}
            {fmt(data.topRepo.stars)} stars.
          </>
        ) : (
          <>A fresh slate — the best repos are still ahead of you.</>
        )}
      </p>
    </div>
  );
}

// ─── 4 · Top repository + leaderboard ────────────────────────────────────────
export function SlideTopRepo({ data, scheme, active }: SlideProps) {
  if (!data.topRepo || !data.repos.length) {
    return (
      <div className="wrap center">
        <div className="reveal" style={reveal(0)}>
          <Eyebrow>Your home base</Eyebrow>
        </div>
        <h2 className="display headline reveal" style={reveal(1, { color: scheme.ink })}>
          No public repos yet.
        </h2>
        <p className="lede reveal" style={reveal(2)}>
          Every legendary repo starts with <span className="mono">git init</span>.
        </p>
      </div>
    );
  }
  const max = Math.max(1, data.repos[0].stars);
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
        <b style={{ color: scheme.accent }}>{fmt(data.topRepo.stars)}</b> stars ·
        <span className="mono"> {data.topRepo.language}</span>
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
                  width: (active ? (r.stars / max) * 100 : 0) + "%",
                  background: i === 0 ? scheme.accent : scheme.soft,
                  transitionDelay: 120 * i + "ms",
                }}
              />
            </span>
            <span
              className="repo-count mono"
              style={{ color: i === 0 ? scheme.accent : undefined }}
            >
              ★{r.stars}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 5 · Languages ───────────────────────────────────────────────────────────
export function SlideLanguages({ data, scheme, active }: SlideProps) {
  if (!data.languages.length) {
    return (
      <div className="wrap center">
        <div className="reveal" style={reveal(0)}>
          <Eyebrow>The languages you spoke</Eyebrow>
        </div>
        <h2 className="display headline reveal" style={reveal(1, { color: scheme.ink })}>
          No language data to show.
        </h2>
      </div>
    );
  }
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

// ─── 6 · Most active month ───────────────────────────────────────────────────
export function SlideActiveMonth({ data, scheme, active }: SlideProps) {
  const max = Math.max(1, ...data.monthHistogram);
  const peak = data.monthHistogram.indexOf(Math.max(...data.monthHistogram));
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>When you were in the zone</Eyebrow>
      </div>
      <h2 className="display giant2 reveal" style={reveal(1, { color: scheme.ink })}>
        {data.topMonthName}
      </h2>
      <div className="hours reveal" style={reveal(2)}>
        {data.monthHistogram.map((v, i) => (
          <span key={i} className="hour-col">
            <span
              className="hour-bar"
              style={{
                height: (active ? (v / max) * 100 : 0) + "%",
                background: i === peak && data.topMonthCount > 0 ? scheme.accent : scheme.soft,
                transitionDelay: i * 40 + "ms",
              }}
            />
          </span>
        ))}
      </div>
      <div className="hours-axis reveal mono" style={reveal(2)}>
        {MONTH_INITIALS.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
      <p className="lede reveal" style={reveal(3)}>
        {data.topMonthCount > 0 ? (
          <>
            <b style={{ color: scheme.accent }}>{fmt(data.topMonthCount)}</b> contributions in{" "}
            {data.topMonthName} alone.
          </>
        ) : (
          <>A quiet year, month to month.</>
        )}
      </p>
    </div>
  );
}

// ─── 7 · Busiest day ─────────────────────────────────────────────────────────
export function SlideBusiestDay({ data, scheme, active }: SlideProps) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const max = Math.max(1, ...data.dayHistogram);
  const peak = data.dayHistogram.indexOf(Math.max(...data.dayHistogram));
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
                  background: i === peak && data.totalContributions > 0 ? scheme.accent : scheme.soft,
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
        {data.maxDayCount > 0 ? (
          <>
            Your record: <b style={{ color: scheme.accent }}>{data.maxDayCount} in a day</b>, on{" "}
            {data.maxDayDate}.
          </>
        ) : (
          <>Plenty of room to set a record next year.</>
        )}
      </p>
    </div>
  );
}

// ─── 8 · Pull requests & issues ──────────────────────────────────────────────
export function SlidePRsIssues({ data, scheme, active }: SlideProps) {
  const allNull = data.prsMerged == null && data.prsOpened == null && data.issuesOpened == null;
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>Beyond the commits</Eyebrow>
      </div>
      <div className="triple reveal" style={reveal(1)}>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.accent }}>
            <CountNum value={data.prsMerged} active={active} duration={1400} />
          </div>
          <div className="triple-lbl">PRs merged</div>
        </div>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.ink }}>
            <CountNum value={data.prsOpened} active={active} duration={1600} delay={120} />
          </div>
          <div className="triple-lbl">PRs opened</div>
        </div>
        <div className="triple-item">
          <div className="triple-num display" style={{ color: scheme.ink }}>
            <CountNum value={data.issuesOpened} active={active} duration={1400} delay={240} />
          </div>
          <div className="triple-lbl">issues opened</div>
        </div>
      </div>
      <p className="lede reveal" style={reveal(2)}>
        {allNull ? (
          <>
            GitHub's search API was rate-limited, so these are hidden — but your{" "}
            <b style={{ color: scheme.accent }}>{fmt(data.totalContributions)}</b> contributions
            still count.
          </>
        ) : (
          <>Code is a team sport — and you showed up for it.</>
        )}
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
        Built across <b style={{ color: scheme.accent }}>{fmt(data.publicRepos)}</b> public repos.
      </p>
    </div>
  );
}

// ─── 10 · Shareable poster ───────────────────────────────────────────────────
export function SlidePoster({ data, scheme, onReplay, onHome }: SlideProps) {
  const headlineStat: { k: string; v: ReactNode } =
    data.prsMerged != null
      ? { k: "PRs merged", v: fmt(data.prsMerged) }
      : { k: "stars earned", v: fmt(data.totalStars) };
  return (
    <div className="wrap center">
      <div className="reveal" style={reveal(0)}>
        <Eyebrow>That's a wrap</Eyebrow>
      </div>
      <div className="poster reveal" style={reveal(1)}>
        <div className="poster-top">
          <div className="poster-id">
            <span className="poster-avatar" style={{ background: scheme.accent }}>
              {data.user.avatarUrl ? (
                <img src={data.user.avatarUrl} alt={data.user.login} />
              ) : (
                data.user.initials
              )}
            </span>
            <div>
              <div className="poster-handle mono">@{data.user.login}</div>
              <div className="poster-sub">GitHub Unwrapped</div>
            </div>
          </div>
          <div className="poster-year display">{data.year}</div>
        </div>

        <div className="poster-grid">
          <MiniStat k="contributions" v={fmt(data.totalContributions)} accent={scheme.accent} />
          <MiniStat k="longest streak" v={data.longestStreak + "d"} accent={scheme.accent} />
          <MiniStat k={headlineStat.k} v={headlineStat.v} accent={scheme.accent} />
          <MiniStat k="public repos" v={fmt(data.publicRepos)} accent={scheme.accent} />
        </div>

        {data.languages.length > 0 && (
          <div className="poster-langbar">
            {data.languages.map((l) => (
              <span key={l.name} style={{ width: l.pct + "%", background: l.color }} />
            ))}
          </div>
        )}
        <div className="poster-foot">
          <span className="mono">
            {data.languages[0]
              ? `${data.languages[0].name} · ${data.languages[0].pct}%`
              : data.user.name}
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
          onClick={onReplay}
        >
          Replay ↻
        </button>
        <button className="btn ghost" onClick={onHome}>
          Try another profile
        </button>
      </div>
    </div>
  );
}
