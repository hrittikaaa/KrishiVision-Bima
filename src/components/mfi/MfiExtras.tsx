'use client';

import Link from 'next/link';
import { DCard } from '@/components/charts/DCard';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { LockedState } from '@/components/shared/LockedState';
import { APPROVED, BKASH, LOAN, LOAN_REF, MFI_NAME, OUTSTANDING_NOTE, TRX_ID } from '@/data/loans';
import { tk } from '@/lib/format';
import { enrolmentRows, gate } from '@/lib/pages';
import { useDemo } from '@/store/demo';

const wrap = 'mx-auto w-full max-w-[1600px] px-3 pb-6 pt-3 md:px-4 lg:px-6';

export function Enrolments() {
  const { reg, online } = useDemo();
  const rows = enrolmentRows(reg, online);
  return (
    <div className={wrap}>
      <PageHeader kicker="From field officers" title="New enrolments" sub="Farmers enrolled in the field appear here once their phone has synced" />
      <div className="mt-4">
        <DCard title="Enrolments · Jamalganj branch" sub={`${rows.length} recent`} className="!gap-0 !p-0 overflow-hidden" menu={false}>
          <ul className="col">{rows.map((r) => (
            <li key={r.policy} className={`row g12 bb ${r.fresh ? 'hl' : ''}`} style={{ padding: '14px 16px', alignItems: 'center', background: r.fresh ? 'linear-gradient(90deg,rgba(62,155,87,.10),rgba(62,155,87,.03))' : undefined }}>
              <span className="icbox icbox-s tint c-forest" style={{ fontWeight: 800 }}>{r.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
              <span className="col grow g2"><span className="t-md w7">{r.name}{r.fresh && <span className="badge b-forest" style={{ marginLeft: 8, height: 20, fontSize: 10.5 }}>NEW</span>}</span><span className="t-xs muted">{r.village} · <span className="mono">{r.policy}</span></span></span>
              <span className="col" style={{ alignItems: 'flex-end' }}><span className="t-sm w7 num">{tk(r.loan)}</span><span className={`badge ${r.badge}`}><Icon name={r.sync === 'Synced' ? 'cloud-up' : 'hourglass'} />{r.sync}</span><span className="t-xs faint">{r.when}</span></span>
            </li>))}</ul>
        </DCard>
      </div>
    </div>
  );
}

export function Receipt() {
  const stage = useDemo((s) => s.stage);
  const g = gate('mfi-receipt', stage);
  if (g.state === 'locked') return <LockedState title="No receipt yet" reason={g.reason} href="/mfi/payouts/" cta="Open payouts & recovery" />;
  return (
    <div className="mx-auto w-full max-w-[760px] px-3 pb-8 pt-3 md:px-4">
      <nav className="row g6 t-sm" aria-label="Breadcrumb"><Link href="/mfi/payouts/" className="c-sky w6" style={{ minHeight: 32, display: 'inline-flex', alignItems: 'center' }}>Payouts &amp; recovery</Link><Icon name="chev-r" size="xs" className="faint" /><span className="w7" aria-current="page">Settlement receipt</span></nav>
      <Reveal className="card p24 col g16 mt-3">
        <div className="col g16">
          <div className="row between wrap g12"><div className="col"><span className="label">{MFI_NAME} (demo)</span><h1 className="h1">Settlement receipt</h1><span className="t-sm muted">14 Apr 2027, 11:24</span></div><span className="badge b-green" style={{ height: 30, fontSize: 13 }}><Icon name="check-circle" />Completed</span></div>
          <dl className="card ovh m-0">{[['Claim', 'CLM-B27-0093 · Rahim Uddin'], ['Loan', LOAN_REF], ['Policy', 'KVB-POL-B27-00417'], ['Transaction', `bKash · TrxID ${TRX_ID}`]].map(([k, v]) => <div key={k} className="row between g12 bb" style={{ padding: '10px 14px' }}><dt className="t-sm muted">{k}</dt><dd className="t-sm w7 m-0 mono" style={{ textAlign: 'right' }}>{v}</dd></div>)}</dl>
          <dl className="col g10 m-0">
            <div className="row between"><dt>Approved by the insurer</dt><dd className="h3 num m-0">{tk(APPROVED)}</dd></div>
            <div className="row between"><dt>Applied to loan <span className="t-xs faint block">{OUTSTANDING_NOTE}</span></dt><dd className="h3 num c-coral m-0">− {tk(LOAN)}</dd></div>
            <div className="divider" />
            <div className="row between"><dt className="w7">Sent to the farmer&apos;s bKash</dt><dd className="kpi num c-leaf m-0" style={{ fontSize: 26 }}>{tk(BKASH)}</dd></div>
          </dl>
          <p className="t-xs faint">Demo receipt with illustrative figures. The farmer was notified by Bangla SMS and voice call.</p>
        </div>
      </Reveal>
    </div>
  );
}

export function MfiReports() {
  const toast = useDemo((s) => s.pushToast);
  const rows: [string, string, string, string][] = [['Sunamganj', 'Tk 1.42 Cr', '46%', '61% under the 11–12 Apr flood'], ['Netrokona', 'Tk 0.78 Cr', '25%', 'Scenario values'], ['Kishoreganj', 'Tk 0.61 Cr', '20%', 'Scenario values'], ['Habiganj', 'Tk 0.31 Cr', '10%', 'Scenario values']];
  return (
    <div className={wrap}>
      <PageHeader kicker="Boro 2027" title="Reports" sub="Recovery and exposure summary for head office · demo data">
        <button type="button" className="btn btn-outline" onClick={() => toast('Demo: export is not connected, no file is generated', 'ok')}><Icon name="download" size="s" />Export</button>
      </PageHeader>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[['Loans recovered via insurance', 'Tk 24.6 lakh', 'applied to loans'], ['Claims approved', '75%', '97 of 130 claims'], ['Book in flood-prone unions', '68%', 'Tk 2.12 of 3.12 crore']].map(([l, v, s], i) => <Reveal key={l} index={i} className="dcard"><div className="col g4"><span className="t-sm w7 muted">{l}</span><span className="kpi" style={{ fontSize: 28 }}>{v}</span><span className="t-xs faint">{s}</span></div></Reveal>)}
      </div>
      <div className="mt-4"><DCard title="Exposure by district" sub="Insured crop loans" foot="Illustrative scenario, not observed portfolio performance" className="!gap-0 !p-0 overflow-hidden" menu={false}>
        <div className="overflow-auto"><table className="tbl" style={{ minWidth: 560 }}><thead><tr><th>District</th><th style={{ textAlign: 'right' }}>Loans</th><th style={{ textAlign: 'right' }}>Share</th><th>Note</th></tr></thead><tbody>{rows.map(([d, l, s, n]) => <tr key={d}><td className="w6">{d}</td><td className="num" style={{ textAlign: 'right' }}>{l}</td><td className="num" style={{ textAlign: 'right' }}>{s}</td><td className="muted">{n}</td></tr>)}</tbody></table></div>
      </DCard></div>
    </div>
  );
}
