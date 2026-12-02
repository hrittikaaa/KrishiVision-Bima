import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { WS_META } from '@/lib/nav';
import { WORKSPACES } from '@/lib/types';

export default function NotFound() {
  return (
    <main id="main" className="mx-auto w-full max-w-[640px] px-4 py-16">
      <div className="card p24 col center g12" style={{ textAlign: 'center' }}>
        <span className="icbox icbox-l tint-amber c-amber"><Icon name="map" size="l" /></span>
        <h1 className="h2">This page isn&apos;t in the demo</h1>
        <p className="t-sm muted">The link may be mistyped. Pick a workspace to continue.</p>
        <ul className="row g8 wrap" style={{ justifyContent: 'center' }}>{WORKSPACES.map((w) => <li key={w}><Link href={WS_META[w].home} className="btn btn-outline"><Icon name={WS_META[w].icon} size="s" />{WS_META[w].label}</Link></li>)}</ul>
        <Link href="/" className="btn btn-primary">Back to the start</Link>
      </div>
    </main>
  );
}
