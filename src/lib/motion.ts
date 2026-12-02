/** Brand ease, identical to --ease in kvb.css. */
export const EASE = [0.2, 0.8, 0.2, 1] as const;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Eased interpolation for count-ups. Returns `to` at once when motion is reduced. */
export function countUpValue(from: number, to: number, t01: number, reduced = false): number {
  if (reduced || t01 >= 1) return to;
  if (t01 <= 0) return from;
  return from + (to - from) * easeOutCubic(t01);
}
