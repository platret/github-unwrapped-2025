/* GitHub Unwrapped 2025 — mock data + theme tokens */
import type { Theme, ThemeKey, WrappedData } from "./types";

// ── deterministic PRNG so the contribution grid is stable across reloads ──
function mulberry32(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Build a 53-week × 7-day contribution grid (GitHub-style intensities 0..4)
function buildContributions(): number[][] {
  const rnd = mulberry32(20250609);
  const weeks: number[][] = [];
  let dayIndex = 0;
  // a 47-day streak somewhere in the back half of the year
  const streakStart = 31 * 7 + 2; // around early Aug
  const streakLen = 47;
  for (let w = 0; w < 53; w++) {
    const days: number[] = [];
    for (let d = 0; d < 7; d++) {
      const inStreak = dayIndex >= streakStart && dayIndex < streakStart + streakLen;
      let lvl: number;
      if (inStreak) {
        lvl = 3 + (rnd() > 0.45 ? 1 : 0); // heavy during streak
      } else {
        const r = rnd();
        // weekends quieter
        const weekend = d === 0 || d === 6;
        if (r < (weekend ? 0.55 : 0.28)) lvl = 0;
        else if (r < (weekend ? 0.78 : 0.55)) lvl = 1;
        else if (r < 0.82) lvl = 2;
        else if (r < 0.94) lvl = 3;
        else lvl = 4;
      }
      days.push(lvl);
      dayIndex++;
    }
    weeks.push(days);
  }
  return weeks;
}

// 24-hour commit histogram — night owl, peak at 23:00
const hourHistogram = [
  38, 22, 11, 4, 2, 1, 3, 9, 24, 52, 71, 83, 66, 49, 58, 74, 96, 88, 70, 92, 134, 168,
  201, 156,
];
const dayHistogram = [
  // Mon..Sun, commits
  512, 498, 561, 488, 401, 214, 173,
];

export const WRAPPED_DATA: WrappedData = {
  year: 2025,
  user: { name: "Maya Render", handle: "maya-dev", initials: "MR" },

  totalCommits: 2847,
  commitsRankPct: 2, // top 2% of devs
  activeDays: 263,
  longestStreak: 47,

  linesAdded: 184206,
  linesRemoved: 97331,
  filesChanged: 12480,

  topRepo: { name: "aurora-engine", commits: 612, stars: 1840, lang: "TypeScript" },
  repos: [
    { name: "aurora-engine", commits: 612 },
    { name: "maya-dev/dotfiles", commits: 388 },
    { name: "frostbyte/ui-kit", commits: 301 },
    { name: "aurora-docs", commits: 214 },
    { name: "side-quest/raycaster", commits: 167 },
  ],

  languages: [
    { name: "TypeScript", pct: 64, color: "#3178c6" },
    { name: "Rust", pct: 18, color: "#dea584" },
    { name: "Python", pct: 11, color: "#ffd343" },
    { name: "Go", pct: 5, color: "#00add8" },
    { name: "Shell", pct: 2, color: "#89e051" },
  ],

  peakHour: 23, // 11pm
  hourHistogram,
  busiestDayName: "Wednesday",
  dayHistogram,
  maxCommitsOneDay: 38,
  maxCommitDate: "Mar 14",

  pullRequests: 318,
  reviews: 1204,
  issuesClosed: 421,
  longestPRTitle: "refactor(core): collapse the render graph into a single pass",

  archetype: {
    title: "The Night-Shift Architect",
    tagline: "You build the foundations while the world sleeps.",
    traits: ["Refactor-happy", "Nocturnal", "Ships on Wednesdays"],
    sharePct: 4,
  },

  contributions: buildContributions(),
};

// ── Theme tokens. Each theme is an ordered list of 11 per-slide color schemes.
// A scheme = { bg, ink, accent, soft }.  Keeps every slide a bold color block
// (Spotify-Wrapped style) while the Tweaks panel swaps the whole set at once.
export const WRAPPED_THEMES: Record<ThemeKey, Theme> = {
  github: {
    label: "Contribution",
    grid: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"], // heatmap 0..4
    schemes: [
      { bg: "#0d1117", ink: "#e6edf3", accent: "#39d353", soft: "rgba(57,211,83,.16)" }, // 0 intro
      { bg: "#39d353", ink: "#052e16", accent: "#0d1117", soft: "rgba(5,46,22,.12)" }, // 1 commits
      { bg: "#0d1117", ink: "#e6edf3", accent: "#39d353", soft: "rgba(57,211,83,.14)" }, // 2 streak/grid
      { bg: "#a371f7", ink: "#1d0a3d", accent: "#fef9c3", soft: "rgba(29,10,61,.14)" }, // 3 lines
      { bg: "#0d1117", ink: "#e6edf3", accent: "#58a6ff", soft: "rgba(88,166,255,.16)" }, // 4 top repo
      { bg: "#58a6ff", ink: "#06223f", accent: "#0d1117", soft: "rgba(6,34,63,.13)" }, // 5 languages
      { bg: "#0d1117", ink: "#ffa657", accent: "#ffd33d", soft: "rgba(255,166,87,.14)" }, // 6 night owl
      { bg: "#f778ba", ink: "#410523", accent: "#fff", soft: "rgba(65,5,35,.13)" }, // 7 busiest day
      { bg: "#0d1117", ink: "#e6edf3", accent: "#39d353", soft: "rgba(57,211,83,.14)" }, // 8 reviews
      { bg: "#39d353", ink: "#052e16", accent: "#0d1117", soft: "rgba(5,46,22,.12)" }, // 9 archetype
      { bg: "#0d1117", ink: "#e6edf3", accent: "#39d353", soft: "rgba(57,211,83,.16)" }, // 10 poster
    ],
  },
  synthwave: {
    label: "Synthwave",
    grid: ["#1b1135", "#3d2a72", "#7b3ff2", "#c026d3", "#f0abfc"],
    schemes: [
      { bg: "#160d2e", ink: "#f5e9ff", accent: "#f0abfc", soft: "rgba(240,171,252,.16)" },
      { bg: "#f72585", ink: "#2a0316", accent: "#4cc9f0", soft: "rgba(42,3,22,.13)" },
      { bg: "#160d2e", ink: "#f5e9ff", accent: "#b5179e", soft: "rgba(181,23,158,.18)" },
      { bg: "#4cc9f0", ink: "#05222e", accent: "#160d2e", soft: "rgba(5,34,46,.12)" },
      { bg: "#160d2e", ink: "#f5e9ff", accent: "#ffd60a", soft: "rgba(255,214,10,.16)" },
      { bg: "#7b3ff2", ink: "#f5e9ff", accent: "#4cc9f0", soft: "rgba(76,201,240,.2)" },
      { bg: "#160d2e", ink: "#ffd60a", accent: "#f72585", soft: "rgba(255,214,10,.14)" },
      { bg: "#f72585", ink: "#2a0316", accent: "#4cc9f0", soft: "rgba(42,3,22,.13)" },
      { bg: "#160d2e", ink: "#f5e9ff", accent: "#f0abfc", soft: "rgba(240,171,252,.16)" },
      { bg: "#b5179e", ink: "#ffe9fb", accent: "#ffd60a", soft: "rgba(255,214,10,.18)" },
      { bg: "#160d2e", ink: "#f5e9ff", accent: "#f0abfc", soft: "rgba(240,171,252,.16)" },
    ],
  },
  sunset: {
    label: "Sunset",
    grid: ["#2a1407", "#7c2d12", "#c2410c", "#f97316", "#fbbf24"],
    schemes: [
      { bg: "#1a0f08", ink: "#fff1e6", accent: "#fb923c", soft: "rgba(251,146,60,.16)" },
      { bg: "#fb923c", ink: "#3d1605", accent: "#1a0f08", soft: "rgba(61,22,5,.13)" },
      { bg: "#1a0f08", ink: "#fff1e6", accent: "#f97316", soft: "rgba(249,115,22,.16)" },
      { bg: "#e11d48", ink: "#fff1f2", accent: "#fbbf24", soft: "rgba(251,191,36,.18)" },
      { bg: "#1a0f08", ink: "#fff1e6", accent: "#fbbf24", soft: "rgba(251,191,36,.16)" },
      { bg: "#fbbf24", ink: "#3a2606", accent: "#1a0f08", soft: "rgba(58,38,6,.12)" },
      { bg: "#1a0f08", ink: "#fbbf24", accent: "#fb923c", soft: "rgba(251,191,36,.14)" },
      { bg: "#e11d48", ink: "#fff1f2", accent: "#fbbf24", soft: "rgba(251,191,36,.16)" },
      { bg: "#1a0f08", ink: "#fff1e6", accent: "#fb923c", soft: "rgba(251,146,60,.16)" },
      { bg: "#fb923c", ink: "#3d1605", accent: "#1a0f08", soft: "rgba(61,22,5,.13)" },
      { bg: "#1a0f08", ink: "#fff1e6", accent: "#fb923c", soft: "rgba(251,146,60,.16)" },
    ],
  },
};
