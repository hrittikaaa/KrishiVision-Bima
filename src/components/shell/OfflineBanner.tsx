'use client';

import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { EASE } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { useDemo } from '@/store/demo';

/** Slides in while the officer is offline. Solid surface so the amber text stays AA-legible. */
export function OfflineBanner() {
  const online = useDemo((s) => s.online);
  const n = useDemo((s) => s.queue.length);
  const toggle = useDemo((s) => s.toggleOnline);
  const ok = useMotionOK();
  return (
    <AnimatePresence initial={false}>
      {!online && (
        <motion.div
          role="status"
          initial={ok ? { opacity: 0, y: -16 } : { opacity: 0 }} animate={{ opacity: 1, y: 0 }} exit={ok ? { opacity: 0, y: -16 } : { opacity: 0 }}
          transition={{ duration: ok ? 0.3 : 0, ease: EASE }}
          className="sticky top-14 z-30 mx-3 mt-2 flex items-center gap-3 rounded-[14px] border border-[#E8C77E] bg-[var(--amber-50)] px-3 py-2 text-[var(--amber-t)] shadow-[var(--sh-1)] lg:mx-0"
        >
          <Icon name="wifi-off" />
          <p className="min-w-0 flex-1 text-[13px] font-bold leading-snug">
            Offline · saved on this phone{n ? ` · ${n} item${n > 1 ? 's' : ''} waiting` : ''}
          </p>
          <Link href="/officer/sync/" className="btn btn-sm btn-amber">Queue</Link>
          <button type="button" className="btn btn-sm btn-amber" onClick={toggle}>Go online</button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
