'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';
import { EASE_OUT } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { Glass } from './Glass';
import { Icon, type IconName } from './Icon';

const KIND: Record<'ok' | 'warn' | 'ai', { icon: IconName; color: string; label: string }> = {
  ok: { icon: 'check-circle', color: '#9EEBB0', label: 'Done' },
  warn: { icon: 'alert', color: '#F3C969', label: 'Notice' },
  ai: { icon: 'cpu', color: '#7FD3EE', label: 'AI update' },
};

/** Spring-in toast fed by the demo store. Sits above the mobile bottom nav, bottom-right on desktop. */
export function Toast() {
  const toast = useDemo((s) => s.toast);
  const { t, f } = useI18n();
  // placeholders: names and labels are translated, numbers get the language's digits
  const params = toast?.p && Object.fromEntries(Object.entries(toast.p).map(([k, v]) => [k, typeof v === 'number' ? f.d(v) : t(v)]));
  const ok = useMotionOK();
  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[148px] z-[70] flex justify-center lg:inset-x-auto lg:bottom-24 lg:right-6 lg:justify-end" role="status" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="pointer-events-auto w-full max-w-[440px]"
            initial={ok ? { opacity: 0, y: 24, scale: 0.96 } : { opacity: 0 }}
            animate={ok ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1 }}
            exit={ok ? { opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.18, ease: EASE_OUT } } : { opacity: 0 }}
            transition={ok ? { type: 'spring', stiffness: 420, damping: 30 } : { duration: 0 }}
          >
            <Glass variant="dark" className="flex items-start gap-3 px-4 py-3" style={{ ['--lg-r' as string]: '16px' }}>
              <span style={{ color: KIND[toast.k].color }} className="mt-0.5 flex-none">
                <Icon name={KIND[toast.k].icon} title={t(KIND[toast.k].label)} />
              </span>
              <p className="text-[13.5px] font-semibold leading-snug">{t(toast.m, params)}</p>
            </Glass>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
