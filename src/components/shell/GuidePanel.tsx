'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { guideFor, progressFor, traceFor } from '@/lib/derive';
import { useDemo } from '@/store/demo';
import { OnlineToggle, ResetButton } from './DemoControls';

/** CTA that deep-links to the next workspace; the queued step also reconnects and syncs. */
export function GuideCta({ size = 'btn-sm', onDone }: { size?: string; onDone?: () => void }) {
  const stage = useDemo((s) => s.stage);
  const online = useDemo((s) => s.online);
  const toggleOnline = useDemo((s) => s.toggleOnline);
  const doSync = useDemo((s) => s.doSync);
  const router = useRouter();
  const g = guideFor(stage, online);
  const cls = `btn btn-white ${size}`;
  if (g.action === 'sync') {
    return (
      <button type="button" className={cls} onClick={() => { if (!online) toggleOnline(); else doSync(); router.push(g.href); onDone?.(); }}>
        {g.cta}<Icon name="arrow-r" size="s" />
      </button>
    );
  }
  return (
    <Link href={g.href} className={cls} onClick={onDone}>
      {g.cta}<Icon name="arrow-r" size="s" />
    </Link>
  );
}

/** Full guided-demo panel: step, explanation, CTA, flow progress and the cross-workspace trace. */
export function GuidePanel({ onDone }: { onDone?: () => void }) {
  const stage = useDemo((s) => s.stage);
  const vstep = useDemo((s) => s.vstep);
  const online = useDemo((s) => s.online);
  const g = guideFor(stage, online);
  const progress = progressFor(stage);
  const trace = traceFor(stage, vstep);
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-[16px] bg-[var(--forest)] p-4 text-white hero-forest">
        <p className="label !text-[rgba(255,255,255,0.8)]">Guided demo · step {g.step}</p>
        <h3 className="h3 mt-1">{g.title}</h3>
        <p className="mt-1 text-[13.5px] leading-snug text-[rgba(255,255,255,0.9)]">{g.text}</p>
        <div className="mt-3 flex flex-wrap gap-2"><GuideCta size="btn" onDone={onDone} />{(stage === 'paid' || stage === 'rejected') && <Link href="/demo/summary/" onClick={onDone} className="btn btn-glass">View demo summary</Link>}</div>
      </div>
      <ol className="flex items-center gap-1.5" aria-label="Claim progress">
        {progress.map((p) => (
          <li key={p.label} className="flex-1">
            <div className="h-1.5 rounded-full transition-[background-color] duration-500 ease-[var(--ease-out)]" style={{ background: p.state === 'done' ? 'var(--leaf)' : p.state === 'rej' ? 'var(--coral)' : p.state === 'now' ? 'var(--amber)' : '#CFCFC5' }} />
            <span className="mt-1 block text-[11px] font-semibold leading-tight text-[var(--ink-2)]">
              {p.label} <span className="sr-only">{p.state === 'done' ? 'done' : p.state === 'now' ? 'in progress' : p.state === 'rej' ? 'rejected' : 'not yet'}</span>
            </span>
          </li>
        ))}
      </ol>
      <div>
        <p className="label mb-2">Where the claim is now</p>
        <ul className="flex flex-col gap-2">
          {trace.map((t) => (
            <li key={t.ws}>
              <Link href={t.href} onClick={onDone} className="flex items-center gap-3 rounded-[12px] border border-[var(--line)] bg-white p-2.5 hover:border-[var(--forest)]">
                <span className={`icbox icbox-s ${t.tint}`}><Icon name={t.icon} size="s" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-bold text-[var(--ink-2)]">{t.ws}</span>
                  <span className="block truncate text-[13px] font-semibold">{t.text}</span>
                </span>
                <Icon name="chev-r" size="s" className="text-[var(--ink-3)]" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap gap-2 rounded-[14px] bg-[var(--forest)] p-2 md:hidden">
        <OnlineToggle />
        <ResetButton />
      </div>
    </div>
  );
}

/** One-line guide shown in the demo bar on wide screens. */
export function GuideInline({ onOpen }: { onOpen: () => void }) {
  const stage = useDemo((s) => s.stage);
  const online = useDemo((s) => s.online);
  const g = guideFor(stage, online);
  return (
    <div className="flex min-w-0 items-center gap-3">
      <button type="button" onClick={onOpen} className="flex min-w-0 items-center gap-2 text-left" aria-label={`Guided demo step ${g.step}: ${g.title}. Open details`}>
        <span className="badge b-forest !bg-[rgba(255,255,255,0.16)] !text-white">Step {g.step}</span>
        <span className="truncate text-[13px] font-semibold">{g.title}</span>
        <Icon name="chev-d" size="s" />
      </button>
      <GuideCta />
    </div>
  );
}
