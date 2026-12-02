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
 * Per-workspace chrome.
 * Officer/Farmer: phone top bar + bottom nav (camera FAB), sidebar from lg.
 * Insurer/MFI: header + sidebar from lg, compact header + bottom nav below.
 */
export function WorkspaceShell({ ws, children }: { ws: Workspace; children: ReactNode }) {
  const pathname = usePathname();
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const immersive = ws === 'officer' && OFFICER_IMMERSIVE.includes(path);
  const mobileFirst = ws === 'officer' || ws === 'farmer';
  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col">
      {mobileFirst ? <TopBar ws={ws as 'officer' | 'farmer'} /> : <WorkspaceHeader ws={ws as 'insurer' | 'mfi'} />}
      <div className="flex min-w-0 flex-1">
        <SideRail ws={ws} />
        <main id="main" className={`min-w-0 flex-1 ${immersive ? 'pb-0 lg:pb-8' : 'pb-28 lg:pb-8'}`}>
          {ws === 'officer' && <OfflineBanner />}
          {children}
        </main>
      </div>
      {!immersive && <BottomNav ws={ws} />}
    </div>
  );
}
