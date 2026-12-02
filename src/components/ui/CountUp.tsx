'use client';

import { useEffect, useRef } from 'react';
import { countUpValue } from '@/lib/motion';
import { num } from '@/lib/format';
import { useMotionOK } from '@/lib/useMotionOK';

interface CountUpProps {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  className?: string;
}

const defaultFormat = (n: number) => num(Math.round(n));

/** KPI count-up. Server/first paint shows the final value; under reduced motion it never animates. */
export function CountUp({ value, format = defaultFormat, duration = 900, className }: CountUpProps) {
  const ok = useMotionOK();
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!ok) {
      el.textContent = format(value);
      prev.current = value;
      return;
    }
    const from = prev.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = (now - t0) / duration;
      el.textContent = format(countUpValue(from, value, t));
      if (t < 1) raf = requestAnimationFrame(tick);
      else prev.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, ok, duration]);

  return (
    <span ref={ref} className={`num ${className ?? ''}`} suppressHydrationWarning>
      {format(value)}
    </span>
  );
}
