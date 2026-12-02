'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { WS_META, workspaceOf } from '@/lib/nav';
import { WORKSPACES } from '@/lib/types';

export function WorkspaceSwitcher() {
  const current = workspaceOf(usePathname());
  return (
    <nav aria-label="Workspaces" className="seg seg-dark">
      {WORKSPACES.map((w) => {
        const m = WS_META[w];
        const on = current === w;
        return (
          <Link key={w} href={m.home} aria-current={on ? 'page' : undefined} aria-label={`${m.label} workspace`} className={`seg-i !min-h-11 !px-2.5 sm:!px-3 ${on ? 'on' : ''}`}>
            <Icon name={m.icon} size="s" />
            <span className="hidden md:inline">{m.label}</span>
            <span className="sr-only md:hidden">{m.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
