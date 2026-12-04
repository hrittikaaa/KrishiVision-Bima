'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { WS_META, workspaceOf } from '@/lib/nav';
import { WORKSPACES } from '@/lib/types';
import { useT } from '@/i18n';

export function WorkspaceSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const current = workspaceOf(usePathname());
  const t = useT();
  return (
    <nav aria-label={t('Workspaces')} className="seg !grid w-full grid-cols-2 sm:grid-cols-4">
      {WORKSPACES.map((w) => {
        const m = WS_META[w];
        const on = current === w;
        return (
          <Link key={w} href={m.home} onClick={onNavigate} aria-current={on ? 'page' : undefined} aria-label={t('{ws} workspace', { ws: t(m.label) })} className={`seg-i justify-center !px-2 ${on ? 'on' : ''}`}>
            <Icon name={m.icon} size="s" />
            <span>{t(m.label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
