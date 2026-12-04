'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { Sheet } from '@/components/ui/Sheet';
import { PageHeader } from '@/components/shell/PageHeader';
import { useI18n } from '@/i18n';
import { loanHistory, loansFor } from '@/lib/mfi';
import { rowClick } from '@/lib/rowClick';
import { useIsDesktop } from '@/lib/useMedia';
import { useDemo } from '@/store/demo';
import { useUi } from '@/store/ui';

const PILL = { 'b-sky': 'pill-sky', 'b-amber': 'pill-amber', 'b-gray': 'pill-gray', 'b-green': 'pill-green', 'b-red': 'pill-red', 'b-forest': 'pill-green', 'b-violet': 'pill-gray' } as const;
const ini = (n: string) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);

export function LoansTable() {
  const { stage, reg } = useDemo();
  const i18n = useI18n();
  const { t, tp, f } = i18n;
  const q = useUi((s) => s.loanQ);
  const setQ = useUi((s) => s.setLoanQ);
  const desktop = useIsDesktop();
  const [open, setOpen] = useState<string | null>(null);
  const all = loansFor(stage, reg);
  const lq = q.trim().toLowerCase();
  const rows = all.filter((x) => !lq || `${x.name} ${x.policy} ${x.ref}`.toLowerCase().includes(lq));
  const dr = all.find((x) => x.id === open);

  return (
    <div className="page">
      <PageHeader kicker={t('Portfolio')} title={t('Insured loans')} sub={t('Crop loans with bundled KrishiVision Bima cover')} cta={{ label: t('Portfolio map'), href: '/mfi/map/' }} />
      <div className="col g14 mt-4">
        <Reveal className="dcard !flex-row flex-wrap items-center gap-2.5 !p-3">
          <label className="row g8 card-s grow" style={{ padding: '0 12px', minWidth: 220, background: '#fff' }}>
            <Icon name="search" className="faint" />
            <input className="input input-s" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search farmer, policy or loan reference')} aria-label={t('Search loans')} style={{ border: 0, boxShadow: 'none', padding: 0 }} />
          </label>
          <span className="t-sm muted" role="status">{t('{n} of {m} insured loans shown (demo sample)', { n: f.d(rows.length), m: f.n(2180) })}</span>
        </Reveal>

        <div className="card hidden max-h-[70vh] overflow-auto lg:block">
          <table className="tbl" style={{ minWidth: 1000 }}>
            <thead><tr><th>{t('Farmer')}</th><th>{t('Policy ID')}</th><th>{t('MFI loan ref')}</th><th>{t('Crop')}</th><th style={{ textAlign: 'right' }}>{t('Loan')}</th><th style={{ textAlign: 'right' }}>{t('Premium')}</th><th>{t('Policy')}</th><th>{t('Claim')}</th><th>{t('Repayment')}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={`clickable ${r.id === 'rahim' ? 'hl' : ''}`} onClick={rowClick(() => setOpen(r.id))}>
                  <td><button type="button" className="row g8 w7 c-forest" onClick={() => setOpen(r.id)} style={{ minHeight: 36, textAlign: 'left' }}><span className="icbox icbox-s tint" style={{ fontSize: 11, fontWeight: 800, width: 30, height: 30 }}>{ini(r.name)}</span>{t(r.name)}</button></td>
                  <td className="mono">{r.policy}</td><td className="mono">{r.ref}</td><td>{t('Boro rice')}</td>
                  <td className="num" style={{ textAlign: 'right' }}>{f.money(r.loan)}</td><td className="num" style={{ textAlign: 'right' }}>{f.money(Math.round(r.loan * 0.032))}</td>
                  <td><span className="badge b-green">{t('Active')}</span></td><td><span className={`badge ${r.claim[1]}`}>{t(r.claim[0])}</span></td>
                  <td><span className={`pill ${PILL[r.rep[1]]}`}>{f.d(t(r.rep[0]))}<span className="pill-end"><Icon name={r.rep[2]} size="xs" /></span></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="col g10 lg:hidden">
          {rows.map((r) => (
            <li key={r.id}>
              <button type="button" className="card col g8 w100" onClick={() => setOpen(r.id)} style={{ padding: 14, textAlign: 'left', minHeight: 44, ...(r.id === 'rahim' ? { borderColor: 'var(--leaf)' } : {}) }}>
                <span className="row between g8"><span className="row g10"><span className="icbox icbox-s tint" style={{ fontWeight: 800 }}>{ini(r.name)}</span><span className="col"><span className="t-md w7">{t(r.name)}</span><span className="t-xs muted">{tp(r.place)}</span></span></span><Icon name="chev-r" className="faint" /></span>
                <span className="row between g8 t-xs muted"><span className="mono">{r.policy}</span><span className="num w7" style={{ color: 'var(--ink)' }}>{f.money(r.loan)}</span></span>
                <span className="row g6 wrap"><span className={`badge ${r.claim[1]}`}>{t(r.claim[0])}</span><span className={`badge ${r.rep[1]}`}><Icon name={r.rep[2]} />{f.d(t(r.rep[0]))}</span></span>
              </button>
            </li>
          ))}
        </ul>
        {rows.length === 0 && <p className="card p20 t-sm muted" role="status">{t('No loans match “{q}”.', { q })}</p>}
      </div>

      <Sheet open={!!dr} onClose={() => setOpen(null)} title={t('Farmer loan record')} side={desktop ? 'right' : 'bottom'}>
        {dr && (
          <div className="col g14">
            <div className="row g12"><span className="icbox icbox-l tint c-forest" style={{ fontWeight: 800 }}>{ini(dr.name)}</span><div className="col"><span className="h2">{t(dr.name)}</span><span className="t-xs muted">{tp(dr.place)}</span></div></div>
            <dl className="card ovh m-0 kv-rows">
              {[[t('Policy ID'), dr.policy], [t('MFI loan reference'), dr.ref], [t('Crop loan'), f.money(dr.loan)], [t('Disbursed'), dr.fresh ? t('Today') : t('6 Jan 2027')], [t('Premium (in loan)'), f.money(Math.round(dr.loan * 0.032))], [t('Sum insured'), f.money(Math.round(dr.loan * 1.6))], [t('Repayment'), f.d(t(dr.rep[0]))], [t('Claim'), t(dr.claim[0])]].map(([k, v]) => (
                <div key={k} className="row between g12 bb" style={{ padding: '10px 14px' }}><dt className="t-sm muted">{k}</dt><dd className="t-sm w7 m-0" style={{ textAlign: 'right' }}>{v}</dd></div>
              ))}
            </dl>
            <span className="label">{t('Claim history')}</span>
            <ul className="col g10">{loanHistory(dr, stage, i18n).map((h) => <li key={h.t} className="row start g10"><span className="dot" style={{ background: h.dot, marginTop: 6 }} /><div className="col"><span className="t-sm w6">{h.t}</span><span className="t-xs faint">{h.when}</span></div></li>)}</ul>
            {dr.id === 'rahim' && <Link href="/mfi/payouts/" className="btn btn-primary" onClick={() => setOpen(null)}>{t('Open payout waterfall')}<Icon name="arrow-r" size="s" /></Link>}
          </div>
        )}
      </Sheet>
    </div>
  );
}
