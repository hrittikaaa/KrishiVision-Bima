'use client';

import Link from 'next/link';
import { AreaChart, Donut, HBars, Rings, VBars } from '@/components/charts/Charts';
import { areaData, donutData, ringData, vbarData } from '@/components/charts/builders';
import { DCard } from '@/components/charts/DCard';
import { AiImage } from '@/components/ui/AiImage';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { UPA, UPA_SHORT, CLAIM_DOTS, expFill } from '@/data/geo';
import { IMG } from '@/data/images';
import { insurerActivity, awaitingCount } from '@/lib/activity';
import { insurerKpis, synced } from '@/lib/insurer';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';
import { KpiCard } from './KpiCard';

export function InsurerOverview() {
  const stage = useDemo((s) => s.stage);
  const i18n = useI18n();
  const { t, f } = i18n;
  const s1 = synced(stage) ? 1 : 0;
  const awaitingN = 36 + (['verifying', 'review', 'human'].includes(stage) ? 1 : 0);
  const humanN = 29 + (stage === 'human' ? 1 : 0);
  const decided = stage === 'approved' || stage === 'paid';

  const typeBars = vbarData({
    title: t('Claims by damage type'), aria: t('Flood and flash flood {a} claims, hail {b}, storm lodging {c}, pest damage {d}', { a: f.d(128 + s1), b: f.d(38), c: f.d(29), d: f.d(19) }), max: 150, ticks: [0, 50, 100, 150], showVals: true,
    cats: [{ label: t('Flood'), color: '#1F4D3A' }, { label: t('Hail'), color: '#7FBF95' }, { label: t('Lodging'), color: '#D69A22' }, { label: t('Pest'), color: '#D9614C' }],
    series: [{ label: t('Claims'), color: '#1F4D3A', vals: [128 + s1, 38, 29, 19] }],
    legend: [{ label: t('Flood & flash flood'), sub: t('{n} claims', { n: f.d(128 + s1) }), color: '#1F4D3A' }, { label: t('Hail'), sub: t('{n} claims', { n: f.d(38) }), color: '#7FBF95' }, { label: t('Storm lodging'), sub: t('{n} claims', { n: f.d(29) }), color: '#D69A22' }, { label: t('Pest damage'), sub: t('{n} claims', { n: f.d(19) }), color: '#D9614C' }],
  });
  const donut = donutData({
    title: t('Claim status mix'), unit: t('claims'), aria: t('Claims by status: approved, awaiting decision, human review, rejected'),
    segs: [
      { label: t('Approved'), v: 127 + (decided ? 1 : 0), color: '#3E9B57' }, { label: t('Awaiting decision'), v: 36 + (stage === 'verifying' || stage === 'review' ? 1 : 0), color: '#2E8FB8' },
      { label: t('Human review'), v: humanN, color: '#D69A22' }, { label: t('Rejected'), v: 21 + (stage === 'rejected' ? 1 : 0), color: '#D9614C' },
    ],
  });
  const pipe = [['Photo quality gate', 97], ['Same-plot check', 93], ['Damage classified', 88], ['Satellite consistent', 84], ['Auto-recommended', 71]]
    .map(([label, p], i) => ({ label: t(label as string), v: `${p}%`, pct: p as number, color: i < 2 ? '#1F4D3A' : i < 4 ? '#3E9B57' : '#2E8FB8' }));
  const area = areaData({
    title: t('Claim processing performance'), gid: 'kvAreaIns', color: '#2E8FB8', name: t('Median days to decision'), aria: t('Median processing time fell from {a} to {b} days while weekly claims rose to {c}', { a: f.d('4.8'), b: f.d('2.4'), c: f.d(102) }),
    labels: ['1 Mar', '8 Mar', '15 Mar', '22 Mar', '29 Mar', '5 Apr'].map((x) => t(x)), vals: [4.8, 4.1, 3.6, 3.2, 2.9, 2.4], max: 6, ticks: [0, 2, 4, 6], tickFmt: (n) => t('{n} d', { n: f.d(n) }),
    bars: [6, 9, 14, 22, 61, 102], barMax: 110, callout: t('2.4 days'), legend: [{ style: 'background: #2E8FB8; height: 4px', label: t('Median days') }, { style: 'background: #DCE7DE', label: t('Claims received') }],
  });
  const rings = ringData([
    { v: String(awaitingN), unit: t('awaiting'), label: t('Awaiting decision'), sub: t('Target: under 48 h'), frac: awaitingN / 60, color: '#1F4D3A', track: '#DCE7DE' },
    { v: String(humanN), unit: t('escalated'), label: t('Human assessment'), sub: t('AI confidence below 70%'), frac: humanN / 45, color: '#D69A22', track: '#F6E7C7' },
  ]);
  const activity = insurerActivity(stage, i18n);

  return (
    <div className="page">
      <PageHeader kicker={t('Claims command centre')} title={t('Overview')} sub={t('Wed, 14 Apr 2027 · flash-flood event in Sunamganj and Netrokona haors since 11 Apr')} cta={{ label: t('Open claims queue'), href: '/insurer/queue/' }} />
      <p className="t-xs faint mt-1">{t('All figures are demo data, not real statistics. {n} claims need a decision.', { n: f.d(awaitingCount(stage)) })}</p>

      <div className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr))]">
        {insurerKpis(stage, i18n).map((k, i) => <KpiCard key={k.label} {...k} index={i} />)}
      </div>

      <div className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
        <Reveal index={2}><DCard title={t('Claims by damage type')} sub={t('Boro 2027 season to date · demo data')}><VBars m={typeBars} /></DCard></Reveal>
        <Reveal index={3}><DCard title={t('Claim status mix')} sub={t('All claims · Boro 2027')}><Donut m={donut} /></DCard></Reveal>
        <Reveal index={4}><DCard title={t('AI verification pass rates')} sub={t('Share of claims clearing each stage')} foot={t('Claims that fail a stage go to a human assessor · simulated')}><HBars rows={pipe} colA={t('Pipeline stage')} colB={t('Pass rate')} /></DCard></Reveal>
      </div>

      <div className="mt-4 flex flex-wrap gap-4">
        <Reveal index={5} className="min-w-0 flex-[2_1_520px]"><DCard title={t('Claim processing performance')} sub={t('Median days from submission to decision, weekly')} foot={t('Demo data · bars show weekly claim volume')}><AreaChart m={area} /></DCard></Reveal>
        <Reveal index={6} className="min-w-0 flex-[1_1_320px]"><DCard title={t('Review workload')} sub={t('Live queue for the assessor team')}><Rings rings={rings} legend={[{ label: t('Insurer reviewers'), color: '#1F4D3A' }, { label: t('Human assessors'), color: '#D69A22' }]} /></DCard></Reveal>
      </div>

      <div className="mt-4 flex flex-wrap items-stretch gap-4">
        <Reveal index={7} className="min-w-0 flex-[3_1_520px]">
          <section className="dcard !gap-0 !p-0 overflow-hidden" aria-label={t('Insured areas and open claims')}>
            <div className="dcard-h" style={{ padding: '18px 20px 14px' }}>
              <div className="col g2"><h3 className="dcard-t">{t('Insured areas & open claims')}</h3><p className="dcard-s">{t('Sunamganj district · schematic boundaries')}</p></div>
              <Link href="/insurer/queue/" className="btn btn-sm btn-outline">{t('View claims')}</Link>
            </div>
            <div className="rel" style={{ aspectRatio: '1200 / 900', background: '#E8ECE0' }}>
              <AiImage img={IMG.district} className="fill" tag="full" style={{ position: 'absolute', inset: 0 }} />
              <svg viewBox="0 0 1200 900" className="absolute inset-0 h-full w-full" role="img" aria-label={t('Insured upazilas shaded and open claims marked')}>
                {UPA.map((u) => <path key={u.name} d={u.d} fill={expFill(u.exp)} fillOpacity={0.5} stroke="#fff" strokeWidth={2.5} />)}
                {CLAIM_DOTS.filter((d) => !('rahim' in d) || s1).map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.fill} fillOpacity={0.85} stroke="#fff" strokeWidth={3} />)}
                <g fontFamily="var(--font-sans), sans-serif" fontSize={20} fontWeight={700} fill="#14202B" paintOrder="stroke" stroke="#fff" strokeWidth={5}>
                  {UPA.map((u) => <text key={u.name} x={u.cx} y={u.cy + 6} textAnchor="middle">{t(UPA_SHORT[u.name] ?? u.name)}</text>)}
                </g>
              </svg>
              <Glass className="absolute bottom-3 right-3 col g4 px-3 py-2.5" style={{ ['--lg-r' as string]: '14px' }}>
                <span className="row g6 t-xs w6"><span className="dot" style={{ background: '#D9614C', width: 10, height: 10 }} />{t('Flood claims')}</span>
                <span className="row g6 t-xs w6"><span className="dot" style={{ background: '#D69A22', width: 10, height: 10 }} />{t('Other damage')}</span>
                <span className="row g6 t-xs w6"><span className="legend-sw" style={{ background: '#2C6E4A', opacity: 0.6 }} />{t('Higher insured value')}</span>
              </Glass>
            </div>
          </section>
        </Reveal>
        <Reveal index={8} className="min-w-0 flex-[2_1_340px]">
          <section className="dcard" style={{ gap: 4 }} aria-label={t('Recent activity')}>
            <div className="dcard-h" style={{ marginBottom: 8 }}><div className="col g2"><h3 className="dcard-t">{t('Recent activity')}</h3><p className="dcard-s">{t('Simulated live feed')}</p></div><span className="badge b-sky"><Icon name="refresh" />{t('Live')}</span></div>
            <ul>
              {activity.map((a, i) => (
                <li key={i} className="row start g12 bb" style={{ padding: '10px 0' }}>
                  <span className={`icbox icbox-s ${a.tint}`}><Icon name={a.icon} size="s" /></span>
                  <span className="col grow"><span className="t-sm"><b>{a.who}</b> {a.what}</span><span className="t-xs faint">{a.time}</span></span>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
