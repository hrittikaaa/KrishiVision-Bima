'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { SPRING_PILL } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { BOTTOM_NAV, isActive, WS_META, type NavItem } from '@/lib/nav';
import type { Workspace } from '@/lib/types';
import { useLang, useT } from '@/i18n';
import { useBadge } from './useBadge';

function Item({ item, ws }: { item: NavItem; ws: Workspace }) {
  const pathname = usePathname();
  const lang = useLang();
  const t = useT();
  const count = useBadge(item.badge);
  const ok = useMotionOK();
  const on = isActive(pathname, item, ws);
  const label = ws === 'farmer' && lang === 'bn' && item.labelBn ? item.labelBn : t(item.label);
  const bn = lang === 'bn';
  const common = { 'aria-current': on ? ('page' as const) : undefined, 'aria-label': count ? t('{label}, {n} waiting', { label, n: count }) : label };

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
      {on && <motion.span layoutId="bnav-pill" className="bnav-pill" transition={ok ? SPRING_PILL : { duration: 0 }} aria-hidden />}
      <span className="relative">
        <Icon name={item.icon} size="l" />
        {count > 0 && <span className="rail-count !left-3 !top-[-6px]" aria-hidden>{count}</span>}
      </span>
      <span className={bn ? 'bn' : ''} lang={bn ? 'bn' : undefined}>{label}</span>
    </>
  );
  return <Link href={item.href} {...common} className={`bnav-i ${on ? 'on' : ''}`}>{inner}</Link>;
}

/** Mobile bottom navigation (glass). The officer app gets the camera FAB. */
export function BottomNav({ ws }: { ws: Workspace }) {
  const t = useT();
  return (
    <Glass as="nav" aria-label={t('{ws} navigation', { ws: t(WS_META[ws].label) })} className="fixed inset-x-0 bottom-0 z-40 lg:hidden" style={{ ['--lg-r' as string]: '20px 20px 0 0' }}>
      <div className="bnav pb-[max(10px,env(safe-area-inset-bottom))]">
        {BOTTOM_NAV[ws].map((it) => <Item key={it.href} item={it} ws={ws} />)}
      </div>
    </Glass>
  );
}
