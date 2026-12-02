'use client';

import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { WS_META } from '@/lib/nav';
import { gate, summaryModel } from '@/lib/pages';
import { tk } from '@/lib/format';
import { useDemo } from '@/store/demo';
import { LockedState } from './LockedState';

export function SummaryPage() {
  const { stage, lang, reg, reset } = useDemo();
  const g = gate('demo-summary', stage);
  if (g.state === 'locked') return <LockedState title="Nothing to summarise yet" reason={g.reason} href="/officer/claim/" cta="Start the guided demo" />;
  const m = summaryModel(stage, { lang, regDone: reg.done });
  const done = m.steps.filter((s) => s.done).length;
  return (
    <main id="main" className="mx-auto w-full max-w-[920px] px-4 pb-16 pt-6 lg:px-6">
      <p className="label">Demo summary · CLM-B27-0093</p>
      <h1 className="h1 mt-1">{stage === 'paid' ? 'The claim is settled' : stage === 'rejected' ? 'The claim was rejected' : 'The claim so far'}</h1>
      <p className="t-sm muted mt-1">{done} of 4 workspaces have completed their part. All figures are demo data.</p>

      <ol className="mt-5 col g12">
        {m.steps.map((s, i) => (
          <Reveal as="li" key={s.ws} index={i}>
            <Link href={s.href} className="card row g14 hov" style={{ padding: 16, borderColor: s.done ? 'var(--leaf)' : 'var(--line)' }}>
              <span className="icbox icbox-l" style={s.done ? { background: 'var(--leaf-50)', color: 'var(--leaf-t)' } : { background: '#EEEEE8', color: 'var(--ink-3)' }}><Icon name={s.done ? 'check' : 'hourglass'} size="l" /></span>
              <span className="col grow g2"><span className="label">{WS_META[s.ws].label}</span><span className="h3">{s.title}</span><span className="t-sm muted">{s.detail}</span></span>
              <span className="col" style={{ alignItems: 'flex-end' }}><span className={`badge ${s.done ? 'b-green' : 'b-gray'}`}>{s.done ? 'Done' : 'Waiting'}</span><span className="t-xs faint">{s.time}</span></span>
            </Link>
          </Reveal>
        ))}
      </ol>

      {m.money && (
        <section className="card p20 mt-6 col g12" aria-label="Payout">
          <h2 className="h3">Loan first, then the farmer</h2>
          <dl className="col g8 m-0">
            <div className="row between"><dt>Approved by the insurer</dt><dd className="h3 num m-0">{tk(m.money.approved)}</dd></div>
            <div className="row between"><dt>Applied to the loan <span className="t-xs faint">(outstanding balance incl. service charge, illustrative)</span></dt><dd className="h3 num c-coral m-0">− {tk(m.money.loan)}</dd></div>
            <div className="divider" />
            <div className="row between"><dt className="w7">To the farmer&apos;s bKash</dt><dd className="kpi num c-leaf m-0" style={{ fontSize: 26 }}>{tk(m.money.bkash)}</dd></div>
          </dl>
        </section>
      )}
      <div className="row g10 wrap mt-6">
        <button type="button" className="btn btn-primary" onClick={reset}><Icon name="reset" />Reset demo</button>
        <Link href="/" className="btn btn-outline">Back to the start</Link>
      </div>
    </main>
  );
}
