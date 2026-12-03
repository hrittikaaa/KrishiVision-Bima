'use client';

import { AreaChart, HBars, Rings, VBars } from '@/components/charts/Charts';
import { areaData, ringData, vbarData } from '@/components/charts/builders';
import { DCard } from '@/components/charts/DCard';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { useDemo } from '@/store/demo';

export function Risk() {
  const stage = useDemo((s) => s.stage);
  const s = stage !== 'none' && stage !== 'queued' ? 1 : 0;
  const claimN = 130 + s;
  const exposure = [['Sunamganj', 1.42, '#1F4D3A'], ['Netrokona', 0.78, '#3E9B57'], ['Kishoreganj', 0.61, '#7FBF95'], ['Habiganj', 0.31, '#9CC7A8']] as const;
  const rings = ringData([
    { v: '68%', unit: 'flood-prone', label: 'Book in flood-prone unions', sub: 'Tk 2.12 of 3.12 crore', frac: 0.68, color: '#2E8FB8', track: '#DDEEF5' },
    { v: '61%', unit: 'overlap', label: 'Sunamganj book under the flood', sub: 'Simulated flood overlay', frac: 0.61, color: '#D9614C', track: '#F8DDD7' },
  ]);
  const bars = vbarData({
    title: 'Claims by crop stage at loss', aria: 'Most claims occur at pre-harvest', max: 100, ticks: [0, 25, 50, 75, 100], showVals: true,
    cats: [{ label: 'Transplant', color: '#9CC7A8' }, { label: 'Tillering', color: '#5FA06E' }, { label: 'Flowering', color: '#2C7A43' }, { label: 'Pre-harvest', color: '#C9A646' }],
    series: [{ label: 'Claims', color: '#1F4D3A', vals: [3, 7, 24, 96 + s] }],
    legend: [{ label: 'Pre-harvest losses', sub: `${Math.round(((96 + s) / claimN) * 100)}% of claims`, color: '#C9A646' }, { label: 'Earlier stages', sub: `${Math.round((34 / claimN) * 100)}% of claims`, color: '#2C7A43' }],
  });
  const recovery = areaData({
    title: 'Post-disaster loan recovery', gid: 'kvAreaRisk', color: '#1F4D3A', color2: '#D9614C', name: 'Insured loans', name2: 'Uninsured loans', tipLabels: ['Day 0', 'Day 10', 'Day 20', 'Day 30', 'Day 40', 'Day 50', 'Day 60'], aria: 'Scenario: insured loans recover to 96 percent within 60 days, uninsured loans to 41 percent',
    labels: ['Day 0', '10', '20', '30', '40', '50', '60 days'], vals: [0, 22, 58, 80, 90, 94, 96], vals2: [0, 4, 12, 20, 28, 35, 41], max: 100, ticks: [0, 25, 50, 75, 100], tickFmt: (t) => `${t}%`,
    callout: 'Insured 96%', legend: [{ style: 'background: #1F4D3A; height: 4px', label: 'Insured loans' }, { style: 'background: #D9614C; height: 4px', label: 'Uninsured (dashed)' }],
  });
  return (
    <div className="page">
      <PageHeader kicker="Exposure" title="Risk analytics" sub="Where the loan book is exposed to haor flooding" cta={{ label: 'Portfolio map', href: '/mfi/map/' }} />
      <div className="col mt-4" style={{ gap: 16 }}>
        <Reveal className="row start g10 tint-amber r-m" ><div className="row start g10" style={{ padding: '12px 14px' }}><Icon name="info" className="c-amber" /><span className="t-sm">Every figure on this page is an <b>illustrative scenario</b> for the prototype, not observed portfolio performance.</span></div></Reveal>
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr))]">
          <Reveal index={1}><DCard title="Exposure by district" sub="Insured crop loans, Tk crore" foot="Sunamganj holds 46% of the insured loan book"><HBars colA="District" colB="Tk crore" rows={exposure.map(([label, v, color]) => ({ label, v: v.toFixed(2), pct: Math.round((v / 1.42) * 100), color }))} /></DCard></Reveal>
          <Reveal index={2}><DCard title="Flood concentration" sub="Scenario values"><Rings rings={rings} legend={[{ label: 'Flood-prone unions', color: '#2E8FB8' }, { label: 'Under the 11–12 Apr flood', color: '#D9614C' }]} /></DCard></Reveal>
          <Reveal index={3}><DCard title="Claims by crop stage at loss" sub="Boro 2027 · all districts"><VBars m={bars} /></DCard></Reveal>
        </div>
        <div className="flex flex-wrap gap-4">
          <Reveal index={4} className="min-w-0 flex-[2_1_520px]"><DCard title="Post-disaster loan recovery" sub="Share of loan value repaid after the 11 Apr flash flood" foot="Illustrative scenario, not observed performance"><AreaChart m={recovery} /></DCard></Reveal>
          <Reveal index={5} className="min-w-0 flex-[1_1_300px]">
            <DCard title="Recovery at day 60" sub="Insured vs uninsured loans" menu={false} className="h-full">
              <dl className="col m-0" style={{ gap: 16 }}>
                {[['Insured loans', '96%', 'var(--forest)'], ['Uninsured loans', '41%', 'var(--coral-t)'], ['Gap', '55 pts', 'var(--ink)']].map(([k, v, c]) => (
                  <div key={k} className="col g2 bb" style={{ paddingBottom: 14 }}><dt className="t-sm muted">{k}</dt><dd className="kpi m-0" style={{ color: c }}>{v}</dd></div>
                ))}
              </dl>
            </DCard>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
