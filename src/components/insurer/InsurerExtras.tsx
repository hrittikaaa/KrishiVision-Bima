'use client';

import Link from 'next/link';
import { useState } from 'react';
import { DCard } from '@/components/charts/DCard';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { Sheet } from '@/components/ui/Sheet';
import { PageHeader } from '@/components/shell/PageHeader';
import { LockedState } from '@/components/shared/LockedState';
import { RAHIM_ID } from '@/data/claims';
import { tk } from '@/lib/format';
import { loansFor } from '@/lib/mfi';
import { rowClick } from '@/lib/rowClick';
import { gate } from '@/lib/pages';
import { useDemo } from '@/store/demo';

const wrap = 'page';

export function Policies() {
  const { stage, reg, online } = useDemo();
  const rows = loansFor(stage, reg).filter((r) => !r.fresh || online);
  const [open, setOpen] = useState<string | null>(null);
  const dr = rows.find((r) => r.id === open);
  return (
    <div className={wrap}>
      <PageHeader kicker="Boro 2027" title="Policies" sub="Policy register · illustrative sums insured" />
      <div className="mt-4">
        <DCard title="Active policies" sub={`${rows.length} of 2,846 shown (demo sample)`} flush menu={false}>
          <div className="hidden max-h-[68vh] overflow-auto lg:block">
            <table className="tbl" style={{ minWidth: 900 }}>
              <thead><tr><th>Policy ID</th><th>Farmer</th><th>Location</th><th style={{ textAlign: 'right' }}>Sum insured</th><th style={{ textAlign: 'right' }}>Premium</th><th>Status</th><th>Claim</th></tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.id} className={`clickable ${r.id === 'rahim' ? 'hl' : ''}`} onClick={rowClick(() => setOpen(r.id))}>
                  <td><button type="button" className="mono w7 c-forest" style={{ minHeight: 36 }} onClick={() => setOpen(r.id)}>{r.policy}</button></td><td className="w6">{r.name}</td><td>{r.place}</td>
                  <td className="num" style={{ textAlign: 'right' }}>{tk(Math.round(r.loan * 1.6))}</td><td className="num" style={{ textAlign: 'right' }}>{tk(Math.round(r.loan * 0.032))}</td>
                  <td><span className="badge b-green"><Icon name="check" />Active</span></td><td><span className={`badge ${r.claim[1]}`}>{r.claim[0]}</span></td>
                </tr>))}</tbody>
            </table>
          </div>
          <ul className="col tlist lg:hidden">{rows.map((r) => (
            <li key={r.id}><button type="button" className="col g6 w100" style={{ padding: '14px 16px', textAlign: 'left', minHeight: 44 }} onClick={() => setOpen(r.id)}>
              <span className="row between"><span className="mono w7">{r.policy}</span><span className={`badge ${r.claim[1]}`}>{r.claim[0]}</span></span><span className="t-md w7">{r.name}</span><span className="t-xs muted">{r.place} · Sum insured {tk(Math.round(r.loan * 1.6))}</span>
            </button></li>))}</ul>
        </DCard>
      </div>
      <Sheet open={!!dr} onClose={() => setOpen(null)} title={dr ? `Policy ${dr.policy}` : ''} side="bottom">
        {dr && <dl className="card ovh m-0 kv-rows">{[['Farmer', dr.name], ['Location', dr.place], ['Crop', 'Boro rice · 2027'], ['Sum insured (illustrative)', tk(Math.round(dr.loan * 1.6))], ['Premium (in the loan)', tk(Math.round(dr.loan * 0.032))], ['Policy period', '1 Jan – 31 May 2027'], ['Claim', dr.claim[0]]].map(([k, v]) => <div key={k} className="row between g12 bb" style={{ padding: '10px 14px' }}><dt className="t-sm muted">{k}</dt><dd className="t-sm w7 m-0" style={{ textAlign: 'right' }}>{v}</dd></div>)}</dl>}
      </Sheet>
    </div>
  );
}

