'use client';

import { motion } from 'motion/react';
import { useRef, type ElementType, type HTMLAttributes, type ReactNode } from 'react';

export type GlassVariant = 'light' | 'dark' | 'forest';

interface GlassProps extends HTMLAttributes<HTMLElement> {
  variant?: GlassVariant;
  /** Adds the hover/press lift and the pointer-following glow (desktop only). */
  interactive?: boolean;
  as?: ElementType;
  /** Shared-element id: this surface morphs into the matching one on the next route. */
  layoutId?: string;
  children?: ReactNode;
}

const VARIANT: Record<GlassVariant, string> = { light: '', dark: 'lg-dark', forest: 'lg-forest' };

export function Glass({ variant = 'light', interactive = false, as, layoutId, className, children, onPointerMove, ...rest }: GlassProps) {
  const Tag: ElementType = layoutId ? motion.div : as ?? 'div';
  const shared = layoutId ? { layoutId } : {};
  const glow = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  const move = (e: React.PointerEvent<HTMLElement>) => {
    onPointerMove?.(e);
    if (!interactive || e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      if (glow.current) glow.current.style.transform = `translate3d(${clientX - r.left}px, ${clientY - r.top}px, 0)`;
    });
  };

  return (
    <Tag className={['lg', VARIANT[variant], interactive ? 'lg-i' : '', className ?? ''].filter(Boolean).join(' ')} onPointerMove={move} {...shared} {...rest}>
      {interactive && (
        <span className="lg-glowwrap" aria-hidden>
          <span className="lg-glow" ref={glow} />
        </span>
      )}
      {children}
    </Tag>
  );
}
