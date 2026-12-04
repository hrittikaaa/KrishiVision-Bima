'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useT } from '@/i18n';
import { EASE_DRAWER, EASE_OUT } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { Glass } from './Glass';
import { Icon } from './Icon';

type Placement = 'center' | 'bottom' | 'right';

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  title: string;
  placement: Placement;
  children: ReactNode;
  className?: string;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** Shared dialog behaviour: scrim, Escape to close, focus trap, focus restore, scroll lock. */
export function Overlay({ open, onClose, title, placement, children, className }: OverlayProps) {
  const ok = useMotionOK();
  const t = useT();
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const raf = requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey);
      html.style.overflow = prevOverflow;
      previous?.focus?.();
    };
  }, [open]);

  const from = placement === 'bottom' ? { y: '100%' } : placement === 'right' ? { x: '100%' } : { y: 12, scale: 0.97 };
  const wrap: Record<Placement, string> = {
    center: 'items-center justify-center p-4',
    bottom: 'items-end justify-center',
    right: 'items-stretch justify-end',
  };
  const size: Record<Placement, string> = {
    center: 'w-full max-w-[520px] max-h-[88vh]',
    bottom: 'w-full max-w-[640px] max-h-[86vh] rounded-b-none',
    right: 'w-full max-w-[460px] h-full rounded-r-none',
  };

  return (
    <AnimatePresence>
      {open && (
        <div className={`fixed inset-0 z-[60] flex ${wrap[placement]}`}>
          <motion.div
            className="absolute inset-0 bg-[rgba(12,24,20,0.42)] backdrop-blur-[3px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: ok ? 0.2 : 0, ease: EASE_OUT } }} transition={{ duration: ok ? 0.3 : 0, ease: EASE_OUT }}
            onClick={onClose} aria-hidden
          />
          <motion.div
            ref={panel}
            role="dialog" aria-modal="true" aria-labelledby={titleId}
            className={`relative flex flex-col ${size[placement]}`}
            initial={ok ? { opacity: 0, ...from } : { opacity: 0 }}
            animate={ok ? { opacity: 1, x: 0, y: 0, scale: 1 } : { opacity: 1 }}
            exit={ok ? { opacity: 0, ...from, transition: { duration: placement === 'center' ? 0.18 : 0.26, ease: EASE_OUT } } : { opacity: 0 }}
            transition={ok ? { duration: placement === 'center' ? 0.3 : 0.42, ease: placement === 'center' ? EASE_OUT : EASE_DRAWER } : { duration: 0 }}
            drag={placement === 'bottom' && ok ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 600) onClose(); }}
          >
            <Glass className={`flex min-h-0 flex-1 flex-col ${className ?? ''}`} style={{ ['--lg-r' as string]: placement === 'bottom' ? '24px 24px 0 0' : placement === 'right' ? '24px 0 0 24px' : '24px' }}>
              <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-4">
                {placement === 'bottom' && <span className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-[rgba(20,32,43,0.2)]" aria-hidden />}
                <h2 id={titleId} className="h3">{title}</h2>
                <button type="button" className="icon-btn" aria-label={t('Close')} onClick={onClose}><Icon name="x" /></button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
            </Glass>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Modal(props: Omit<OverlayProps, 'placement'>) {
  return <Overlay {...props} placement="center" />;
}
