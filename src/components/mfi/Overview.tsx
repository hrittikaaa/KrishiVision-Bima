'use client';

import { AreaChart, Donut, HBars, Rings, VBars } from '@/components/charts/Charts';
import { areaData, donutData, ringData, vbarData } from '@/components/charts/builders';
import { DCard } from '@/components/charts/DCard';
import { KpiCard } from '@/components/insurer/KpiCard';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { mfiKpis } from '@/lib/mfi';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';

export function MfiOverview() {
  const { stage, reg } = useDemo();
  const i18n = useI18n();
  const { t, f } = i18n;
  const s = stage !== 'none' && stage !== 'queued' ? 1 : 0;
  const ap = stage === 'approved' || stage === 'paid' ? 1 : 0;
  const paid = stage === 'paid';
  const claimN = 130 + s;
  const apprN = 97 + ap;

  const district = vbarData({
    title: t('Insured loans by district'), aria: t('Crop loans and sum insured by district: Sunamganj highest, then Netrokona, Kishoreganj and Habiganj'), max: 2.5, ticks: [0, 1, 2], tickFmt: (n) => t('{n} Cr', { n: f.d(n) }),
    cats: [{ label: t('Sunamganj') }, { label: t('Netrokona') }, { label: t('Kishoreg.') }, { label: t('Habiganj') }],
    series: [{ label: t('Crop loans'), color: '#1F4D3A', vals: [1.42, 0.78, 0.61, 0.31] }, { label: t('Sum insured'), color: '#9CC7A8', vals: [2.27, 1.25, 0.98, 0.5] }],
    legend: [{ label: t('Crop loans'), sub: t('Tk 3.12 crore'), color: '#1F4D3A' }, { label: t('Sum insured'), sub: t('Tk 4.99 crore'), color: '#9CC7A8' }, { label: t('Demo data'), sub: t('Illustrative only'), color: '#D69A22' }],
  });
  const donut = donutData({
    title: t('Claims by damage type'), unit: t('claims'), aria: t('Claims by damage type: flood dominant, then hail, storm lodging and pest'),
    segs: [{ label: t('Flood / flash flood'), v: 83 + s, color: '#1F4D3A' }, { label: t('Hail'), v: 21, color: '#7FBF95' }, { label: t('Storm lodging'), v: 16, color: '#D69A22' }, { label: t('Pest damage'), v: 10, color: '#D9614C' }],
  });
  const stages = [['Pre-harvest', 1352, 62, '#C9A646'], ['Flowering', 545, 25, '#3E9B57'], ['Tillering', 196, 9, '#7FBF95'], ['Transplanting', 87, 4, '#9CC7A8']] as const;
  const area = areaData({
    title: t('Loan recovery from insurance payouts'), gid: 'kvAreaMfi', color: '#3E9B57', name: t('Recovered via insurance'), aria: t('Cumulative loan recovery through insurance rose to about {n} lakh taka after the April flash flood', { n: f.d('24.6') }),
    labels: ['Jan', 'Feb', 'Mar', '1–7 Apr', '8–14 Apr'].map((x) => t(x)), vals: [0.4, 1.5, 3.8, 7.2, paid ? 24.86 : 24.6], max: 30, ticks: [0, 10, 20, 30], tickFmt: (n) => t('{n} L', { n: f.d(n) }),
    callout: paid ? t('Tk {n} L', { n: f.d('24.9') }) : t('Tk {n} L', { n: f.d('24.6') }), legend: [{ style: 'background: #3E9B57; height: 4px', label: t('Recovered via insurance') }],
  });
  const rings = ringData([
    { v: '68%', unit: t('flood-prone'), label: t('Loans in haor flood zones'), sub: t('Tk {a} of {b} crore', { a: f.d('2.12'), b: f.d('3.12') }), frac: 0.68, color: '#2E8FB8', track: '#DDEEF5' },
    { v: `${Math.round((apprN / claimN) * 100)}%`, unit: t('approved'), label: t('Claims approved'), sub: t('{a} of {b} claims', { a: f.d(apprN), b: f.d(claimN) }), frac: apprN / claimN, color: '#3E9B57', track: '#DCE7DE' },
  ]);

  return (
    <div className="page">
      <PageHeader kicker={t('Insured crop-loan portfolio')} title={t('Overview')} sub={t('{n} insured farmers across four haor districts', { n: f.n(2180) })} cta={{ label: t('Payouts & recovery'), href: '/mfi/payouts/' }} />
      <p className="t-xs faint mt-1">{t('All figures are demo data, not real statistics.')}</p>
      <div className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
        {mfiKpis(stage, reg.done, i18n).map((k, i) => <KpiCard key={k.label} {...k} index={i} />)}
      </div>
      <div className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr))]">
        <Reveal index={2}><DCard title={t('Insured loans by district')} sub={t('Tk crore · crop loans vs sum insured')}><VBars m={district} /></DCard></Reveal>
        <Reveal index={3}><DCard title={t('Claims by damage type')} sub={t('Boro 2027 · all districts')}><Donut m={donut} /></DCard></Reveal>
        <Reveal index={4}>
          <DCard title={t('Policies by crop stage')} sub={t('Where the insured crop is today')} foot={t('{p} of the book is two to three weeks from harvest — the most exposed window', { p: f.d('62%') })}>
            <HBars colA={t('Stage')} colB={t('Policies')} rows={stages.map(([label, n, p, color]) => ({ label: t(label), v: f.n(n), pct: Math.round((p / 62) * 100), color }))} />
          </DCard>
        </Reveal>
      </div>
      <div className="mt-4 flex flex-wrap gap-4">
        <Reveal index={5} className="min-w-0 flex-[2_1_520px]"><DCard title={t('Loan recovery from insurance payouts')} sub={t('Cumulative, Tk lakh')} foot={paid ? t("Includes Rahim Uddin's {amt} settlement today · demo data", { amt: f.money(26250) }) : t('Demo data')}><AreaChart m={area} /></DCard></Reveal>
        <Reveal index={6} className="min-w-0 flex-[1_1_320px]"><DCard title={t('Portfolio health')} sub={t('Share of the insured loan book')}><Rings rings={rings} legend={[{ label: t('Flood-prone unions'), color: '#2E8FB8' }, { label: t('Claims approved'), color: '#3E9B57' }]} /></DCard></Reveal>
      </div>
    </div>
  );
}
