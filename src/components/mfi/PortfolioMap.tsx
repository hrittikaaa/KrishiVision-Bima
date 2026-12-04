'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AiImage } from '@/components/ui/AiImage';
import { Glass } from '@/components/ui/Glass';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { Sheet } from '@/components/ui/Sheet';
import { PageHeader } from '@/components/shell/PageHeader';
import { UNI, UPA, expFill } from '@/data/geo';
import { IMG } from '@/data/images';
import { selectionInfo, unionRadius, type Selection } from '@/lib/mfi';
import { useI18n } from '@/i18n';
import { useIsDesktop } from '@/lib/useMedia';
import { useDemo } from '@/store/demo';

type Layer = 'exp' | 'flood' | 'claims' | 'hot';
const LAYERS: [Layer, string, IconName][] = [['exp', 'Exposure', 'layers'], ['flood', 'Flood extent', 'waves'], ['claims', 'Claims', 'target'], ['hot', 'Hotspots', 'alert']];

export function PortfolioMap() {
  const stage = useDemo((s) => s.stage);
  const i18n = useI18n();
  const { t, f } = i18n;
  const desktop = useIsDesktop();
  const [district, setDistrict] = useState('Sunamganj');
  const [upa, setUpa] = useState('all');
  const [uni, setUni] = useState('all');
  const [status, setStatus] = useState('all');
  const [risk, setRisk] = useState('all');
  const [sel, setSel] = useState<Selection>(null);
  const [legend, setLegend] = useState(false);
  const [lay, setLay] = useState<Record<Layer, boolean>>({ exp: true, flood: true, claims: true, hot: true });
  const synced = stage !== 'none' && stage !== 'queued' ? 1 : 0;

  const selUpa = sel?.kind === 'upazila' ? sel.name : null;
  const hiUpa = upa !== 'all' ? upa : selUpa;
  const sFactor = status === 'approved' ? 0.75 : status === 'open' ? 0.3 : 1;
  const info = selectionInfo(sel, stage, i18n);
  const rank = [...UPA].sort((a, b) => b.exp - a.exp).slice(0, 6);
  const sun = district === 'Sunamganj';
  const pickUpa = (name: string) => { setSel({ kind: 'upazila', name }); setUpa('all'); setUni('all'); };

  const selects = (
    <>
      <label className="row g6"><span className="t-xs w7 faint">{t('District')}</span><select className="input input-s" value={district} onChange={(e) => setDistrict(e.target.value)} style={{ width: 140 }}>{['Sunamganj', 'Netrokona', 'Kishoreganj'].map((o) => <option key={o} value={o}>{t(o)}</option>)}</select></label>
      <label className="row g6"><span className="t-xs w7 faint">{t('Upazila')}</span><select className="input input-s" value={upa} onChange={(e) => { setUpa(e.target.value); setSel(e.target.value === 'all' ? null : { kind: 'upazila', name: e.target.value }); }} style={{ width: 170 }}><option value="all">{t('All upazilas')}</option>{UPA.map((u) => <option key={u.name} value={u.name}>{t(u.name)}</option>)}</select></label>
      <label className="row g6"><span className="t-xs w7 faint">{t('Union')}</span><select className="input input-s" value={uni} onChange={(e) => { setUni(e.target.value); setSel(e.target.value === 'all' ? null : { kind: 'union', name: e.target.value }); }} style={{ width: 160 }}><option value="all">{t('All unions')}</option>{UNI.map((u) => <option key={u.name} value={u.name}>{t(u.name)}</option>)}</select></label>
      <label className="row g6"><span className="t-xs w7 faint">{t('Claim status')}</span><select className="input input-s" value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: 150 }}><option value="all">{t('All claims')}</option><option value="open">{t('Open claims')}</option><option value="approved">{t('Approved')}</option></select></label>
      <label className="row g6"><span className="t-xs w7 faint">{t('Risk level')}</span><select className="input input-s" value={risk} onChange={(e) => setRisk(e.target.value)} style={{ width: 130 }}><option value="all">{t('All')}</option><option value="high">{t('High only')}</option></select></label>
    </>
  );

  const panel = info && (
    <div className="col g10">
      <div className="row between start">
        <div className="col"><span className="label">{t(info.kind)}</span><h2 className="h3">{info.name}</h2><span className="t-xs muted">{info.parent}</span></div>
        {desktop && <button type="button" className="icon-btn" onClick={() => setSel(null)} aria-label={t('Close area details')} style={{ width: 36, height: 36, margin: '-6px -6px 0 0' }}><Icon name="x" size="s" /></button>}
      </div>
      <span className={`badge ${info.riskCls}`} style={{ alignSelf: 'flex-start' }}><Icon name="alert" />{info.risk}</span>
      <dl className="grid2 g8 m-0">{info.stats.map((m) => <div key={m.k} className="col r-s" style={{ padding: '8px 10px', background: 'rgba(255,255,255,0.75)' }}><dt className="t-xs muted">{m.k}</dt><dd className="t-sm w8 num m-0">{m.v}</dd></div>)}</dl>
      {info.isRahim && <Link href="/mfi/payouts/" className="btn btn-sm btn-primary">{t("Rahim Uddin's claim & settlement")}<Icon name="arrow-r" size="s" /></Link>}
    </div>
  );

  return (
    <div className="page max-md:!px-0">
      <div className="px-3 md:px-0"><PageHeader kicker={t('Exposure & risk')} title={t('Portfolio map')} sub={t('Select an upazila or union marker to inspect exposure')} cta={{ label: t('Risk analytics'), href: '/mfi/risk/' }} /></div>
      <div className="col g14 mt-4">
        <Reveal className="dcard !flex-row flex-wrap items-center gap-2.5 !p-3 mx-3 md:mx-0">
          {selects}
          <div className="grow" />
          <div className="row g6 wrap" role="group" aria-label={t('Map layers')}>
            {LAYERS.map(([k, label, icon]) => <button key={k} type="button" className={`chip chip-s ${lay[k] ? 'on' : ''}`} aria-pressed={lay[k]} onClick={() => setLay({ ...lay, [k]: !lay[k] })}><Icon name={icon} size="xs" />{t(label)}</button>)}
          </div>
        </Reveal>
        <div className="flex flex-wrap items-start gap-3.5" style={{ ['--map-h' as string]: 'clamp(420px, 88vh, 860px)' }}>
          <div className="card rel min-w-0 flex-[999_1_560px] overflow-hidden !rounded-none md:!rounded-[20px]" style={{ maxWidth: 'calc(var(--map-h) * 4 / 3)' }}>
            {!sun ? (
              <div className="col center g8 p28" style={{ textAlign: 'center', minHeight: 420 }}>
                <span className="icbox tint"><Icon name="map" /></span><h2 className="h3">{t('{district} portfolio map', { district: t(district) })}</h2>
                <p className="t-sm muted" style={{ maxWidth: 360 }}>{t('This demo seeds plot-level data for Sunamganj only. Switch back to Sunamganj to explore the haor portfolio.')}</p>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => setDistrict('Sunamganj')}>{t('Show Sunamganj')}</button>
              </div>
            ) : (
              <div className="rel" style={{ aspectRatio: '1200 / 900', background: '#E8ECE0' }}>
                <AiImage img={IMG.district} tag="none" style={{ position: 'absolute', inset: 0 }} />
                <svg viewBox="0 0 1200 900" className="absolute inset-0 h-full w-full" role="img" aria-label={t('Loan exposure by upazila, flood extent, claims and hotspots')}>
                  <defs><pattern id="kvHatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="rgba(46,143,184,0.18)" /><rect width="5" height="12" fill="rgba(46,143,184,0.55)" /></pattern></defs>
                  {UPA.map((u) => (
                    <path key={u.name} d={u.d} fill={expFill(u.exp)} fillOpacity={lay.exp ? (hiUpa && hiUpa !== u.name ? 0.22 : 0.62) : 0.04} stroke={hiUpa === u.name ? '#1F4D3A' : '#FFFFFF'} strokeWidth={hiUpa === u.name ? 5 : 2.5} onClick={() => pickUpa(u.name)} style={{ cursor: 'pointer' }} role="button" aria-label={t('{name} upazila', { name: t(u.name) })} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') pickUpa(u.name); }} />
                  ))}
                  {lay.flood && (
                    <>
                      <path d="M250,255 C320,230 420,240 470,270 C540,300 560,360 545,420 C530,480 470,510 420,560 C380,600 320,600 290,560 C250,500 220,430 225,360 C228,310 220,275 250,255 Z" fill="url(#kvHatch)" stroke="#2E8FB8" strokeWidth={2.5} strokeDasharray="8 6" pointerEvents="none" />
                      <path d="M640,440 C690,425 760,450 770,490 C780,530 730,560 680,555 C630,550 610,500 640,440 Z" fill="url(#kvHatch)" stroke="#2E8FB8" strokeWidth={2.5} strokeDasharray="8 6" pointerEvents="none" />
                    </>
                  )}
                  <g fontFamily="var(--font-bn), var(--font-sans), sans-serif" fontSize={19} fontWeight={800} fill="#14202B" paintOrder="stroke" stroke="rgba(255,255,255,0.9)" strokeWidth={5} pointerEvents="none">
                    {UPA.map((u) => <text key={u.name} x={u.cx} y={u.cy + 6} textAnchor="middle">{t(u.name)}</text>)}
                  </g>
                  <g fontFamily="var(--font-bn), var(--font-sans), sans-serif" fontSize={14} fontStyle="italic" fontWeight={600} fill="#1B6A8C" pointerEvents="none">
                    <text x={360} y={304} textAnchor="middle">{t('Tanguar Haor')}</text><text x={520} y={424} textAnchor="middle">{t('Shanir Haor')}</text><text x={690} y={474} textAnchor="middle">{t('Dekar Haor')}</text>
                    <text x={640} y={150} textAnchor="middle" fill="#4E6B45" fontStyle="normal">{t('MEGHALAYA (INDIA)')}</text>
                  </g>
                  {lay.claims && UNI.filter((u) => risk === 'all' || u.risk === 'high').map((u) => {
                    const claims = (u.claims + (u.name === 'Fenarbak' ? synced : 0)) * sFactor;
                    const on = sel?.kind === 'union' && sel.name === u.name;
                    const pick = () => setSel({ kind: 'union', name: u.name });
                    const r = unionRadius(claims);
                    return (
                      <g key={u.name} onClick={pick} style={{ cursor: 'pointer' }} role="button" aria-label={t('{name} union, {n} claims', { name: t(u.name), n: f.d(Math.round(claims)) })} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') pick(); }}>
                        {/* Invisible hit area: markers render at 4-13px on a phone, far below a usable touch target. */}
                        <circle cx={u.x} cy={u.y} r={Math.max(r, 36)} fill="transparent" />
                        <circle cx={u.x} cy={u.y} r={r} fill={u.risk === 'high' ? '#D9614C' : u.risk === 'medium' ? '#D69A22' : '#7C8792'} fillOpacity={0.82} stroke={on ? '#14202B' : '#FFFFFF'} strokeWidth={on ? 5 : 3} pointerEvents="none" />
                      </g>
                    );
                  })}
                  {lay.hot && <g pointerEvents="none"><circle cx={430} cy={470} r={30} fill="none" stroke="#D9614C" strokeWidth={3} className="blink" /><circle cx={250} cy={420} r={26} fill="none" stroke="#D9614C" strokeWidth={3} className="blink" /></g>}
                </svg>
                <span className="ai-tag" style={{ right: 10, left: 'auto' }}>{t('AI-generated illustration')}</span>
                {desktop && panel && <Glass className="absolute right-3.5 top-3.5 w-[290px] p-4" style={{ ['--lg-r' as string]: '20px' }}>{panel}</Glass>}
                {legend ? (
                  <Glass className="absolute bottom-3.5 left-3.5 col g6 max-w-[260px] px-3.5 py-3" style={{ ['--lg-r' as string]: '14px' }} id="map-legend">
                    <span className="row between g8"><span className="label">{t('Legend')}</span><button type="button" className="kebab !h-7 !w-7" aria-label={t('Hide legend')} onClick={() => setLegend(false)}><Icon name="x" size="xs" /></button></span>
                  <span className="row g4">{['#EEF3E6', '#CFE3C4', '#9CC79B', '#5FA06E', '#2C6E4A'].map((c) => <span key={c} className="legend-sw" style={{ background: c }} />)}<span className="t-xs muted" style={{ marginLeft: 6 }}>{t('Loan exposure, low → high')}</span></span>
                  <span className="row g8 t-xs"><span className="legend-sw hatch" />{t('Flood extent, 11–12 Apr (simulated)')}</span>
                  <span className="row g8 t-xs"><span className="dot" style={{ width: 12, height: 12, background: '#D9614C' }} />{t('Union claims · size = count, colour = risk')}</span>
                  <span className="t-xs faint">{t('Schematic boundaries, not survey-accurate.')}</span>
                  </Glass>
                ) : (
                  <button type="button" className="btn btn-sm btn-white abs shadow-[var(--sh-2)]" style={{ left: 14, bottom: 14 }} aria-expanded={false} aria-controls="map-legend" onClick={() => setLegend(true)}><Icon name="info" size="s" />{t('Legend')}</button>
                )}
              </div>
            )}
          </div>
          <div className="col g10 min-w-0 flex-[1_1_280px] px-3 md:px-0">
            <div className="card p16 col g4">
              <h2 className="h3" style={{ marginBottom: 6 }}>{t('Highest exposure')}</h2>
              {rank.map((r, i) => (
                <button key={r.name} type="button" className="row g10 bb w100" onClick={() => { setDistrict('Sunamganj'); pickUpa(r.name); }} style={{ padding: '10px 2px', textAlign: 'left', minHeight: 48 }}>
                  <span className="t-xs w8 faint num" style={{ width: 16 }}>{f.d(i + 1)}</span>
                  <span className="col grow"><span className="t-sm w7">{t(r.name)}</span><span className="bar bar-s" style={{ marginTop: 4 }}><i style={{ width: `${Math.round((r.exp / 28.6) * 100)}%`, background: expFill(r.exp) }} /></span></span>
                  <span className="t-sm w7 num">{t('Tk {n} L', { n: f.d(r.exp.toFixed(1)) })}</span>
                </button>
              ))}
            </div>
            <div className="card p16 col g6" style={{ background: 'var(--coral-50)', borderColor: '#F2C9BF' }}>
              <span className="row g8 t-sm w7 c-coral"><Icon name="waves" size="s" />{t('Flood event · 11–12 Apr')}</span>
              <span className="t-xs" style={{ color: '#6B2A1E' }}>{t('Flood extent overlaps unions holding about {p} of the Sunamganj insured loan book (simulated overlay).', { p: f.d('61%') })}</span>
            </div>
          </div>
        </div>
      </div>
      <Sheet open={!!info && !desktop && sun} onClose={() => setSel(null)} title={info ? `${t(info.kind)} · ${info.name}` : ''} side="bottom">{panel}</Sheet>
    </div>
  );
}
