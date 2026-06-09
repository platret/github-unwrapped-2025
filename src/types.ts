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

export interface Repo {
  name: string;
  commits: number;
}

export interface Language {
  name: string;
  pct: number;
  color: string;
}

export interface Archetype {
  title: string;
  tagline: string;
  traits: string[];
  sharePct: number;
}

export interface WrappedData {
  year: number;
  user: { name: string; handle: string; initials: string };

  totalCommits: number;
  commitsRankPct: number;
  activeDays: number;
  longestStreak: number;

  linesAdded: number;
  linesRemoved: number;
  filesChanged: number;

  topRepo: { name: string; commits: number; stars: number; lang: string };
  repos: Repo[];

  languages: Language[];

  peakHour: number;
  hourHistogram: number[];
  busiestDayName: string;
  dayHistogram: number[];
  maxCommitsOneDay: number;
  maxCommitDate: string;

  pullRequests: number;
  reviews: number;
  issuesClosed: number;
  longestPRTitle: string;

  archetype: Archetype;

  /** 53 weeks × 7 days of intensities 0..4 */
  contributions: number[][];
}

export interface Tweaks {
  theme: ThemeKey;
  displayFont: string;
  autoplay: boolean;
  slideSeconds: number;
  handle: string;
  totalCommits: number;
}

/** Props every slide receives. */
export interface SlideProps {
  data: WrappedData;
  scheme: Scheme;
  theme: Theme;
  active: boolean;
  onReplay: () => void;
}
