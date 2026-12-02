'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { BOTTOM_NAV, isActive, type NavItem } from '@/lib/nav';
import type { Workspace } from '@/lib/types';
import { useDemo } from '@/store/demo';
import { useBadge, useNavDisabled } from './useBadge';

function Item({ item, ws }: { item: NavItem; ws: Workspace }) {
  const pathname = usePathname();
  const lang = useDemo((s) => s.lang);
  const count = useBadge(item.badge);
  const disabled = useNavDisabled(item);
  const on = isActive(pathname, item, ws);
  const label = ws === 'farmer' && lang === 'bn' && item.labelBn ? item.labelBn : item.label;
  const bn = ws === 'farmer' && lang === 'bn';
  const common = { 'aria-current': on ? ('page' as const) : undefined, 'aria-label': count ? `${label}, ${count} waiting` : label };

  if (item.fab) {
    return (
      <Link href={item.href} {...common} className="flex flex-1 flex-col items-center justify-start gap-1 text-[11.5px] font-bold text-[var(--forest)]">
        <span className="fab"><Icon name={item.icon} size="l" /></span>
        <span className="-mt-0.5">{label}</span>
      </Link>
    );
  }
  const inner = (
    <>
      <span className="relative">
        <Icon name={item.icon} size="l" />
        {count > 0 && <span className="rail-count !left-3 !top-[-6px]" aria-hidden>{count}</span>}
      </span>
      <span className={bn ? 'bn' : ''} lang={bn ? 'bn' : undefined}>{label}</span>
    </>
  );
  if (disabled) {
    return <span className="bnav-i opacity-45" aria-disabled="true" role="link" {...{ 'aria-label': `${label}, not available yet` }}>{inner}</span>;
  }
  return <Link href={item.href} {...common} className={`bnav-i ${on ? 'on' : ''}`}>{inner}</Link>;
}

/** Mobile bottom navigation (glass). The officer app gets the camera FAB. */
export function BottomNav({ ws }: { ws: Workspace }) {
  return (
    <Glass as="nav" aria-label={`${ws} navigation`} className="fixed inset-x-0 bottom-0 z-40 lg:hidden" style={{ ['--lg-r' as string]: '20px 20px 0 0' }}>
      <div className="bnav pb-[max(10px,env(safe-area-inset-bottom))]">
        {BOTTOM_NAV[ws].map((it) => <Item key={it.href} item={it} ws={ws} />)}
      </div>
    </Glass>
  );
}
