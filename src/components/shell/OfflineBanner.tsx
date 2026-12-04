'use client';

import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { EASE_DRAWER } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { useFmt, useT } from '@/i18n';
import { useDemo } from '@/store/demo';

/** Slides in while the officer is offline. Solid surface so the amber text stays AA-legible. */
export function OfflineBanner() {
  const online = useDemo((s) => s.online);
  const n = useDemo((s) => s.queue.length);
  const toggle = useDemo((s) => s.toggleOnline);
  const ok = useMotionOK();
  const t = useT();
  const f = useFmt();
  return (
    <AnimatePresence initial={false}>
      {!online && (
        <motion.div
          role="status"
          initial={ok ? { opacity: 0, y: -12, height: 0, marginTop: 0 } : { opacity: 0 }}
          animate={ok ? { opacity: 1, y: 0, height: 'auto', marginTop: 8 } : { opacity: 1 }}
          exit={ok ? { opacity: 0, y: -12, height: 0, marginTop: 0 } : { opacity: 0 }}
          transition={{ duration: ok ? 0.38 : 0, ease: EASE_DRAWER }}
          className="sticky top-0 z-30 mx-3 overflow-hidden rounded-[14px] border border-[#E8C77E] bg-[var(--amber-50)] text-[var(--amber-t)] shadow-[var(--sh-1)] lg:mx-0"
        >
          <div className="flex items-center gap-3 px-3 py-2">
            <Icon name="wifi-off" />
            <p className="min-w-0 flex-1 text-[13px] font-bold leading-snug">
              {t('Offline · saved on this phone')}{n ? ` · ${n > 1 ? t('{n} items waiting', { n: f.d(n) }) : t('{n} item waiting', { n: f.d(n) })}` : ''}
            </p>
            <Link href="/officer/sync/" className="btn btn-sm btn-amber">{t('Queue')}</Link>
            <button type="button" className="btn btn-sm btn-amber" onClick={toggle}>{t('Go online')}</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
