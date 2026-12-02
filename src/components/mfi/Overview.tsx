'use client';

import { AreaChart, Donut, HBars, Rings, VBars } from '@/components/charts/Charts';
import { areaData, donutData, ringData, vbarData } from '@/components/charts/builders';
import { DCard } from '@/components/charts/DCard';
import { KpiCard } from '@/components/insurer/KpiCard';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { num } from '@/lib/format';
import { mfiKpis } from '@/lib/mfi';
import { useDemo } from '@/store/demo';

export function MfiOverview() {
  const { stage, reg } = useDemo();
  const s = stage !== 'none' && stage !== 'queued' ? 1 : 0;
  const ap = stage === 'approved' || stage === 'paid' ? 1 : 0;
  const paid = stage === 'paid';
  const claimN = 130 + s;
  const apprN = 97 + ap;

  const district = vbarData({
    title: 'Insured loans by district', aria: 'Crop loans and sum insured by district: Sunamganj highest, then Netrokona, Kishoreganj and Habiganj', max: 2.5, ticks: [0, 1, 2], tickFmt: (t) => `${t} Cr`,
    cats: [{ label: 'Sunamganj' }, { label: 'Netrokona' }, { label: 'Kishoreg.' }, { label: 'Habiganj' }],
    series: [{ label: 'Crop loans', color: '#1F4D3A', vals: [1.42, 0.78, 0.61, 0.31] }, { label: 'Sum insured', color: '#9CC7A8', vals: [2.27, 1.25, 0.98, 0.5] }],
    legend: [{ label: 'Crop loans', sub: 'Tk 3.12 crore', color: '#1F4D3A' }, { label: 'Sum insured', sub: 'Tk 4.99 crore', color: '#9CC7A8' }, { label: 'Demo data', sub: 'Illustrative only', color: '#D69A22' }],
  });
  const donut = donutData({
    title: 'Claims by damage type', unit: 'claims', aria: 'Claims by damage type: flood dominant, then hail, storm lodging and pest',
    segs: [{ label: 'Flood / flash flood', v: 83 + s, color: '#1F4D3A' }, { label: 'Hail', v: 21, color: '#7FBF95' }, { label: 'Storm lodging', v: 16, color: '#D69A22' }, { label: 'Pest damage', v: 10, color: '#D9614C' }],
  });
  const stages = [['Pre-harvest', 1352, 62, '#C9A646'], ['Flowering', 545, 25, '#3E9B57'], ['Tillering', 196, 9, '#7FBF95'], ['Transplanting', 87, 4, '#9CC7A8']] as const;
  const area = areaData({
    title: 'Loan recovery from insurance payouts', gid: 'kvAreaMfi', color: '#3E9B57', aria: 'Cumulative loan recovery through insurance rose to about 24.6 lakh taka after the April flash flood',
    labels: ['Jan', 'Feb', 'Mar', '1–7 Apr', '8–14 Apr'], vals: [0.4, 1.5, 3.8, 7.2, paid ? 24.86 : 24.6], max: 30, ticks: [0, 10, 20, 30], tickFmt: (t) => `${t} L`,
    callout: paid ? 'Tk 24.9 L' : 'Tk 24.6 L', legend: [{ style: 'background: #3E9B57; height: 4px', label: 'Recovered via insurance' }],
  });
  const rings = ringData([
    { v: '68%', unit: 'flood-prone', label: 'Loans in haor flood zones', sub: 'Tk 2.12 of 3.12 crore', frac: 0.68, color: '#2E8FB8', track: '#DDEEF5' },
    { v: `${Math.round((apprN / claimN) * 100)}%`, unit: 'approved', label: 'Claims approved', sub: `${apprN} of ${claimN} claims`, frac: apprN / claimN, color: '#3E9B57', track: '#DCE7DE' },
  ]);

  return (
    <div className="mx-auto w-full max-w-[1600px] px-3 pb-6 pt-3 md:px-4 lg:px-6">
      <PageHeader kicker="Insured crop-loan portfolio" title="Overview" sub="2,180 insured farmers across four haor districts" cta={{ label: 'Payouts & recovery', href: '/mfi/payouts/' }} />
      <p className="t-xs faint mt-1">All figures are demo data, not real statistics.</p>
      <div className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
        {mfiKpis(stage, reg.done).map((k, i) => <KpiCard key={k.label} {...k} index={i} />)}
      </div>
      <div className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
        <Reveal index={2}><DCard title="Insured loans by district" sub="Tk crore · crop loans vs sum insured"><VBars m={district} /></DCard></Reveal>
        <Reveal index={3}><DCard title="Claims by damage type" sub="Boro 2027 · all districts"><Donut m={donut} /></DCard></Reveal>
        <Reveal index={4}>
          <DCard title="Policies by crop stage" sub="Where the insured crop is today" foot="62% of the book is two to three weeks from harvest — the most exposed window">
            <HBars colA="Stage" colB="Policies" rows={stages.map(([label, n, p, color]) => ({ label, v: num(n), pct: Math.round((p / 62) * 100), color }))} />
          </DCard>
        </Reveal>
      </div>
      <div className="mt-4 flex flex-wrap gap-4">
        <Reveal index={5} className="min-w-0 flex-[2_1_520px]"><DCard title="Loan recovery from insurance payouts" sub="Cumulative, Tk lakh" foot={paid ? "Includes Rahim Uddin's Tk 26,250 settlement today · demo data" : 'Demo data'}><AreaChart m={area} /></DCard></Reveal>
        <Reveal index={6} className="min-w-0 flex-[1_1_320px]"><DCard title="Portfolio health" sub="Share of the insured loan book"><Rings rings={rings} legend={[{ label: 'Flood-prone unions', color: '#2E8FB8' }, { label: 'Claims approved', color: '#3E9B57' }]} /></DCard></Reveal>
      </div>
    </div>
  );
}
