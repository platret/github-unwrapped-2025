/* GitHub Unwrapped — small shared UI atoms */
import type { CSSProperties, ReactNode } from "react";

/** Big eyebrow label that sits above every slide's hero content. */
export function Eyebrow({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div className="eyebrow" style={style}>
      <span className="eyebrow-dot" />
      {children}
    </div>
  );
}

/** A stat "chip" used on summary-style slides. */
export function MiniStat({ k, v, accent }: { k: string; v: ReactNode; accent: string }) {
  return (
    <div className="mini-stat">
      <div className="mini-stat-v" style={{ color: accent }}>
        {v}
      </div>
      <div className="mini-stat-k">{k}</div>
    </div>
  );
}

/** Contribution heatmap — 53 weeks × 7 days, pop-in scale animation when active. */
export function ContribGrid({
  weeks,
  grid,
  active,
}: {
  weeks: number[][];
  grid: readonly string[];
  active: boolean;
}) {
  return (
    <div className={"contrib" + (active ? " on" : "")}>
      {weeks.map((days, wi) => (
        <div className="contrib-col" key={wi}>
          {days.map((lvl, di) => (
            <span
              key={di}
              className="contrib-cell"
              data-lvl={lvl}
              style={
                {
                  background: grid[lvl],
                  "--d": (wi + di) * 9 + "ms",
                } as CSSProperties
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}
