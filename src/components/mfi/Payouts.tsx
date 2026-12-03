'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DCard } from '@/components/charts/DCard';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { LOANS, SETTLE_ROWS } from '@/data/loans';
import { payoutQueue, payoutView, settlementView } from '@/lib/mfi';
import { tk } from '@/lib/format';
import { useChat } from '@/store/chat';
import { useDemo } from '@/store/demo';

const ini = (n: string) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);

export function Payouts() {
  const { stage, paying, settle } = useDemo();
  const [sel, setSel] = useState('CLM-B27-0093');
  const disputed = useChat((s) => !!s.threads.find((t) => t.id === 'CLM-B27-0093')?.dispute);
  const queue = payoutQueue(stage);
  const item = queue.find((q) => q.id === sel) ?? queue[0];
  const w = item.live ? payoutView(stage) : settlementView(SETTLE_ROWS.find((r) => r.id === item.id)!);
  const loanRow = LOANS.find((l) => l.name === item.name);
  const farmerPct = Number((100 - w.loanPct).toFixed(1));

  const card = (n: string, icon: Parameters<typeof Icon>[0]['name'], title: string, value: string, sub: string, status: string, badge: string, bg: string, border: string, color: string) => (
    <div className="col g4 r-m" style={{ padding: 14, background: bg, border: `1px solid ${border}` }}>
      <span className="row g8 t-sm w7" style={{ color }}><Icon name={icon} />{n} · {title}</span>
      <span className="kpi num" style={{ fontSize: 22 }}>{value}</span>
      <span className="t-xs muted">{sub}</span>
      <span className={`badge ${badge}`} style={{ alignSelf: 'flex-start' }}>{status}</span>
    </div>
  );

  return (
    <div className="page">
      <PageHeader kicker="Claims → loans" title="Payouts & loan recovery" sub="Approved payouts settle the outstanding loan first; the remainder goes to the farmer's bKash" cta={{ label: 'Insured loans', href: '/mfi/loans/' }} />
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[380px_minmax(0,1fr)]">
        <DCard title="Settlement queue" sub={`${queue.length} claims · select one to see its payout`} flush menu={false}>
          <ul className="col">
            {queue.map((q) => (
              <li key={q.id}>
                <button type="button" className={`payq row g10 bb w100 ${q.id === item.id ? 'on' : ''}`} aria-current={q.id === item.id ? 'true' : undefined} onClick={() => setSel(q.id)}>
                  <span className="icbox icbox-s tint c-forest" style={{ fontWeight: 800 }}>{ini(q.name)}</span>
                  <span className="col grow g4" style={{ minWidth: 0 }}>
                    <span className="row between g8"><span className="t-sm w7 ellipsis">{q.name}{q.live && <span className="badge b-forest" style={{ marginLeft: 8, height: 18, fontSize: 10 }}>LIVE</span>}</span><span className="t-sm w7 num">{tk(q.amount)}</span></span>
                    <span className="row between g8"><span className="t-xs muted mono">{q.id}</span><span className={`badge ${q.badge}`} style={{ height: 20, fontSize: 11 }}>{q.status}</span></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </DCard>

        <Reveal key={item.id} className="card p16 col g12">
          <div className="row between wrap g12">
            <div className="col g2">
              <span className="label">Insurance payout waterfall</span>
              <h2 className="h3">{item.name} · {item.id}</h2>
              {loanRow && <span className="t-sm muted">Loan <span className="mono">{loanRow.ref}</span> · Policy <span className="mono">{loanRow.policy}</span></span>}
            </div>
            <span className="row g8 wrap">
              {item.live && disputed && <span className="badge b-red" style={{ height: 26, fontSize: 12.5 }}><Icon name="alert" />Disputed</span>}
              <span className={`badge ${w.stBadge}`} style={{ height: 26, fontSize: 12.5 }}><Icon name={w.stIcon} />{w.st}</span>
            </span>
          </div>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
            {card('1', 'shield', 'Insurance claim approved', w.approved, w.subs[0], w.s1, w.s1Badge, 'linear-gradient(150deg,#E8F4FA,#fff)', '#CDE6F1', 'var(--sky-t)')}
            {card('2', 'bank', 'MFI loan settled first', w.loan, w.subs[1], w.s2, w.s2Badge, 'linear-gradient(150deg,#EAF2EC,#fff)', '#CFE0D3', 'var(--forest)')}
            {card('3', 'wallet', "Remainder to farmer's bKash", w.bkash, w.subs[2], w.s3, w.s3Badge, 'linear-gradient(150deg,#FBEAF2,#fff)', '#F1CFE0', '#A3104F')}
          </div>
          <div className="col g4">
            <div className="row" style={{ height: 12, borderRadius: 99, overflow: 'hidden' }} role="img" aria-label={`${w.loanPct} percent of the payout settles the loan, ${farmerPct} percent goes to the farmer`}>
              <span className="growy" style={{ width: `${w.loanPct}%`, height: '100%', background: 'var(--forest)', transformOrigin: 'left', animationName: 'kvGrow' }} />
              <span style={{ width: `${farmerPct}%`, height: '100%', background: '#E2136E' }} />
            </div>
            <div className="row between t-xs muted"><span>{w.loanPct}% applied to loan</span><span>{farmerPct}% to farmer</span></div>
          </div>
          <div className="row between wrap g12 tint r-m" style={{ padding: '10px 14px' }}>
            <span className="t-sm" role="status">{w.note}</span>
            {w.canSettle && <button type="button" className="btn btn-primary" onClick={settle} disabled={paying}><Icon name={paying ? 'refresh' : 'repay'} className={paying ? 'spin' : ''} />{paying ? 'Processing settlement…' : 'Settle loan & release bKash payout'}</button>}
            {item.live && <button type="button" className="btn btn-ghost" onClick={() => useChat.getState().openClaim('CLM-B27-0093', 'mfi')}><Icon name="msg" />{disputed ? 'Dispute open · view thread' : 'Comment or dispute'}</button>}
            {item.live && w.paid && <span className="row g8 wrap"><Link href="/mfi/payouts/receipt/" className="btn btn-ghost"><Icon name="file-text" />Settlement receipt</Link><Link href="/farmer/messages/" className="btn btn-outline"><Icon name="smartphone-sms" />See farmer&apos;s Bangla SMS</Link></span>}
          </div>
          <span className="t-xs faint">{item.live ? 'Amounts beyond the Tk 25,000 loan (sum insured, service charge, payout factor) are illustrative demo figures.' : 'Illustrative demo figures.'}</span>
        </Reveal>
      </div>
    </div>
  );
}
