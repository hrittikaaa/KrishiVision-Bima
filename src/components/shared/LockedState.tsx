'use client';

import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { useT } from '@/i18n';

/** Shown by stage-gated pages opened before their stage is reached. Never shows invented data. */
export function LockedState({ title = 'Not available yet', reason, href, cta }: { title?: string; reason?: string; href: string; cta: string }) {
  const t = useT();
  return (
    <div className="page [--pw:640px]">
      <div className="card p24 col center g10" style={{ textAlign: 'center' }} role="status">
        <span className="icbox icbox-l tint-amber c-amber"><Icon name="lock" size="l" /></span>
        <h1 className="h2">{t(title)}</h1>
        {reason && <p className="t-sm muted">{t(reason)}</p>}
        <Link href={href} className="btn btn-primary">{t(cta)}</Link>
      </div>
    </div>
  );
}
