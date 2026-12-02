'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { DCard } from '@/components/charts/DCard';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { confMeta, STATUS_META, TYPE_ICON, type ClaimRow } from '@/data/claims';
import { claimRowsFor, DEFAULT_FILTERS, filterRows, synced, type ClaimFilters } from '@/lib/insurer';
import { useDemo } from '@/store/demo';
import { useIsDesktop } from '@/lib/useMedia';
import { useUi } from '@/store/ui';

const PILL = { 'b-sky': 'pill-sky', 'b-amber': 'pill-amber', 'b-gray': 'pill-gray', 'b-green': 'pill-green', 'b-red': 'pill-red', 'b-forest': 'pill-green', 'b-violet': 'pill-gray' } as const;
const SEV = { Severe: 'b-red', Moderate: 'b-amber', Low: 'b-gray', '—': 'b-gray' } as const;
const TABS = [['all', 'All', 'list'], ['ai', 'AI Verified', 'cpu'], ['human', 'Human Review', 'user'], ['pending', 'Pending', 'hourglass'], ['approved', 'Approved', 'check'], ['rejected', 'Rejected', 'x-circle']] as const;

export function QueuePage() {
  const { stage, pushToast } = useDemo();
  const desktop = useIsDesktop();
  const q = useUi((s) => s.q);
  const setQ = useUi((s) => s.setQ);
  const [f, setF] = useState<ClaimFilters>(DEFAULT_FILTERS);
  const filters = { ...f, q };
  const rows = claimRowsFor(stage);
  const { shown, counts } = filterRows(rows, filters);
  const awaiting = rows.filter((x) => ['ai', 'human', 'pending'].includes(x.st)).length;
  const clear = () => { setQ(''); setF(DEFAULT_FILTERS); };
  const sel = (k: keyof ClaimFilters, w: number, label: string, opts: [string, string][]) => (
    <label className="row g6"><span className="t-xs w7 faint">{label}</span>
      <select className="input input-s" value={f[k] as string} onChange={(e) => setF({ ...f, [k]: e.target.value })} style={{ width: w }}>{opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </label>
  );
  const open = (r: ClaimRow) => (r.rahim ? undefined : () => pushToast('Demo: full evidence is seeded for CLM-B27-0093 (Rahim Uddin) only', 'warn'));

  return (
    <div className="mx-auto w-full max-w-[1600px] px-3 pb-6 pt-3 md:px-4 lg:px-6">
      <PageHeader kicker="Boro 2027" title="Claims queue" sub="AI scores are simulated · the final decision is always made by a reviewer" cta={synced(stage) ? { label: 'Review CLM-B27-0093', href: '/insurer/claims/CLM-B27-0093/' } : { label: 'Back to overview', href: '/insurer/' }} />
      <div className="col g16 mt-4">
        <Reveal className="dcard col g12" >
          <div className="row g10 wrap">
            <label className="row g8 card-s grow md:hidden" style={{ padding: '0 12px', minWidth: 200, background: '#fff' }}>
              <Icon name="search" className="faint" />
              <input className="input input-s" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search claim ID, farmer or upazila" aria-label="Search claims" style={{ border: 0, boxShadow: 'none', padding: 0 }} />
            </label>
            {sel('district', 140, 'District', [['all', 'All'], ['Sunamganj', 'Sunamganj'], ['Netrokona', 'Netrokona'], ['Kishoreganj', 'Kishoreganj']])}
            {sel('type', 160, 'Damage', [['all', 'All types'], ['Flash flood', 'Flash flood'], ['Flood', 'Flood'], ['Hail', 'Hail'], ['Storm lodging', 'Storm lodging'], ['Pest damage', 'Pest damage']])}
            {sel('sev', 120, 'Severity', [['all', 'All'], ['Severe', 'Severe'], ['Moderate', 'Moderate'], ['Low', 'Low']])}
            {sel('date', 150, 'Date', [['season', 'Whole season'], ['recent', '10–12 Apr only']])}
            <button type="button" className="btn btn-sm btn-ghost" onClick={clear}><Icon name="x" size="s" />Clear</button>
          </div>
          <div className="row g6 wrap" role="group" aria-label="Filter by status">
            {TABS.map(([k, label, icon]) => (
              <button key={k} type="button" className={`chip chip-s ${f.status === k ? 'on' : ''}`} aria-pressed={f.status === k} onClick={() => setF({ ...f, status: k as ClaimFilters['status'] })}>
                <Icon name={icon} size="xs" />{label}<span className="faint num">{counts[k as keyof typeof counts]}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <DCard title="Claims" sub={`${shown.length} shown · ${awaiting} awaiting a decision`} className="!gap-0 !p-0 overflow-hidden">
          {/* desktop: sticky-header table */}
          <div className="hidden max-h-[68vh] overflow-auto lg:block">
            <table className="tbl" style={{ minWidth: 1080 }}>
              <thead><tr>{['Claim ID', 'Farmer', 'Location', 'Crop', 'Disaster', 'Submitted', 'AI confidence', 'Severity', 'Status'].map((h) => <th key={h} scope="col">{h}</th>)}<th scope="col"><span className="sr-only">Action</span></th></tr></thead>
              <tbody>
                {shown.map((r) => {
                  const sm = STATUS_META[r.st];
                  const cm = r.conf != null ? confMeta(r.conf) : null;
                  return (
                    <tr key={r.id} className={r.rahim ? 'hl' : ''}>
                      <td><span className="row g10"><span className="icbox icbox-s tint c-forest" style={{ width: 30, height: 30 }}><Icon name={TYPE_ICON[r.type]} size="xs" /></span><motion.span layoutId={r.rahim && desktop ? 'claim-0093' : undefined} className="mono w7">{r.id}</motion.span>{r.rahim && (stage === 'verifying' || stage === 'review') && <span className="badge b-forest" style={{ height: 20, fontSize: 10.5 }}>NEW</span>}</span></td>
                      <td className="w6">{r.farmer}</td>
                      <td><span className="col"><span>{r.upazila}</span><span className="t-xs faint">{r.district}</span></span></td>
                      <td>Boro rice</td>
                      <td><span className="row g6"><Icon name={TYPE_ICON[r.type]} size="s" className="faint" />{r.type}</span></td>
                      <td className="num">{r.day} Apr 2027</td>
                      <td>{cm ? (
                        <span className="col g4" style={{ width: 130 }}><span className="row between t-xs"><b className="num">{Math.round(r.conf! * 100)}%</b><span className={`${cm.cls} w7`}>{cm.label}</span></span><span className="bar bar-s"><i style={{ width: `${Math.round(r.conf! * 100)}%`, background: cm.color }} /></span></span>
                      ) : <span className="row g6 t-xs c-sky w7"><Icon name="refresh" size="xs" className="spin" />Verifying…</span>}</td>
                      <td><span className={`badge ${SEV[r.sev]}`}>{r.sev}</span></td>
                      <td><span className={`pill ${PILL[sm.badge]}`}>{sm.label}<span className="pill-end"><Icon name={sm.icon} size="xs" /></span></span></td>
                      <td>{r.rahim
                        ? <Link href="/insurer/claims/CLM-B27-0093/" className="btn btn-sm btn-primary">Review<Icon name="chev-r" size="s" /></Link>
                        : <button type="button" className="btn btn-sm btn-outline" onClick={open(r)}>Review<Icon name="chev-r" size="s" /></button>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* mobile / tablet: card list */}
          <ul className="col lg:hidden">
            {shown.map((r) => {
              const sm = STATUS_META[r.st];
              const cm = r.conf != null ? confMeta(r.conf) : null;
              const body = (
                <>
                  <span className="row between g8"><span className="mono w7">{r.id}</span><span className={`badge ${sm.badge}`}><Icon name={sm.icon} />{sm.label}</span></span>
                  <span className="t-md w7">{r.farmer}</span>
                  <span className="t-xs muted row g6 wrap"><Icon name={TYPE_ICON[r.type]} size="xs" />{r.type} · {r.upazila}, {r.district} · {r.day} Apr</span>
                  <span className="row between g8">
                    {cm ? <span className={`t-xs w7 ${cm.cls}`}>AI {Math.round(r.conf! * 100)}% · {cm.label}</span> : <span className="t-xs c-sky w7 row g6"><Icon name="refresh" size="xs" className="spin" />Verifying…</span>}
                    <span className={`badge ${SEV[r.sev]}`}>{r.sev}</span>
                  </span>
                </>
              );
              return (
                <motion.li layoutId={r.rahim && !desktop ? 'claim-0093' : undefined} key={r.id} className={`bb ${r.rahim ? 'tr hl' : ''}`} style={r.rahim ? { background: 'linear-gradient(90deg,rgba(62,155,87,.10),rgba(62,155,87,.03))' } : undefined}>
                  {r.rahim
                    ? <Link href="/insurer/claims/CLM-B27-0093/" className="col g6" style={{ padding: '14px 16px', minHeight: 44 }}>{body}</Link>
                    : <button type="button" className="col g6 w100" style={{ padding: '14px 16px', textAlign: 'left', minHeight: 44 }} onClick={open(r)}>{body}</button>}
                </motion.li>
              );
            })}
          </ul>
          {shown.length === 0 && (
            <div className="col center g8 p28" style={{ textAlign: 'center' }}>
              <span className="icbox tint"><Icon name="search" /></span><span className="t-md w7">No claims match these filters</span>
              <button type="button" className="btn btn-sm btn-outline" onClick={clear}>Clear filters</button>
            </div>
          )}
        </DCard>
        <div className="row g16 wrap t-xs muted">
          <span className="row g6"><span className="legend-sw" style={{ background: 'var(--leaf)' }} />High ≥ 85%</span>
          <span className="row g6"><span className="legend-sw" style={{ background: 'var(--sky)' }} />Medium 70–84%</span>
          <span className="row g6"><span className="legend-sw" style={{ background: 'var(--amber)' }} />Low &lt; 70% → human review</span>
          <span>Confidence is the decision engine&apos;s combined score, not a probability of loss.</span>
        </div>
      </div>
    </div>
  );
}
