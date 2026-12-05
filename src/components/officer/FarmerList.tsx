'use client';

import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { OFFICER_FARMERS } from '@/data/farmers';
import { useI18n } from '@/i18n';
import type { BadgeKind } from '@/lib/types';
import { useDemo } from '@/store/demo';
import { useUi } from '@/store/ui';

const RAHIM_STATUS: Record<string, [string, BadgeKind]> = {
  none: ['Claim to file', 'b-amber'], queued: ['Claim saved offline', 'b-amber'], verifying: ['AI verifying', 'b-sky'], review: ['With insurer', 'b-sky'],
  human: ['Human review', 'b-amber'], approved: ['Approved', 'b-green'], paid: ['Paid', 'b-green'], rejected: ['Rejected', 'b-red'],
};

export function FarmerList() {
  const { stage, reg, plot, pushToast } = useDemo();
  const { t, tp, f: fm } = useI18n();
  const q = useUi((s) => s.farmerQ);
  const setQ = useUi((s) => s.setFarmerQ);
  const [rs, rb] = RAHIM_STATUS[stage];
  const all = [
    { id: 'rahim', ini: 'RU', name: 'Rahim Uddin', place: 'Shibpur, Fenarbak', plot: 'PLT-…0417-A', status: rs, badge: rb, photos: '4 of 4 photos', href: '/officer/farmers/rahim/', plotPending: false },
    ...(reg.done ? [{ id: 'jahanara', ini: 'JB', name: reg.name, place: `${reg.village}, ${reg.union}`, plot: 'PLT-…0431-A', status: plot.saved ? 'Baseline photo due' : 'Plot boundary needed', badge: 'b-amber' as BadgeKind, photos: '0 of 4 photos', href: '/officer/farmers/jahanara/', plotPending: !plot.saved }] : []),
    // Farmers still waiting for their plot boundary open the plot map; the rest open their profile.
    ...OFFICER_FARMERS.map((f) => ({ ...f, plotPending: !!f.plotPending, href: f.plotPending ? '/officer/plot/' : `/officer/farmers/${f.id}/` })),
  ];
  const pending = all.filter((f) => f.plotPending).length;
  // Farmers who still need a plot come first (Array.sort is stable, so the rest keep their order).
  const rows = [...all].sort((a, b) => Number(b.plotPending) - Number(a.plotPending))
    .filter((f) => !q.trim() || `${f.name} ${f.place} ${f.plot}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="page">
      <PageHeader desktopOnly kicker={pending > 0 ? `${t('Jamalganj · 42 farmers')} · ${t('{n} plots to register', { n: fm.d(pending) })}` : t('Jamalganj · 42 farmers')} title={t('My farmers')} />
      <div className="col g12 lg:mt-4">
        <label className="row g8 card-s" style={{ padding: '0 12px', background: '#fff' }}>
          <Icon name="search" className="faint" />
          <input className="input" placeholder={t('Search farmers, plots, villages')} aria-label={t('Search farmers')} value={q} onChange={(e) => setQ(e.target.value)} style={{ border: 0, boxShadow: 'none', padding: 0, minHeight: 48 }} />
        </label>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-2">
          {rows.map((f, i) => {
            const body = (
              <>
                <span className="icbox" style={{ background: 'var(--sage)', color: 'var(--forest)', fontWeight: 800 }}>{f.ini}</span>
                <span className="col grow g2 min-w-0">
                  <span className="t-md w7">{t(f.name)}</span>
                  <span className="t-xs muted">{tp(f.place)} · {f.plot === 'Plot not registered' ? t(f.plot) : <span className="mono">{f.plot}</span>}</span>
                  <span className="row g6 wrap" style={{ marginTop: 4 }}><span className={`badge ${f.badge}`}>{t(f.status)}</span><span className="t-xs faint">{fm.d(t(f.photos))}</span></span>
                </span>
                <Icon name="chev-r" className="faint" />
              </>
            );
            const st = { padding: '12px 14px', textAlign: 'left' as const };
            return (
              <Reveal key={f.id} index={i}>
                {f.href
                  ? <Link href={f.href} className="card row g12 hov" style={st}>{body}</Link>
                  : <button type="button" className="card row g12 hov w100" style={st} onClick={() => pushToast('Demo: detailed records are seeded for Rahim and new enrolments', 'warn')}>{body}</button>}
              </Reveal>
            );
          })}
          {rows.length === 0 && <p className="card p20 t-sm muted">{t('No farmers match “{q}”.', { q })}</p>}
        </div>
      </div>
    </div>
  );
}
