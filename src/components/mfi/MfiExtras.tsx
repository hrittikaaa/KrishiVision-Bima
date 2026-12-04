'use client';

import Link from 'next/link';
import { DCard } from '@/components/charts/DCard';
import { CellBar } from '@/components/ui/CellBar';
import { CountUp } from '@/components/ui/CountUp';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { LockedState } from '@/components/shared/LockedState';
import { APPROVED, BKASH, LOAN, LOAN_REF, MFI_NAME, OUTSTANDING_NOTE, TRX_ID } from '@/data/loans';
import { useI18n } from '@/i18n';
import { enrolmentRows, gate } from '@/lib/pages';
import { useDemo } from '@/store/demo';

const wrap = 'page';

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

export function Enrolments() {
  const { reg, online } = useDemo();
  const { t, tp, f } = useI18n();
  const rows = enrolmentRows(reg, online);
  return (
    <div className={wrap}>
      <PageHeader kicker={t('From field officers')} title={t('New enrolments')} sub={t('Farmers enrolled in the field appear here once their phone has synced')} />
      <div className="mt-4">
        <DCard title={t('Enrolments · Jamalganj branch')} sub={t('{n} recent', { n: f.d(rows.length) })} flush menu={false}>
          {/* desktop: real table, same look as every other table */}
          <div className="hidden overflow-auto lg:block">
            <table className="tbl" style={{ minWidth: 720 }}>
              <thead><tr><th scope="col">{t('Farmer')}</th><th scope="col">{t('Village')}</th><th scope="col">{t('Policy ID')}</th><th scope="col" style={{ textAlign: 'right' }}>{t('Loan')}</th><th scope="col">{t('Status')}</th><th scope="col">{t('Enrolled')}</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.policy} className={r.fresh ? 'hl' : ''}>
                  <td><span className="row g10"><span className="icbox icbox-s tint c-forest" style={{ fontWeight: 800, width: 30, height: 30, fontSize: 11 }}>{initials(r.name)}</span><span className="w7">{t(r.name)}</span>{r.fresh && <span className="badge b-forest" style={{ height: 20, fontSize: 10.5 }}>{t('NEW')}</span>}</span></td>
                  <td>{tp(r.village)}</td>
                  <td className="mono">{r.policy}</td>
                  <td className="num" style={{ textAlign: 'right' }}>{f.money(r.loan)}</td>
                  <td><span className={`badge ${r.badge}`}><Icon name={r.sync === 'Synced' ? 'cloud-up' : 'hourglass'} />{t(r.sync)}</span></td>
                  <td className="muted num">{t(r.when)}</td>
                </tr>))}</tbody>
            </table>
          </div>
          {/* mobile / tablet: row list */}
          <ul className="col tlist lg:hidden">{rows.map((r) => (
            <li key={r.policy} className={`row g12 ${r.fresh ? 'hl' : ''}`} style={{ padding: '14px 16px', alignItems: 'center' }}>
              <span className="icbox icbox-s tint c-forest" style={{ fontWeight: 800 }}>{initials(r.name)}</span>
              <span className="col grow g2"><span className="t-md w7">{t(r.name)}{r.fresh && <span className="badge b-forest" style={{ marginLeft: 8, height: 20, fontSize: 10.5 }}>{t('NEW')}</span>}</span><span className="t-xs muted">{tp(r.village)} · <span className="mono">{r.policy}</span></span></span>
              <span className="col" style={{ alignItems: 'flex-end' }}><span className="t-sm w7 num">{f.money(r.loan)}</span><span className={`badge ${r.badge}`}><Icon name={r.sync === 'Synced' ? 'cloud-up' : 'hourglass'} />{t(r.sync)}</span><span className="t-xs faint">{t(r.when)}</span></span>
            </li>))}</ul>
        </DCard>
      </div>
    </div>
  );
}

