'use client';

import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { WS_META } from '@/lib/nav';
import { gate, summaryModel } from '@/lib/pages';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';
import { LangToggle } from '@/components/shell/DemoControls';
import { LockedState } from './LockedState';

export function SummaryPage() {
  const { stage, reg, reset } = useDemo();
  const i18n = useI18n();
  const { t, f, lang } = i18n;
  const g = gate('demo-summary', stage);
  if (g.state === 'locked') return <LockedState title={t('Nothing to summarise yet')} reason={g.reason} href="/officer/claim/" cta={t('Start the guided demo')} />;
  const m = summaryModel(stage, { lang, regDone: reg.done }, i18n);
  const done = m.steps.filter((s) => s.done).length;
  return (
    <main id="main" className="page [--pw:920px]">
      <div className="row between g10 wrap"><p className="label">{t('Demo summary · {id}', { id: 'CLM-B27-0093' })}</p><LangToggle /></div>
      <h1 className="h1 mt-1">{stage === 'paid' ? t('The claim is settled') : stage === 'rejected' ? t('The claim was rejected') : t('The claim so far')}</h1>
      <p className="t-sm muted mt-1">{t('{n} of 4 workspaces have completed their part. All figures are demo data.', { n: f.d(done) })}</p>

      <ol className="mt-5 col g12">
        {m.steps.map((s, i) => (
          <Reveal as="li" key={s.ws} index={i}>
            <Link href={s.href} className="card row g14 hov" style={{ padding: 16, borderColor: s.done ? 'var(--leaf)' : 'var(--line)' }}>
              <span className="icbox icbox-l" style={s.done ? { background: 'var(--leaf-50)', color: 'var(--leaf-t)' } : { background: '#EEEEE8', color: 'var(--ink-3)' }}><Icon name={s.done ? 'check' : 'hourglass'} size="l" /></span>
              <span className="col grow g2"><span className="label">{t(WS_META[s.ws].label)}</span><span className="h3">{s.title}</span><span className="t-sm muted">{s.detail}</span></span>
              <span className="col" style={{ alignItems: 'flex-end' }}><span className={`badge ${s.done ? 'b-green' : 'b-gray'}`}>{s.done ? t('Done') : t('Waiting')}</span><span className="t-xs faint">{s.time}</span></span>
            </Link>
          </Reveal>
        ))}
      </ol>

      {m.money && (
        <section className="card p20 mt-6 col g12" aria-label={t('Payout')}>
          <h2 className="h3">{t('Loan first, then the farmer')}</h2>
          <dl className="col g8 m-0">
            <div className="row between"><dt>{t('Approved by the insurer')}</dt><dd className="h3 num m-0">{f.money(m.money.approved)}</dd></div>
            <div className="row between"><dt>{t('Applied to the loan')} <span className="t-xs faint">{t('(outstanding balance incl. service charge, illustrative)')}</span></dt><dd className="h3 num c-coral m-0">− {f.money(m.money.loan)}</dd></div>
            <div className="divider" />
            <div className="row between"><dt className="w7">{t("To the farmer's bKash")}</dt><dd className="kpi num c-leaf m-0" style={{ fontSize: 26 }}>{f.money(m.money.bkash)}</dd></div>
          </dl>
        </section>
      )}
      <div className="row g10 wrap mt-6">
        <button type="button" className="btn btn-primary" onClick={reset}><Icon name="reset" />{t('Reset demo')}</button>
        <Link href="/" className="btn btn-outline">{t('Back to the start')}</Link>
      </div>
    </main>
  );
}
