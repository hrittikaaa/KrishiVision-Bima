'use client';

import { AreaChart, HBars, Rings, VBars } from '@/components/charts/Charts';
import { areaData, ringData, vbarData } from '@/components/charts/builders';
import { DCard } from '@/components/charts/DCard';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';

export function Risk() {
  const stage = useDemo((s) => s.stage);
  const { t, f } = useI18n();
  const s = stage !== 'none' && stage !== 'queued' ? 1 : 0;
  const claimN = 130 + s;
  const exposure = [['Sunamganj', 1.42, '#1F4D3A'], ['Netrokona', 0.78, '#3E9B57'], ['Kishoreganj', 0.61, '#7FBF95'], ['Habiganj', 0.31, '#9CC7A8']] as const;
  const rings = ringData([
    { v: '68%', unit: t('flood-prone'), label: t('Book in flood-prone unions'), sub: t('Tk {a} of {b} crore', { a: f.d('2.12'), b: f.d('3.12') }), frac: 0.68, color: '#2E8FB8', track: '#DDEEF5' },
    { v: '61%', unit: t('overlap'), label: t('Sunamganj book under the flood'), sub: t('Simulated flood overlay'), frac: 0.61, color: '#D9614C', track: '#F8DDD7' },
  ]);
  const bars = vbarData({
    title: t('Claims by crop stage at loss'), aria: t('Most claims occur at pre-harvest'), max: 100, ticks: [0, 25, 50, 75, 100], showVals: true,
    cats: [{ label: t('Transplant'), color: '#9CC7A8' }, { label: t('Tillering'), color: '#5FA06E' }, { label: t('Flowering'), color: '#2C7A43' }, { label: t('Pre-harvest'), color: '#C9A646' }],
    series: [{ label: t('Claims'), color: '#1F4D3A', vals: [3, 7, 24, 96 + s] }],
    legend: [{ label: t('Pre-harvest losses'), sub: t('{p}% of claims', { p: f.d(Math.round(((96 + s) / claimN) * 100)) }), color: '#C9A646' }, { label: t('Earlier stages'), sub: t('{p}% of claims', { p: f.d(Math.round((34 / claimN) * 100)) }), color: '#2C7A43' }],
  });
  const recovery = areaData({
    title: t('Post-disaster loan recovery'), gid: 'kvAreaRisk', color: '#1F4D3A', color2: '#D9614C', name: t('Insured loans'), name2: t('Uninsured loans'), tipLabels: [0, 10, 20, 30, 40, 50, 60].map((d) => t('Day {n}', { n: f.d(d) })), aria: t('Scenario: insured loans recover to {a} percent within 60 days, uninsured loans to {b} percent', { a: f.d(96), b: f.d(41) }),
    labels: [t('Day {n}', { n: f.d(0) }), '10', '20', '30', '40', '50', t('60 days')], vals: [0, 22, 58, 80, 90, 94, 96], vals2: [0, 4, 12, 20, 28, 35, 41], max: 100, ticks: [0, 25, 50, 75, 100], tickFmt: (n) => `${f.d(n)}%`,
    callout: t('Insured {p}', { p: f.d('96%') }), legend: [{ style: 'background: #1F4D3A; height: 4px', label: t('Insured loans') }, { style: 'background: #D9614C; height: 4px', label: t('Uninsured (dashed)') }],
  });
  return (
    <div className="page">
      <PageHeader kicker={t('Exposure')} title={t('Risk analytics')} sub={t('Where the loan book is exposed to haor flooding')} cta={{ label: t('Portfolio map'), href: '/mfi/map/' }} />
      <div className="col mt-4" style={{ gap: 16 }}>
        <Reveal className="row start g10 tint-amber r-m" ><div className="row start g10" style={{ padding: '12px 14px' }}><Icon name="info" className="c-amber" /><span className="t-sm">{t('Every figure on this page is an illustrative scenario for the prototype, not observed portfolio performance.')}</span></div></Reveal>
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr))]">
          <Reveal index={1}><DCard title={t('Exposure by district')} sub={t('Insured crop loans, Tk crore')} foot={t('Sunamganj holds {p} of the insured loan book', { p: f.d('46%') })}><HBars colA={t('District')} colB={t('Tk crore')} rows={exposure.map(([label, v, color]) => ({ label: t(label), v: f.d(v.toFixed(2)), pct: Math.round((v / 1.42) * 100), color }))} /></DCard></Reveal>
          <Reveal index={2}><DCard title={t('Flood concentration')} sub={t('Scenario values')}><Rings rings={rings} legend={[{ label: t('Flood-prone unions'), color: '#2E8FB8' }, { label: t('Under the 11–12 Apr flood'), color: '#D9614C' }]} /></DCard></Reveal>
          <Reveal index={3}><DCard title={t('Claims by crop stage at loss')} sub={t('Boro 2027 · all districts')}><VBars m={bars} /></DCard></Reveal>
        </div>
        <div className="flex flex-wrap gap-4">
          <Reveal index={4} className="min-w-0 flex-[2_1_520px]"><DCard title={t('Post-disaster loan recovery')} sub={t('Share of loan value repaid after the 11 Apr flash flood')} foot={t('Illustrative scenario, not observed performance')}><AreaChart m={recovery} /></DCard></Reveal>
          <Reveal index={5} className="min-w-0 flex-[1_1_300px]">
            <DCard title={t('Recovery at day 60')} sub={t('Insured vs uninsured loans')} menu={false} className="h-full">
              <dl className="col m-0" style={{ gap: 16 }}>
                {[['Insured loans', '96%', 'var(--forest)'], ['Uninsured loans', '41%', 'var(--coral-t)'], ['Gap', '55 pts', 'var(--ink)']].map(([k, v, c]) => (
                  <div key={k} className="col g2 bb" style={{ paddingBottom: 14 }}><dt className="t-sm muted">{t(k)}</dt><dd className="kpi m-0" style={{ color: c }}>{f.d(t(v))}</dd></div>
                ))}
              </dl>
            </DCard>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