export function Receipt() {
  const stage = useDemo((s) => s.stage);
  const { t, f } = useI18n();
  const g = gate('mfi-receipt', stage);
  if (g.state === 'locked') return <LockedState title={t('No receipt yet')} reason={g.reason} href="/mfi/payouts/" cta={t('Open payouts & recovery')} />;
  return (
    <div className="page [--pw:760px]">
      <nav className="row g6 t-sm" aria-label={t('Breadcrumb')}><Link href="/mfi/payouts/" className="c-sky w6" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>{t('Payouts & recovery')}</Link><Icon name="chev-r" size="xs" className="faint" /><span className="w7" aria-current="page">{t('Settlement receipt')}</span></nav>
      <Reveal className="card p24 col g16 mt-3">
        <div className="col g16">
          <div className="row between wrap g12"><div className="col"><span className="label">{t('Haor Unnayan Sangstha (demo)')}</span><h1 className="h1">{t('Settlement receipt')}</h1><span className="t-sm muted">{t('14 Apr 2027, 11:24')}</span></div><span className="badge b-green" style={{ height: 30, fontSize: 13 }}><Icon name="check-circle" />{t('Completed')}</span></div>
          <dl className="card ovh m-0 kv-rows">{[[t('Claim'), `CLM-B27-0093 · ${t('Rahim Uddin')}`], [t('Loan'), LOAN_REF], [t('Policy'), 'KVB-POL-B27-00417'], [t('Transaction'), `bKash · TrxID ${TRX_ID}`]].map(([k, v]) => <div key={k} className="row between g12 bb" style={{ padding: '10px 14px' }}><dt className="t-sm muted">{k}</dt><dd className="t-sm w7 m-0 mono" style={{ textAlign: 'right' }}>{v}</dd></div>)}</dl>
          <dl className="col g10 m-0">
            <div className="row between"><dt>{t('Approved by the insurer')}</dt><dd className="h3 num m-0">{f.money(APPROVED)}</dd></div>
            <div className="row between"><dt>{t('Applied to loan')} <span className="t-xs faint block">{t('Outstanding balance incl. service charge (illustrative): {a} principal + {b}', { a: f.money(25000), b: f.money(1250) })}</span></dt><dd className="h3 num c-coral m-0">− {f.money(LOAN)}</dd></div>
            <div className="divider" />
            <div className="row between"><dt className="w7">{t("Sent to the farmer's bKash")}</dt><dd className="kpi num c-leaf m-0" style={{ fontSize: 26 }}>{f.money(BKASH)}</dd></div>
          </dl>
          <p className="t-xs faint">{t('Demo receipt with illustrative figures. The farmer was notified by Bangla SMS and voice call.')}</p>
        </div>
      </Reveal>
    </div>
  );
}

export function MfiReports() {
  const toast = useDemo((s) => s.pushToast);
  const { t, f } = useI18n();
  // [district, loans, share %, note, flagged]
  const rows: [string, string, number, string, boolean][] = [['Sunamganj', 'Tk 1.42 Cr', 46, '61% under the 11–12 Apr flood', true], ['Netrokona', 'Tk 0.78 Cr', 25, 'Scenario values', false], ['Kishoreganj', 'Tk 0.61 Cr', 20, 'Scenario values', false], ['Habiganj', 'Tk 0.31 Cr', 10, 'Scenario values', false]];
  const top = Math.max(...rows.map((r) => r[2]));
  return (
    <div className={wrap}>
      <PageHeader kicker={t('Boro 2027')} title={t('Reports')} sub={t('Recovery and exposure summary for head office · demo data')}>
        <button type="button" className="btn btn-outline" onClick={() => toast('Demo: export is not connected, no file is generated', 'ok')}><Icon name="download" size="s" />{t('Export')}</button>
      </PageHeader>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[['Loans recovered via insurance', 'Tk 24.6 lakh', 'applied to loans'], ['Claims approved', '75%', '97 of 130 claims'], ['Book in flood-prone unions', '68%', 'Tk 2.12 of 3.12 crore']].map(([l, v, s], i) => <Reveal key={l} index={i} className="dcard"><div className="col g4"><span className="t-sm w7 muted">{t(l)}</span><span className="kpi" style={{ fontSize: 28 }}>{f.d(t(v))}</span><span className="t-xs faint">{f.d(t(s))}</span></div></Reveal>)}
      </div>
      <div className="mt-4"><DCard title={t('Exposure by district')} sub={t('Insured crop loans')} foot={t('Illustrative scenario, not observed portfolio performance')} flush menu={false}>
        <div className="overflow-auto"><table className="tbl" style={{ minWidth: 640 }}><thead><tr><th>{t('District')}</th><th style={{ textAlign: 'right' }}>{t('Loans')}</th><th style={{ textAlign: 'right', width: 240 }}>{t('Share')}</th><th>{t('Note')}</th></tr></thead><tbody>{rows.map(([d, l, s, n, flag]) => <tr key={d} data-tone={flag ? 'risk' : undefined}><td className="w6">{t(d)}</td><td className="num" style={{ textAlign: 'right' }}>{f.d(t(l))}</td><td><CellBar value={s} max={top} strong={s === top} color={flag ? 'var(--coral)' : undefined} label={<CountUp value={s} format={(v) => `${f.d(Math.round(v))}%`} />} title={t('{d} holds {s}% of the insured loan book', { d: t(d), s: f.d(s) })} /></td><td className={flag ? 'w6' : 'muted'}>{flag && <span className="rel dot" style={{ background: 'var(--coral)', marginRight: 8 }}><span className="pulse" style={{ background: 'var(--coral)' }} /></span>}{f.d(t(n))}</td></tr>)}</tbody></table></div>
      </DCard></div>
    </div>
  );
}
