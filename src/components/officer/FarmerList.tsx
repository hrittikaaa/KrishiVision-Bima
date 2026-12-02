'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { OFFICER_FARMERS } from '@/data/farmers';
import type { BadgeKind } from '@/lib/types';
import { useDemo } from '@/store/demo';

const RAHIM_STATUS: Record<string, [string, BadgeKind]> = {
  none: ['Claim to file', 'b-amber'], queued: ['Claim saved offline', 'b-amber'], verifying: ['AI verifying', 'b-sky'], review: ['With insurer', 'b-sky'],
  human: ['Human review', 'b-amber'], approved: ['Approved', 'b-green'], paid: ['Paid', 'b-green'], rejected: ['Rejected', 'b-red'],
};

export function FarmerList() {
  const { stage, reg, plot, pushToast } = useDemo();
  const [q, setQ] = useState('');
  const [rs, rb] = RAHIM_STATUS[stage];
  const rows = [
    { id: 'rahim', ini: 'RU', name: 'Rahim Uddin', place: 'Shibpur, Fenarbak', plot: 'PLT-…0417-A', status: rs, badge: rb, photos: '4 of 4 photos', href: '/officer/farmers/rahim/' },
    ...(reg.done ? [{ id: 'jahanara', ini: 'JB', name: reg.name, place: `${reg.village}, ${reg.union}`, plot: 'PLT-…0431-A', status: plot.saved ? 'Baseline photo due' : 'Plot boundary needed', badge: 'b-amber' as BadgeKind, photos: '0 of 4 photos', href: '/officer/farmers/jahanara/' }] : []),
    ...OFFICER_FARMERS.map((f) => ({ ...f, href: `/officer/farmers/${f.id}/` })),
  ].filter((f) => !q.trim() || `${f.name} ${f.place} ${f.plot}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="mx-auto w-full max-w-[1280px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6">
      <PageHeader desktopOnly kicker="Jamalganj · 42 farmers" title="My farmers" />
      <div className="col g12 lg:mt-4">
        <label className="row g8 card-s" style={{ padding: '0 12px', background: '#fff' }}>
          <Icon name="search" className="faint" />
          <input className="input" placeholder="Search farmers, plots, villages" aria-label="Search farmers" value={q} onChange={(e) => setQ(e.target.value)} style={{ border: 0, boxShadow: 'none', padding: 0, minHeight: 48 }} />
        </label>
        <div className="grid gap-3 lg:grid-cols-2">
          {rows.map((f, i) => {
            const body = (
              <>
                <span className="icbox" style={{ background: 'var(--sage)', color: 'var(--forest)', fontWeight: 800 }}>{f.ini}</span>
                <span className="col grow g2">
                  <span className="t-md w7">{f.name}</span>
                  <span className="t-xs muted">{f.place} · <span className="mono">{f.plot}</span></span>
                  <span className="row g6" style={{ marginTop: 4 }}><span className={`badge ${f.badge}`}>{f.status}</span><span className="t-xs faint">{f.photos}</span></span>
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
          {rows.length === 0 && <p className="card p20 t-sm muted">No farmers match “{q}”.</p>}
        </div>
      </div>
    </div>
  );
}
