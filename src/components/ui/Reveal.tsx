'use client';

import { motion } from 'motion/react';
import type { ElementType, ReactNode } from 'react';
import { EASE } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';

interface RevealProps {
  /** Position in a list; drives the stagger (50 ms each). */
  index?: number;
  className?: string;
  as?: 'div' | 'li' | 'section' | 'article' | 'tr';
  children?: ReactNode;
}

/** Staggered entrance: opacity + 10 px translate, brand ease. Plain element under reduced motion. */
export function Reveal({ index = 0, className, as = 'div', children }: RevealProps) {
  const ok = useMotionOK();
  if (!ok) {
    const Tag = as as ElementType;
    return <Tag className={className}>{children}</Tag>;
  }
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: Math.min(index, 12) * 0.05 }}>
      {children}
    </M>
  );
}
