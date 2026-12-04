'use client';

import { motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { guideFor, stepLabel } from '@/lib/derive';
import { useI18n } from '@/i18n';
import { SPRING_PILL } from '@/lib/motion';
import { OFFICER_IMMERSIVE } from '@/lib/nav';
import { useMotionOK } from '@/lib/useMotionOK';
import { useDemo } from '@/store/demo';
import { GuidePanel } from './GuidePanel';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';

/**
 * Demo controls live behind a floating button instead of a permanent bar:
 * workspace switcher, guided-demo step, online/offline switch and reset.
 */
export function DemoLauncher() {
  const ok = useMotionOK();
  const [open, setOpen] = useState(false);
  const stage = useDemo((s) => s.stage);
  const online = useDemo((s) => s.online);
  const g = guideFor(stage, online);
  const i18n = useI18n();
  const { t } = i18n;
  const path = usePathname();
  // Full-screen officer tools (camera, plot map) own the bottom edge, so the launcher shrinks to an icon on the left.
  const compact = OFFICER_IMMERSIVE.includes(path.endsWith('/') ? path : `${path}/`);
  return (
    <>
      <motion.button
        type="button"
        layout={ok ? 'position' : false}
        transition={SPRING_PILL}
        initial={ok ? { opacity: 0, scale: 0.85 } : false} animate={{ opacity: 1, scale: 1 }} whileTap={ok ? { scale: 0.95 } : undefined}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={t('Demo controls. Guided demo step {step}', { step: stepLabel(g.step, i18n) })}
        className={`fixed z-50 flex min-h-12 items-center gap-2 rounded-full bg-[var(--forest)] text-[13px] font-bold text-white shadow-[0_10px_24px_-8px_rgba(31,77,58,0.7)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${compact ? 'left-3 top-1/2 -translate-y-1/2 justify-center px-3.5 lg:bottom-6 lg:left-auto lg:right-6 lg:top-auto lg:translate-y-0 lg:px-4' : 'bottom-[88px] right-3 pl-3.5 pr-4 lg:bottom-6 lg:right-6'}`}
      >
        <Icon name="route" size="s" />
        <span className={compact ? 'sr-only lg:not-sr-only' : ''}>{t('Demo {step}', { step: g.step === 'end' ? t('end') : i18n.f.d(g.step.replace(' of ', '/')) })}</span>
        {!online && <span className="h-2 w-2 rounded-full bg-[var(--amber)]" aria-hidden />}
      </motion.button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t('Demo controls')} side="bottom">
        <div className="flex flex-col gap-4">
          <div>
            <p className="label mb-2">{t('Switch workspace')}</p>
            <WorkspaceSwitcher onNavigate={() => setOpen(false)} />
          </div>
          <GuidePanel onDone={() => setOpen(false)} />
        </div>
      </Sheet>
    </>
  );
}
