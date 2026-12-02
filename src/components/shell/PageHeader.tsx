import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';

interface PageHeaderProps {
  kicker?: string;
  title: string;
  sub?: string;
  cta?: { label: string; href: string };
  /** Officer/Farmer pages show the phone top bar below lg, so their desktop header is hidden on phones. */
  desktopOnly?: boolean;
  children?: ReactNode;
}

export function PageHeader({ kicker, title, sub, cta, desktopOnly, children }: PageHeaderProps) {
  return (
    <header className={`${desktopOnly ? 'hidden lg:flex' : 'flex'} flex-wrap items-end justify-between gap-3`}>
      <div className="min-w-0">
        {kicker && <p className="label">{kicker}</p>}
        <h1 className="h1 mt-0.5">{title}</h1>
        {sub && <p className="mt-1 max-w-3xl text-[13.5px] text-[var(--ink-2)]">{sub}</p>}
      </div>
      <div className="flex items-center gap-2">
        {children}
        {cta && <Link href={cta.href} className="btn btn-primary">{cta.label}<Icon name="arrow-r" size="s" /></Link>}
      </div>
    </header>
  );
}
