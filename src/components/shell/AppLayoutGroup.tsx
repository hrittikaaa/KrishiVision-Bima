'use client';

import { LayoutGroup } from 'motion/react';
import type { ReactNode } from 'react';

/** Keeps shared-element (layoutId) transitions alive across route changes. */
export function AppLayoutGroup({ children }: { children: ReactNode }) {
  return <LayoutGroup id="kvb">{children}</LayoutGroup>;
}