export function Assessments() {
  const { stage, decided, pushToast } = useDemo();
  const tasks = [
    ...(stage === 'human' ? [{ id: RAHIM_ID, farmer: 'Rahim Uddin', reason: decided || 'Request a field re-visit', by: 'Farhana Islam', href: `/insurer/claims/${RAHIM_ID}/` }] : []),
    { id: 'CLM-B27-0092', farmer: 'Jashim Uddin', reason: 'Photo GPS 380 m outside the plot', by: 'Decision engine', href: '' },
    { id: 'CLM-B27-0090', farmer: 'Mokhles Mia', reason: 'Cloud cover on optical satellite pass', by: 'Decision engine', href: '' },
  ];
  return (
    <div className={wrap}>
      <PageHeader kicker="Human assessment" title="Assessments" sub="Claims escalated because AI confidence is below 70% or a reviewer asked for a closer look" />
      <ul className="mt-4 col g12">
        {tasks.map((t, i) => (
          <Reveal as="li" key={t.id} index={i}>
            <div className="card row g14 wrap" style={{ padding: 16, alignItems: 'center' }}>
              <span className="icbox icbox-l tint-amber c-amber"><Icon name="user" size="l" /></span>
              <span className="col grow g2" style={{ minWidth: 220 }}><span className="mono w7">{t.id}</span><span className="t-md w7">{t.farmer}</span><span className="t-sm muted">Flagged by {t.by}: {t.reason}</span></span>
              <span className="row g8 wrap">
                <button type="button" className="btn btn-sm btn-amber" onClick={() => pushToast(`Demo: re-visit requested for ${t.id}. The field officer is notified.`, 'ok')}><Icon name="calendar" size="s" />Schedule re-visit</button>
                {t.href ? <Link href={t.href} className="btn btn-sm btn-primary">Open review<Icon name="chev-r" size="s" /></Link> : <button type="button" className="btn btn-sm btn-outline" onClick={() => pushToast('Demo: full evidence is seeded for CLM-B27-0093 (Rahim Uddin) only', 'warn')}>Open review<Icon name="chev-r" size="s" /></button>}
              </span>
            </div>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

export function DecisionLetter({ id }: { id: string }) {
  const { stage, decided } = useDemo();
  if (id !== RAHIM_ID) return <LockedState title="Not seeded for this claim" reason="Decision letters are seeded for CLM-B27-0093 (Rahim Uddin) only in this demo." href="/insurer/queue/" cta="Back to the queue" />;
  const g = gate('insurer-decision', stage);
  if (g.state === 'locked') return <LockedState title="No decision yet" reason={g.reason} href={`/insurer/claims/${RAHIM_ID}/`} cta="Open the claim review" />;
  const approved = stage !== 'rejected';
  const audit = [['12 Apr 2027, 09:48', 'Claim received from field officer Nasrin Akter'], ['12 Apr 2027, 09:55', 'AI verification complete · confidence 0.91 · recommends approval'], ['14 Apr 2027, 11:06', `${approved ? 'Approved' : 'Rejected'} by Farhana Islam${approved ? ' · Tk 30,000' : ` · reason: ${decided || 'not given'}`}`], ['14 Apr 2027, 11:06', approved ? 'MFI notified to settle the loan first; farmer notified by Bangla SMS and voice' : 'Farmer notified by Bangla SMS with the reason']];
  return (
    <div className="page [--pw:860px]">
      <nav className="row g6 t-sm" aria-label="Breadcrumb"><Link href={`/insurer/claims/${RAHIM_ID}/`} className="c-sky w6" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>Claim review</Link><Icon name="chev-r" size="xs" className="faint" /><span className="w7" aria-current="page">Decision letter</span></nav>
      <Reveal className="card p24 col g16 mt-3">
        <div className="col g16">
          <div className="row between wrap g12"><div className="col"><span className="label">Sabuj General Insurance (demo) · decision record</span><h1 className="h1">{approved ? 'Claim approved' : 'Claim rejected'}</h1><span className="mono w7">CLM-B27-0093</span></div><span className={`badge ${approved ? 'b-green' : 'b-red'}`} style={{ height: 30, fontSize: 13 }}><Icon name={approved ? 'check-circle' : 'x-circle'} />{approved ? 'Approved' : 'Rejected'}</span></div>
          <dl className="card ovh m-0 kv-rows">{[['Farmer', 'Rahim Uddin · Shibpur, Fenarbak, Jamalganj'], ['Policy', 'KVB-POL-B27-00417'], ['Event', 'Flash flood · 11 Apr 2027'], ['Decision-maker', 'Farhana Islam, claims assessor'], ['AI recommendation', 'Approve · confidence 0.91 (advisory only)'], ['Amount', approved ? 'Tk 30,000 → loan first, remainder to bKash' : 'No payout']].map(([k, v]) => <div key={k} className="row between g12 bb" style={{ padding: '10px 14px' }}><dt className="t-sm muted">{k}</dt><dd className="t-sm w7 m-0" style={{ textAlign: 'right' }}>{v}</dd></div>)}</dl>
          <div className="col g8"><span className="label">Evidence checklist</span>{['Photo quality passed', 'Same plot confirmed (0.88 similarity)', 'Severe damage classified', 'Satellite flood corroborated (area level only)'].map((e) => <span key={e} className="row g8 t-sm"><Icon name="check-circle" size="s" className="c-leaf" />{e}</span>)}</div>
          <div className="col g8"><span className="label">Audit trail</span><ol className="col g10">{audit.map(([when, what]) => <li key={what} className="row start g10"><span className="dot" style={{ background: 'var(--sky)', marginTop: 6 }} /><span className="col"><span className="t-sm w6">{what}</span><span className="t-xs faint">{when}</span></span></li>)}</ol></div>
          <p className="t-xs faint">Demo record. Figures are illustrative.</p>
        </div>
      </Reveal>
    </div>
  );
}

export function InsurerReports() {
  const toast = useDemo((s) => s.pushToast);
  const rows: [string, number, number, string][] = [['Sunamganj', 118, 84, '2.2 d'], ['Netrokona', 61, 36, '2.7 d'], ['Kishoreganj', 34, 7, '2.9 d']];
  return (
    <div className={wrap}>
      <PageHeader kicker="Boro 2027" title="Reports" sub="Season summary for the claims team · demo data">
        <button type="button" className="btn btn-outline" onClick={() => toast('Demo: export is not connected, no file is generated', 'ok')}><Icon name="download" size="s" />Export</button>
      </PageHeader>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {[['Claims decided', '172', 'of 213 submitted'], ['Approval rate', '75%', 'human reviewers decide every claim'], ['Median time to decision', '2.4 days', '−2.4 d vs early season']].map(([l, v, s], i) => <Reveal key={l} index={i} className="dcard"><div className="col g4"><span className="t-sm w7 muted">{l}</span><span className="kpi" style={{ fontSize: 28 }}>{v}</span><span className="t-xs faint">{s}</span></div></Reveal>)}
      </div>
      <div className="mt-4"><DCard title="By district" sub="Claims, approvals and median decision time" flush menu={false}>
        <div className="overflow-auto"><table className="tbl" style={{ minWidth: 560 }}><thead><tr><th>District</th><th style={{ textAlign: 'right' }}>Claims</th><th style={{ textAlign: 'right' }}>Approved</th><th style={{ textAlign: 'right' }}>Median time</th></tr></thead><tbody>{rows.map(([d, c, a, t]) => <tr key={d}><td className="w6">{d}</td><td className="num" style={{ textAlign: 'right' }}>{c}</td><td className="num" style={{ textAlign: 'right' }}>{a}</td><td className="num" style={{ textAlign: 'right' }}>{t}</td></tr>)}</tbody></table></div>
      </DCard></div>
    </div>
  );
}
