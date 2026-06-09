# GitHub Unwrapped 2025

A **Spotify-Wrapped-style year in review for your git commits** — a full-screen,
auto-advancing story of one developer's 2025 on GitHub. Built as a hi-fi,
heavily-animated desktop web experience.

> Recreated as a production React app from a Claude Design handoff bundle.

## ✨ What's inside

Eleven full-screen story slides, each a bold color block in the Spotify-Wrapped
tradition:

1. **Intro** — your year in commits
2. **Total commits** — count-up to the headline number, percentile + per-day rate
3. **Streak & contribution grid** — a 53×7 GitHub heatmap that pops in cell-by-cell
4. **Lines of code** — added vs removed, net delta, files touched
5. **Top repository** — your home base + a ranked repo leaderboard
6. **Languages** — a stacked language bar with legend
7. **Night owl** — a 24-hour commit histogram with the peak hour highlighted
8. **Busiest day** — day-of-week bars + your single-day record
9. **Beyond commits** — PRs merged, reviews left, issues closed
10. **Developer archetype** — your 2025 type, traits, and rarity
11. **Shareable poster** — a summary card to wrap it all up

## 🎮 How to use it

- **Click** the right two-thirds to advance, the left third to go back
- **`→` / `Space`** next · **`←`** previous · **`P`** pause/play
- **Auto-play** advances slides on a per-slide timer (pauses when the tab is hidden)
- The **progress bars** at the top are clickable — jump to any slide
- The **⚙ gear** (bottom-right) opens the **Tweaks** panel:
  - **Palette** — Green (Contribution) · Synthwave · Sunset
  - **Display font** — Bricolage · Space Grotesk · Archivo · Syne
  - **Auto-play** toggle and **seconds / slide**
  - Edit your **handle** and **commit** count live

## 🛠 Tech

- **Vite + React 18 + TypeScript**
- Zero runtime UI dependencies — pure CSS for layout, animation, and theming
- Fonts via Google Fonts (Bricolage Grotesque, Space Grotesk, Archivo, Syne, JetBrains Mono)
- Deterministic mock data (seeded PRNG) so the contribution grid is stable across reloads

### Design notes carried over from the prototype

- Animations use **transition / keyframe end-states that are visible by default**,
  so a stalled animation clock (inactive tab, print, PDF export) never leaves a
  blank slide.
- Count-ups have a **timer safety net** so the final number always lands even if
  `requestAnimationFrame` never fires.
- Only the **active slide is mounted** (keyed remount) — this re-triggers the
  entrance + count-ups cleanly and avoids stacked opacity cross-fades that can
  freeze mid-flight.

## 🚀 Local development

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build → dist/
npm run preview  # serve the production build locally
```

## 📦 Deploy

The app is a static SPA. On **Vercel** it deploys with zero config (the Vite
preset builds `npm run build` → `dist/`). A `vercel.json` is included with an
SPA rewrite.

```bash
vercel        # preview deployment
vercel --prod # production
```

## 🗂 Project structure

```
src/
  main.tsx          # entry point
  App.tsx           # story engine: navigation, autoplay, keyboard, Tweaks wiring
  slides.tsx        # the eleven slide components
  data.ts           # mock data + 3 theme palettes (11 per-slide color schemes each)
  hooks.ts          # useCountUp + number/time formatters
  types.ts          # shared types
  styles.css        # the full design system
  TweaksPanel.tsx   # floating settings panel + form controls
  components/
    atoms.tsx       # Eyebrow, MiniStat, ContribGrid
```

## 🙏 Credits

Designed in [Claude Design](https://claude.ai/design) and implemented with
[Claude Code](https://claude.com/claude-code). The data is fictional —
"Maya Render" is a stand-in; swap in your own numbers via the Tweaks panel.
