/** Brand ease, identical to --ease in kvb.css. */
export const EASE = [0.2, 0.8, 0.2, 1] as const;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Eased interpolation for count-ups. Returns `to` at once when motion is reduced. */
export function countUpValue(from: number, to: number, t01: number, reduced = false): number {
  if (reduced || t01 >= 1) return to;
  if (t01 <= 0) return from;
  return from + (to - from) * easeOutCubic(t01);
}

/** Strong ease-out for entrances and exits. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
/** iOS-like drawer curve: sidebars, sheets, anything sliding in from an edge. */
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
/** Layout-follow spring for sliding indicators (active nav pill). Gentle, no visible bounce. */
export const SPRING_PILL = { type: 'spring', stiffness: 520, damping: 40, mass: 0.9 } as const;
