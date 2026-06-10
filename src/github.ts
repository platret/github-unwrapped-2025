/* Live GitHub data layer.

   Everything is derived from a profile link at runtime — no backend, no
   database, no stored/mock data. Three public, CORS-open sources:
     1. api.github.com REST          → profile, repos, languages, stars
     2. github-contributions-api      → the contribution calendar (heatmap)
     3. api.github.com search (best-effort) → PRs merged/opened, issues opened
   Stats that GitHub does not expose publicly (hourly activity, lines of code)
   are intentionally not shown rather than fabricated. */
import { LANG_COLORS, FALLBACK_LANG_COLORS } from "./data";
import type { Archetype, Language, WrappedData } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_FULL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export class WrappedError extends Error {
  constructor(public kind: "empty" | "not-found" | "rate-limit" | "network" | "contrib") {
    super(kind);
  }
}

/** Accepts `https://github.com/torvalds`, `github.com/torvalds`, `@torvalds`, or `torvalds`. */
export function parseUsername(input: string): string {
  let s = (input || "").trim();
  if (!s) return "";
  if (/github\.com/i.test(s)) {
    if (!/^https?:\/\//i.test(s)) s = "https://" + s;
    try {
      s = new URL(s).pathname.split("/").filter(Boolean)[0] || "";
    } catch {
      /* fall through to raw parsing */
    }
  }
  s = s.replace(/^@/, "").split(/[/?#]/)[0];
  return s.trim();
}

interface GhUser {
  login: string;
  name: string | null;
  avatar_url: string;
  public_repos: number;
  followers: number;
}
interface GhRepo {
  name: string;
  fork: boolean;
  stargazers_count: number;
  language: string | null;
}
interface CalendarDay {
  date: string;
  count: number;
  level: number;
}

async function ghJson<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch("https://api.github.com" + path, {
      headers: { Accept: "application/vnd.github+json" },
    });
  } catch {
    throw new WrappedError("network");
  }
  if (res.status === 404) throw new WrappedError("not-found");
  if (res.status === 403 || res.status === 429) throw new WrappedError("rate-limit");
  if (!res.ok) throw new WrappedError("network");
  return res.json() as Promise<T>;
}

/** Search API is heavily rate-limited and optional — never throw, just return null. */
async function searchCount(q: string): Promise<number | null> {
  try {
    const res = await fetch(
      "https://api.github.com/search/issues?per_page=1&q=" + encodeURIComponent(q),
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as { total_count?: number };
    return typeof json.total_count === "number" ? json.total_count : null;
  } catch {
    return null;
  }
}

async function fetchCalendar(login: string, year: number): Promise<CalendarDay[]> {
  let res: Response;
  try {
    res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(login)}?y=${year}`,
    );
  } catch {
    throw new WrappedError("contrib");
  }
  if (!res.ok) throw new WrappedError("contrib");
  const json = (await res.json()) as { contributions?: CalendarDay[] };
  return (json.contributions || []).filter((d) => d.date.startsWith(String(year)));
}

const initials = (name: string, login: string): string => {
  const base = (name || login || "").trim();
  const parts = base.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return base.slice(0, 2).toUpperCase() || "GH";
};

// 0 = Sunday … 6 = Saturday  →  0 = Monday … 6 = Sunday
const dowMon = (date: string) => (new Date(date + "T00:00:00").getDay() + 6) % 7;

function buildGrid(days: CalendarDay[]): number[][] {
  const weeks: number[][] = [];
  let col: number[] | null = null;
  for (const d of days) {
    const sundayIndexed = new Date(d.date + "T00:00:00").getDay(); // 0 Sun..6 Sat
    if (col === null || sundayIndexed === 0) {
      col = new Array(7).fill(0);
      weeks.push(col);
    }
    col[sundayIndexed] = d.level;
  }
  return weeks;
}

function longestStreak(days: CalendarDay[]): number {
  let best = 0;
  let run = 0;
  for (const d of days) {
    if (d.count > 0) {
      run++;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  return best;
}

function deriveArchetype(m: {
  totalContributions: number;
  longestStreak: number;
  dayHistogram: number[];
  busiestDayName: string;
  topLang: string | undefined;
  totalStars: number;
}): Archetype {
  const weekend = m.dayHistogram[5] + m.dayHistogram[6];
  const total = m.dayHistogram.reduce((a, b) => a + b, 0) || 1;
  let title: string;
  let tagline: string;
  if (m.totalContributions === 0) {
    title = "The Ghost";
    tagline = "A quiet year on the graph — the real work happened off-grid.";
  } else if (m.longestStreak >= 30) {
    title = "The Marathoner";
    tagline = "You build in long, unbroken runs while the world sleeps.";
  } else if (weekend / total > 0.34) {
    title = "The Weekend Warrior";
    tagline = "Your best commits happen off the clock.";
  } else if (m.totalStars >= 500) {
    title = "The Crowd-Pleaser";
    tagline = "People starred what you shipped.";
  } else if (m.topLang) {
    title = `The ${m.topLang} Specialist`;
    tagline = `${m.topLang} ran the show this year.`;
  } else {
    title = "The Steady Committer";
    tagline = "Show up, commit, repeat.";
  }
  const traits: string[] = [];
  if (m.topLang) traits.push(m.topLang);
  if (m.totalContributions > 0) traits.push(`Ships on ${m.busiestDayName}s`);
  if (m.longestStreak > 0) traits.push(`${m.longestStreak}-day streak`);
  if (!traits.length) traits.push("Just getting started");
  return { title, tagline, traits };
}

export async function fetchWrapped(input: string, year: number): Promise<WrappedData> {
  const login = parseUsername(input);
  if (!login) throw new WrappedError("empty");

  // Profile + repos first (these define whether the user exists).
  const user = await ghJson<GhUser>(`/users/${encodeURIComponent(login)}`);
  const repos = await ghJson<GhRepo[]>(
    `/users/${encodeURIComponent(user.login)}/repos?per_page=100&sort=pushed`,
  );

  // Contribution calendar — core to the experience, but degrade gracefully.
  let days: CalendarDay[] = [];
  try {
    days = await fetchCalendar(user.login, year);
  } catch {
    days = [];
  }

  // ── repos → stars, top repo, leaderboard, languages ──
  const owned = repos.filter((r) => !r.fork);
  const totalStars = owned.reduce((s, r) => s + r.stargazers_count, 0);
  const byStars = [...owned].sort((a, b) => b.stargazers_count - a.stargazers_count);
  const topRepo = byStars[0]
    ? {
        name: byStars[0].name,
        stars: byStars[0].stargazers_count,
        language: byStars[0].language || "—",
      }
    : null;
  const repoBoard = byStars.slice(0, 5).map((r) => ({ name: r.name, stars: r.stargazers_count }));

  const langCount = new Map<string, number>();
  for (const r of owned) {
    if (r.language) langCount.set(r.language, (langCount.get(r.language) || 0) + 1);
  }
  const langEntries = [...langCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const langSum = langEntries.reduce((s, [, c]) => s + c, 0) || 1;
  const languages: Language[] = langEntries.map(([name, c], i) => ({
    name,
    pct: Math.round((c / langSum) * 100),
    color: LANG_COLORS[name] || FALLBACK_LANG_COLORS[i % FALLBACK_LANG_COLORS.length],
  }));
  // Nudge the largest segment so percentages read as 100%.
  if (languages.length) {
    const drift = 100 - languages.reduce((s, l) => s + l.pct, 0);
    languages[0].pct = Math.max(0, languages[0].pct + drift);
  }

  // ── calendar → totals, streak, day/month histograms ──
  const totalContributions = days.reduce((s, d) => s + d.count, 0);
  const activeDays = days.filter((d) => d.count > 0).length;

  const dayHistogram = [0, 0, 0, 0, 0, 0, 0];
  const monthHistogram = new Array(12).fill(0);
  let maxDayCount = 0;
  let maxDayDate = "";
  for (const d of days) {
    dayHistogram[dowMon(d.date)] += d.count;
    const dt = new Date(d.date + "T00:00:00");
    monthHistogram[dt.getMonth()] += d.count;
    if (d.count > maxDayCount) {
      maxDayCount = d.count;
      maxDayDate = `${MONTHS[dt.getMonth()]} ${dt.getDate()}`;
    }
  }
  const busiestDayIdx = dayHistogram.indexOf(Math.max(...dayHistogram));
  const busiestDayName = totalContributions > 0 ? DAY_FULL[busiestDayIdx] : "—";
  const topMonthIdx = monthHistogram.indexOf(Math.max(...monthHistogram));
  const topMonthName = totalContributions > 0 ? MONTHS_FULL[topMonthIdx] : "—";
  const topMonthCount = monthHistogram[topMonthIdx] || 0;

  // ── PRs / issues (best-effort) ──
  const range = `created:${year}-01-01..${year}-12-31`;
  const [prsMerged, prsOpened, issuesOpened] = await Promise.all([
    searchCount(`author:${user.login} type:pr is:merged ${range}`),
    searchCount(`author:${user.login} type:pr ${range}`),
    searchCount(`author:${user.login} type:issue ${range}`),
  ]);

  const archetype = deriveArchetype({
    totalContributions,
    longestStreak: longestStreak(days),
    dayHistogram,
    busiestDayName,
    topLang: languages[0]?.name,
    totalStars,
  });

  return {
    year,
    user: {
      name: user.name || user.login,
      login: user.login,
      avatarUrl: user.avatar_url,
      initials: initials(user.name || "", user.login),
    },
    totalContributions,
    activeDays,
    longestStreak: longestStreak(days),
    contributions: buildGrid(days),
    dayHistogram,
    busiestDayName,
    maxDayCount,
    maxDayDate,
    monthHistogram,
    topMonthName,
    topMonthCount,
    publicRepos: user.public_repos,
    totalStars,
    followers: user.followers,
    topRepo,
    repos: repoBoard,
    languages,
    prsMerged,
    prsOpened,
    issuesOpened,
    archetype,
  };
}
