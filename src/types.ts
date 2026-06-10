/* Shared types for GitHub Unwrapped 2025 */

export interface Scheme {
  bg: string;
  ink: string;
  accent: string;
  soft: string;
}

export interface Theme {
  label: string;
  /** heatmap intensities 0..4 */
  grid: [string, string, string, string, string];
  /** one color scheme per slide */
  schemes: Scheme[];
}

export type ThemeKey = "github" | "synthwave" | "sunset";

export interface Language {
  name: string;
  pct: number;
  color: string;
}

export interface Archetype {
  title: string;
  tagline: string;
  traits: string[];
}

/** Everything is derived live from a GitHub profile — no mock, no database. */
export interface WrappedData {
  year: number;
  user: { name: string; login: string; avatarUrl: string; initials: string };

  // ── contribution calendar (from the public contributions API) ──
  totalContributions: number;
  activeDays: number;
  longestStreak: number;
  /** weeks × 7 days of intensities 0..4, GitHub-aligned (rows Sun..Sat) */
  contributions: number[][];
  /** commits per weekday, Mon..Sun */
  dayHistogram: number[];
  busiestDayName: string;
  maxDayCount: number;
  maxDayDate: string;
  /** contributions per calendar month, Jan..Dec */
  monthHistogram: number[];
  topMonthName: string;
  topMonthCount: number;

  // ── repositories (from the REST API) ──
  publicRepos: number;
  totalStars: number;
  followers: number;
  topRepo: { name: string; stars: number; language: string } | null;
  repos: { name: string; stars: number }[];
  languages: Language[];

  // ── pull requests / issues (best-effort via the search API; null if unavailable) ──
  prsMerged: number | null;
  prsOpened: number | null;
  issuesOpened: number | null;

  // ── derived from the metrics above ──
  archetype: Archetype;
}

export interface Tweaks {
  theme: ThemeKey;
  displayFont: string;
  autoplay: boolean;
  slideSeconds: number;
}

/** Props every slide receives. */
export interface SlideProps {
  data: WrappedData;
  scheme: Scheme;
  theme: Theme;
  active: boolean;
  onReplay: () => void;
  onHome: () => void;
}
