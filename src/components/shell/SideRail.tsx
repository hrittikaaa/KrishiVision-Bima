'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { EASE_DRAWER, SPRING_PILL } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { RAIL_NAV, WS_META, isActive, type NavItem } from '@/lib/nav';
import type { Workspace } from '@/lib/types';
import { useLang, useT } from '@/i18n';
import { useUi } from '@/store/ui';
import { useBadge } from './useBadge';

function RailItem({ item, ws, collapsed }: { item: NavItem; ws: Workspace; collapsed: boolean }) {
  const pathname = usePathname();
  const lang = useLang();
  const t = useT();
  const count = useBadge(item.badge);
  const on = isActive(pathname, item, ws);
  const bn = lang === 'bn';
  const label = ws === 'farmer' && bn && item.labelBn ? item.labelBn : t(item.label);
  const ok = useMotionOK();
  const cls = `rail-i ${on ? 'on' : ''}`;
  const body = (
    <>
      {on && <motion.span layoutId="rail-pill" className="rail-pill" style={{ borderRadius: 12 }} transition={ok ? SPRING_PILL : { duration: 0 }} aria-hidden />}
      <span className="relative flex-none"><Icon name={item.icon} size="l" />{count > 0 && collapsed && <span className="rail-count" aria-hidden>{count}</span>}</span>
      <span className={`rail-label min-w-0 flex-1 truncate ${bn ? 'bn' : ''}`} data-collapsed={collapsed} aria-hidden={collapsed || undefined} lang={bn ? 'bn' : undefined}>{label}</span>
      {!collapsed && count > 0 && <span className="rail-count !static flex-none" aria-hidden>{count}</span>}
    </>
  );
  return (
    <Link href={item.href} className={cls} aria-current={on ? 'page' : undefined} aria-label={collapsed ? (count ? t('{label}, {n} waiting', { label, n: count }) : label) : undefined} title={collapsed ? label : undefined}>
      {body}
    </Link>
  );
}

/** Desktop sidebar, the same light glass icon rail for every workspace; expands to labels. */
export function SideRail({ ws }: { ws: Workspace }) {
  const t = useT();
  const railOpen = useUi((s) => s.railOpen);
  const toggle = useUi((s) => s.toggleRail);
  const collapsed = !railOpen;
  const width = railOpen ? 236 : 76;
  const ok = useMotionOK();
  return (
    <motion.aside
      className="sticky top-[76px] hidden h-[calc(100dvh-76px)] flex-none self-start p-3 transition-[width] duration-[400ms] ease-[var(--ease-drawer)] motion-reduce:transition-none lg:block"
      style={{ width: width + 24 }}
      initial={ok ? { opacity: 0, x: -20 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease: EASE_DRAWER, delay: 0.05 }}
    >
      <Glass className="flex h-full flex-col gap-1 overflow-y-auto p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ ['--lg-r' as string]: '22px' }}>
        <nav aria-label={t('{ws} sections', { ws: t(WS_META[ws].label) })} className="flex flex-col gap-1">
          {RAIL_NAV[ws].map((it) => <RailItem key={it.href} item={it} ws={ws} collapsed={collapsed} />)}
        </nav>
        <div className="mt-auto flex flex-col gap-2 pt-3">
          <button type="button" onClick={toggle} className="rail-i" aria-label={railOpen ? t('Collapse sidebar') : t('Expand sidebar')} aria-expanded={railOpen}>
            <Icon name={railOpen ? 'chev-l' : 'panel'} size="l" /><span className="rail-label min-w-0 flex-1 truncate" data-collapsed={collapsed} aria-hidden={collapsed || undefined}>{t('Collapse')}</span>
          </button>
        </div>
      </Glass>
    </motion.aside>
  );
}
