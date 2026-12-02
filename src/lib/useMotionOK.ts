'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(cb: () => void) {
  const m = window.matchMedia(QUERY);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
}

/**
 * False when the user prefers reduced motion; every animation must check this.
 * The server snapshot is "motion OK" so hydration matches; the client re-renders right after if the user opted out.
 */
export function useMotionOK(): boolean {
  const reduce = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
  return !reduce;
}
