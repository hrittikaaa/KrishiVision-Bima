import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';

/** Shown by stage-gated pages opened before their stage is reached. Never shows invented data. */
export function LockedState({ title = 'Not available yet', reason, href, cta }: { title?: string; reason?: string; href: string; cta: string }) {
  return (
    <div className="mx-auto w-full max-w-[640px] px-4 py-10">
      <div className="card p24 col center g10" style={{ textAlign: 'center' }} role="status">
        <span className="icbox icbox-l tint-amber c-amber"><Icon name="lock" size="l" /></span>
        <h1 className="h2">{title}</h1>
        {reason && <p className="t-sm muted">{reason}</p>}
        <Link href={href} className="btn btn-primary">{cta}</Link>
      </div>
    </div>
  );
}
