'use client';

import Link from 'next/link';
import { DCard } from '@/components/charts/DCard';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { OUTSTANDING_NOTE, LOAN_REF } from '@/data/loans';
import { payoutView, settleRowsFor } from '@/lib/mfi';
import { tk } from '@/lib/format';
import { useDemo } from '@/store/demo';

export function Payouts() {
  const { stage, paying, settle } = useDemo();
  const w = payoutView(stage);
  const rows = settleRowsFor(stage);
  const card = (n: string, icon: Parameters<typeof Icon>[0]['name'], title: string, value: string, sub: string, status: string, badge: string, bg: string, border: string, color: string) => (
    <div className="col g8 r-l" style={{ flex: '1 1 200px', padding: 18, background: bg, border: `1px solid ${border}` }}>
      <span className="row g8 t-sm w7" style={{ color }}><Icon name={icon} />{n} · {title}</span>
      <span className="kpi num">{value}</span>
      <span className="t-xs muted">{sub}</span>
      <span className={`badge ${badge}`} style={{ alignSelf: 'flex-start' }}>{status}</span>
    </div>
  );
  const arrow = <div className="col center hidden md:flex" style={{ width: 56, flex: 'none', color: 'var(--ink-3)' }} aria-hidden><Icon name="arrow-r" size="l" /></div>;

  return (
    <div className="mx-auto w-full max-w-[1600px] px-3 pb-6 pt-3 md:px-4 lg:px-6">
      <PageHeader kicker="Claims → loans" title="Payouts & loan recovery" sub="Approved payouts settle the outstanding loan first; the remainder goes to the farmer's bKash" cta={{ label: 'Insured loans', href: '/mfi/loans/' }} />
      <div className="col g16 mt-4">
        <Reveal className="card p24 col g20">
          <div className="row between wrap g12">
            <div className="col g4"><span className="label">Insurance payout waterfall</span><h2 className="h2">Rahim Uddin · CLM-B27-0093</h2><span className="t-sm muted">Loan <span className="mono">{LOAN_REF}</span> · Policy <span className="mono">KVB-POL-B27-00417</span></span></div>
            <span className={`badge ${w.stBadge}`} style={{ height: 30, fontSize: 13 }}><Icon name={w.stIcon} />{w.st}</span>
          </div>
          <div className="flex flex-wrap items-stretch gap-3 md:gap-0">
            {card('1', 'shield', 'Insurance claim approved', w.approved, 'Severe band (70–80% loss) × 75% of Tk 40,000 sum insured', w.s1, w.s1Badge, 'linear-gradient(150deg,#E8F4FA,#fff)', '#CDE6F1', 'var(--sky-t)')}
            {arrow}
            {card('2', 'bank', 'MFI loan settled first', w.loan, OUTSTANDING_NOTE.replace('Outstanding balance incl. service charge (illustrative): ', 'Outstanding balance incl. service charge (illustrative): '), w.s2, w.s2Badge, 'linear-gradient(150deg,#EAF2EC,#fff)', '#CFE0D3', 'var(--forest)')}
            {arrow}
            {card('3', 'wallet', "Remainder to farmer's bKash", w.bkash, 'bKash wallet 017••••4721 (verified at enrolment)', w.s3, w.s3Badge, 'linear-gradient(150deg,#FBEAF2,#fff)', '#F1CFE0', '#A3104F')}
          </div>
          <div className="col g8">
            <div className="row" style={{ height: 22, borderRadius: 8, overflow: 'hidden' }} role="img" aria-label="87.5 percent of the payout settles the loan, 12.5 percent goes to the farmer">
              <span className="growy" style={{ width: '87.5%', background: 'var(--forest)', transformOrigin: 'left', animationName: 'kvGrow' }} />
              <span style={{ width: '12.5%', background: '#E2136E' }} />
            </div>
            <div className="row between t-xs muted"><span>87.5% applied to loan</span><span>12.5% to farmer</span></div>
          </div>
          <div className="row between wrap g12 tint r-l" style={{ padding: '14px 16px' }}>
            <span className="t-sm" role="status">{w.note}</span>
            {w.canSettle && <button type="button" className="btn btn-primary" onClick={settle} disabled={paying}><Icon name={paying ? 'refresh' : 'repay'} className={paying ? 'spin' : ''} />{paying ? 'Processing settlement…' : 'Settle loan & release bKash payout'}</button>}
            {w.paid && <span className="row g8 wrap"><Link href="/mfi/payouts/receipt/" className="btn btn-ghost"><Icon name="file-text" />Settlement receipt</Link><Link href="/farmer/messages/" className="btn btn-outline"><Icon name="smartphone-sms" />See farmer&apos;s Bangla SMS</Link></span>}
          </div>
          <span className="t-xs faint">Amounts beyond the Tk 25,000 loan (sum insured, service charge, payout factor) are illustrative demo figures.</span>
        </Reveal>

        <DCard title="Recent settlements" sub="Demo data" className="!gap-0 !p-0 overflow-hidden" menu={false}>
          <div className="overflow-auto">
            <table className="tbl" style={{ minWidth: 760 }}>
              <thead><tr><th>Claim</th><th>Farmer</th><th style={{ textAlign: 'right' }}>Approved</th><th style={{ textAlign: 'right' }}>Applied to loan</th><th style={{ textAlign: 'right' }}>To bKash</th><th>Status</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={r.hl ? 'hl' : ''}>
                    <td className="mono w7">{r.id}</td><td className="w6">{r.name}</td>
                    <td className="num" style={{ textAlign: 'right' }}>{tk(r.approved)}</td><td className="num" style={{ textAlign: 'right' }}>{tk(r.loan)}</td><td className="num" style={{ textAlign: 'right' }}>{tk(r.bkash)}</td>
                    <td><span className={`pill ${r.status === 'Completed' ? 'pill-green' : 'pill-amber'}`} style={{ minWidth: 130 }}>{r.status}<span className="pill-end"><Icon name={r.status === 'Completed' ? 'check' : 'hourglass'} size="xs" /></span></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DCard>
      </div>
    </div>
  );
}
