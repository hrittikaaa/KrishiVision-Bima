'use client';

import { useState } from 'react';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { guideFor } from '@/lib/derive';
import { LOGO } from '@/data/images';
import { useDemo } from '@/store/demo';
import { OnlineToggle, ResetButton } from './DemoControls';
import { GuideInline, GuidePanel } from './GuidePanel';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';

/** Sticky demo chrome: workspace switcher, guided-demo step, online/offline switch, reset. */
export function DemoBar() {
  const [open, setOpen] = useState(false);
  const stage = useDemo((s) => s.stage);
  const online = useDemo((s) => s.online);
  const g = guideFor(stage, online);
  return (
    <>
      <Glass variant="dark" className="lg-solid sticky top-0 z-50 w-full" style={{ ['--lg-r' as string]: '0px' }}>
        <div className="mx-auto flex min-h-14 w-full max-w-[1760px] items-center gap-2 px-2 py-1 md:gap-3 md:px-4">
          <img src={LOGO} alt="KrishiVision Bima" width={28} height={28} className="hidden flex-none md:block" />
          <WorkspaceSwitcher />
          <div className="hidden min-w-0 flex-1 px-2 lg:block"><GuideInline onOpen={() => setOpen(true)} /></div>
          <div className="ml-auto flex items-center gap-1.5">
            <button type="button" className="dchip !min-h-11 lg:hidden" onClick={() => setOpen(true)} aria-label={`Guided demo, step ${g.step}. Open`}>
              <Icon name="route" size="s" /><span>{g.step.replace(' of ', '/')}</span>
            </button>
            <OnlineToggle className="hidden !min-h-11 md:inline-flex" />
            <ResetButton className="hidden !min-h-11 md:inline-flex" />
          </div>
        </div>
      </Glass>
      <Sheet open={open} onClose={() => setOpen(false)} title="Guided demo" side="bottom">
        <GuidePanel onDone={() => setOpen(false)} />
      </Sheet>
    </>
  );
}
