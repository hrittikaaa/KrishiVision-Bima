'use client';

import type { ReactNode } from 'react';
import { Overlay } from './Modal';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** 'bottom' on phones (swipe down to dismiss), 'right' as a drawer on desktop. */
  side?: 'bottom' | 'right';
  children: ReactNode;
  className?: string;
}

export function Sheet({ side = 'bottom', ...props }: SheetProps) {
  return <Overlay {...props} placement={side} />;
}
