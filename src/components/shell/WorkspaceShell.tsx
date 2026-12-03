'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { OFFICER_IMMERSIVE } from '@/lib/nav';
import type { Workspace } from '@/lib/types';
import { BottomNav } from './BottomNav';
import { MessagesPanel } from './MessagesPanel';
import { OfflineBanner } from './OfflineBanner';
import { SideRail } from './SideRail';
import { TopBar } from './TopBar';
import { WorkspaceHeader } from './WorkspaceHeader';

/**
 * Per-workspace chrome, identical on desktop for all four workspaces:
 * a full-width header across the top, then the sidebar rail and the page beneath it.
 * Officer/Farmer keep their phone top bar below lg; every workspace gets the bottom nav below lg.
 */
export function WorkspaceShell({ ws, children }: { ws: Workspace; children: ReactNode }) {
  const pathname = usePathname();
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const immersive = ws === 'officer' && OFFICER_IMMERSIVE.includes(path);
  const mobileFirst = ws === 'officer' || ws === 'farmer';
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
      {mobileFirst && <TopBar ws={ws as 'officer' | 'farmer'} />}
      <WorkspaceHeader ws={ws} desktopOnly={mobileFirst} />
      <div className="flex min-w-0 flex-1">
        <SideRail ws={ws} />
        <main id="main" className={`min-w-0 flex-1 ${immersive ? 'pb-0 lg:pb-8' : 'pb-28 lg:pb-8'}`}>
          {ws === 'officer' && <OfflineBanner />}
          {children}
        </main>
      </div>
      {!immersive && <BottomNav ws={ws} />}
      {(ws === 'insurer' || ws === 'mfi') && <MessagesPanel ws={ws} />}
    </div>
  );
}
