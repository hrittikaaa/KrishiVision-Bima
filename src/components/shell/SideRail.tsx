'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { RAIL_NAV, isActive, type NavItem } from '@/lib/nav';
import type { Workspace } from '@/lib/types';
import { useDemo } from '@/store/demo';
import { useUi } from '@/store/ui';
import { useBadge, useNavDisabled } from './useBadge';

function RailItem({ item, ws, collapsed }: { item: NavItem; ws: Workspace; collapsed: boolean }) {
  const pathname = usePathname();
  const lang = useDemo((s) => s.lang);
  const count = useBadge(item.badge);
  const disabled = useNavDisabled(item);
  const on = isActive(pathname, item, ws);
  const bn = ws === 'farmer' && lang === 'bn' && !!item.labelBn;
  const label = bn ? item.labelBn! : item.label;
  const cls = `rail-i ${on ? 'on' : ''}`;
  const body = (
    <>
      <span className="relative flex-none"><Icon name={item.icon} size="l" />{count > 0 && collapsed && <span className="rail-count" aria-hidden>{count}</span>}</span>
      {!collapsed && <span className={`min-w-0 flex-1 truncate ${bn ? 'bn' : ''}`} lang={bn ? 'bn' : undefined}>{label}</span>}
      {!collapsed && count > 0 && <span className="rail-count !static flex-none" aria-hidden>{count}</span>}
    </>
  );
  if (disabled) return <span className={`${cls} opacity-45`} aria-disabled="true" role="link" aria-label={`${label}, not available yet`}>{body}</span>;
  return (
    <Link href={item.href} className={cls} aria-current={on ? 'page' : undefined} aria-label={collapsed ? (count ? `${label}, ${count} waiting` : label) : undefined} title={collapsed ? label : undefined}>
      {body}
    </Link>
  );
}

/** Desktop sidebar, the same light glass icon rail for every workspace; expands to labels. */
export function SideRail({ ws }: { ws: Workspace }) {
  const railOpen = useUi((s) => s.railOpen);
  const toggle = useUi((s) => s.toggleRail);
  const collapsed = !railOpen;
  const width = railOpen ? 236 : 76;
  return (
    <aside className="sticky top-[132px] hidden h-[calc(100dvh-132px)] flex-none self-start p-3 lg:block" style={{ width: width + 24 }}>
      <Glass className="flex h-full flex-col gap-1 overflow-y-auto p-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ ['--lg-r' as string]: '22px' }}>
        <nav aria-label={`${ws} sections`} className="flex flex-col gap-1">
          {RAIL_NAV[ws].map((it) => <RailItem key={it.href} item={it} ws={ws} collapsed={collapsed} />)}
        </nav>
        <div className="mt-auto flex flex-col gap-2 pt-3">
          <button type="button" onClick={toggle} className="rail-i" aria-label={railOpen ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={railOpen}>
            <Icon name={railOpen ? 'chev-l' : 'panel'} size="l" />{!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </Glass>
    </aside>
  );
}
