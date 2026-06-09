/* GitHub Unwrapped — shared hooks & formatters */
import { useEffect, useState } from "react";

/**
 * Count from 0 → target with an ease-out, re-triggered each time `active` flips on.
 * Safety net: if the animation clock is frozen (inactive tab, print, PDF export)
 * RAF never fires — a timer guarantees the final number always lands.
 */
export function useCountUp(
  target: number,
  active: boolean,
  { duration = 1400, delay = 0 }: { duration?: number; delay?: number } = {},
): number {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) {
      setVal(0);
      return;
    }
    let raf = 0;
    let start: number | null = null;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const tick = (now: number) => {
      if (start == null) start = now;
      const t = Math.min(1, (now - start - delay) / duration);
      setVal(t < 0 ? 0 : ease(t) * target);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setVal(target);
    };
    raf = requestAnimationFrame(tick);
    const safety = setTimeout(() => setVal(target), duration + delay + 120);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(safety);
    };
  }, [active, target, duration, delay]);
  return val;
}

export const fmt = (n: number): string => Math.round(n).toLocaleString("en-US");

export const fmtK = (n: number): string => {
  n = Math.round(n);
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k";
  return String(n);
};

/** hour 0-23 → "11 PM" */
export function hourLabel(h: number): string {
  const ampm = h < 12 ? "AM" : "PM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr} ${ampm}`;
}
