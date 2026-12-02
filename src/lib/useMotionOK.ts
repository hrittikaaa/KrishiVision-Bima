'use client';

import { useReducedMotion } from 'motion/react';

/** False when the user prefers reduced motion; every animation must check this. */
export function useMotionOK(): boolean {
  return !useReducedMotion();
}
