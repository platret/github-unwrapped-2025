/* GitHub Unwrapped 2025 — design tokens (themes) + language color reference.
   No user data lives here; everything about a person is fetched live in github.ts. */
import type { Theme, ThemeKey } from "./types";

// ── Theme tokens. Each theme is an ordered list of 11 per-slide color schemes.
// A scheme = { bg, ink, accent, soft }.  Keeps every slide a bold color block
// (Spotify-Wrapped style) while the Tweaks panel swaps the whole set at once.
export const WRAPPED_THEMES: Record<ThemeKey, Theme> = {
  github: {
    label: "Contribution",
    grid: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"], // heatmap 0..4
    schemes: [
      { bg: "#0d1117", ink: "#e6edf3", accent: "#39d353", soft: "rgba(57,211,83,.16)" }, // 0 intro
      { bg: "#39d353", ink: "#052e16", accent: "#0d1117", soft: "rgba(5,46,22,.12)" }, // 1 contributions
      { bg: "#0d1117", ink: "#e6edf3", accent: "#39d353", soft: "rgba(57,211,83,.14)" }, // 2 streak/grid
      { bg: "#a371f7", ink: "#1d0a3d", accent: "#fef9c3", soft: "rgba(29,10,61,.14)" }, // 3 stars/repos
      { bg: "#0d1117", ink: "#e6edf3", accent: "#58a6ff", soft: "rgba(88,166,255,.16)" }, // 4 top repo
      { bg: "#58a6ff", ink: "#06223f", accent: "#0d1117", soft: "rgba(6,34,63,.13)" }, // 5 languages
      { bg: "#0d1117", ink: "#ffa657", accent: "#ffd33d", soft: "rgba(255,166,87,.14)" }, // 6 active month
      { bg: "#f778ba", ink: "#410523", accent: "#fff", soft: "rgba(65,5,35,.13)" }, // 7 busiest day
      { bg: "#0d1117", ink: "#e6edf3", accent: "#39d353", soft: "rgba(57,211,83,.14)" }, // 8 prs/issues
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

// GitHub Linguist colors for common languages (reference metadata, not user data).
// Anything not listed falls back to a palette below.
export const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  Java: "#b07219",
  C: "#555555",
  "C++": "#f34b7d",
  "C#": "#178600",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  SCSS: "#c6538c",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  "Jupyter Notebook": "#DA5B0B",
  Scala: "#c22d40",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
  Lua: "#000080",
  Perl: "#0298c3",
  R: "#198CE7",
  "Objective-C": "#438eff",
  Clojure: "#db5855",
  Erlang: "#B83998",
  OCaml: "#3be133",
  Zig: "#ec915c",
  Nix: "#7e7eff",
  Solidity: "#AA6746",
  Vim: "#199f4b",
  "Vim Script": "#199f4b",
  Makefile: "#427819",
  Dockerfile: "#384d54",
  TeX: "#3D6117",
  Markdown: "#083fa1",
  Astro: "#ff5a03",
  PowerShell: "#012456",
  Assembly: "#6E4C13",
};

export const FALLBACK_LANG_COLORS = ["#8b949e", "#6e7681", "#a371f7", "#58a6ff", "#3fb950"];
