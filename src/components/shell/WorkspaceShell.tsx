'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { OFFICER_IMMERSIVE } from '@/lib/nav';
import type { Workspace } from '@/lib/types';
import { BottomNav } from './BottomNav';
import { OfflineBanner } from './OfflineBanner';
import { SideRail } from './SideRail';
import { TopBar } from './TopBar';
import { WorkspaceHeader } from './WorkspaceHeader';

/**
 * Per-workspace chrome, identical on desktop for all four workspaces:
 * sidebar rail on the left, header + page on the right.
 * Officer/Farmer keep their phone top bar below lg; every workspace gets the bottom nav below lg.
 */
export function WorkspaceShell({ ws, children }: { ws: Workspace; children: ReactNode }) {
  const pathname = usePathname();
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const immersive = ws === 'officer' && OFFICER_IMMERSIVE.includes(path);
  const mobileFirst = ws === 'officer' || ws === 'farmer';
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)]">
      <SideRail ws={ws} />
      <div className="flex min-w-0 flex-1 flex-col">
        {mobileFirst && <TopBar ws={ws as 'officer' | 'farmer'} />}
        <WorkspaceHeader ws={ws} desktopOnly={mobileFirst} />
        <main id="main" className={`min-w-0 flex-1 ${immersive ? 'pb-0 lg:pb-8' : 'pb-28 lg:pb-8'}`}>
          {ws === 'officer' && <OfflineBanner />}
          {children}
        </main>
      </div>
      {!immersive && <BottomNav ws={ws} />}
    </div>
  );
}
