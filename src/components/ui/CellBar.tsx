import type { ReactNode } from 'react';

interface CellBarProps {
  /** Bar length as a share of `max` (0 to max). */
  value: number;
  max?: number;
  /** What to print next to the bar. Defaults to the rounded percentage. */
  label?: ReactNode;
  /** Fill colour for the bar; defaults to the leaf green. */
  color?: string;
  /** Emphasise the largest value in a column: gradient fill with a soft glow. */
  strong?: boolean;
  /** Accessible description, e.g. "Sunamganj holds 46% of the book". */
  title?: string;
}

/** A table cell value with a growing bar beside it. Row stagger comes from the row's --i, set by the table styles. */
export function CellBar({ value, max = 100, label, color, strong, title }: CellBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <span className="cellbar" data-strong={strong ? '' : undefined} title={title}>
      <span className="bar bar-s" aria-hidden="true">
        <i style={{ width: `${pct}%`, ...(color ? { background: color } : {}) }} />
      </span>
      <b className="num">{label ?? `${Math.round(pct)}%`}</b>
    </span>
  );
}
