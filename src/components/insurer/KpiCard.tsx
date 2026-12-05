'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CountUp } from '@/components/ui/CountUp';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { Reveal } from '@/components/ui/Reveal';
import { Sparkline, TrendChart } from '@/components/charts/Charts';
import { KPI_WEEKS, spark, trendData } from '@/components/charts/builders';
import { num } from '@/lib/format';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';

interface KpiProps {
  label: string; v: number | string; icon: Parameters<typeof Icon>[0]['name']; tint: string; sub: string; subCls: string; series: number[]; color: string; index: number; highlight?: boolean;
  /** Page the detail dialog links to. */
  href?: string; hrefLabel?: string;
}

/** "Tk 9.86 Cr" -> prefix "Tk ", number 9.86 (2 dp), suffix " Cr" so the figure can count up. */
function split(v: number | string) {
  if (typeof v === 'number') return { pre: '', n: v, dp: 0, post: '' };
  const m = v.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  return m ? { pre: m[1], n: Number(m[2]), dp: (m[2].split('.')[1] ?? '').length, post: m[3] } : null;
}

export function KpiCard({ label, v, icon, tint, sub, subCls, series, color, index, highlight, href, hrefLabel }: KpiProps) {
  const toast = useDemo((s) => s.pushToast);
  const { t, f } = useI18n();
  const [open, setOpen] = useState(false);
  const parts = split(v);
  // '+' / ' Cr' / ' days' style affixes are translated; the digits follow the language too
  const fmt = parts ? (n: number) => `${parts.pre ? t(parts.pre) : ''}${f.d(parts.dp ? n.toFixed(parts.dp) : num(Math.round(n)))}${parts.post ? t(parts.post) : ''}` : null;
  // Trend facts come straight from the card's own series, in the card's own unit.
  const unit = (n: number) => (fmt ? fmt(n) : f.d(n));
  const first = series[0];
  const last = series[series.length - 1];
  const delta = last - first;
  const pct = first ? Math.round((delta / first) * 100) : null;
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : '';
  const trend = trendData({ labels: KPI_WEEKS.slice(-series.length).map((w) => t(w)), vals: series, fmt: unit, color, integer: parts?.dp === 0 });
  const rows: [string, string][] = [
    [t('Start of period'), unit(first)],
    [t('Latest'), unit(last)],
    [t('Change'), `${sign}${unit(Math.abs(delta))}${pct === null ? '' : ` (${sign}${f.d(Math.abs(pct))}%)`}`],
    [t('Peak'), unit(Math.max(...series))],
  ];
  return (
    <>
      <Reveal index={index} className="dcard hov rel">
        <button type="button" className="abs inset-0 z-0 cursor-pointer rounded-[18px]" aria-label={t('{label}: {v}. View details', { label, v: parts && fmt ? fmt(parts.n) : String(v) })} aria-haspopup="dialog" onClick={() => setOpen(true)} />
        <div className="col g10 pointer-events-none" style={highlight ? { outline: '3px solid rgba(62,155,87,0.35)', borderRadius: 14, outlineOffset: 8 } : undefined}>
          <div className="dcard-h" style={{ alignItems: 'center' }}>
            <span className="row g10" style={{ minWidth: 0 }}><span className={`icbox icbox-s ${tint}`}><Icon name={icon} size="s" /></span><span className="t-sm w7 muted min-w-0 leading-snug">{label}</span></span>
            <button type="button" className="kebab pointer-events-auto relative z-10" aria-label={t('More options: {label}', { label })} onClick={() => toast('Demo: card menu (export, pin, full screen) is not connected in the prototype', 'ok')}><Icon name="more-v" size="s" /></button>
          </div>
          <div className="row between g8" style={{ alignItems: 'flex-end' }}>
            <div className="col g4" style={{ minWidth: 0 }}>
              <span className="kpi" style={{ fontSize: 26 }}>{parts && fmt ? <CountUp value={parts.n} format={fmt} /> : v}</span>
              <span className={`t-xs w7 ${subCls}`}>{sub}</span>
            </div>
            <div style={{ width: 110, flex: 'none' }}><Sparkline m={spark(series, color)} label={t('{label} trend', { label })} /></div>
          </div>
        </div>
      </Reveal>
      <Modal open={open} onClose={() => setOpen(false)} title={label} className="lg-solid">
        <div className="col g16">
          <div className="row g12">
            <span className={`icbox icbox-l ${tint}`}><Icon name={icon} size="l" /></span>
            <div className="col g2 min-w-0">
              <span className="kpi num">{parts && fmt ? fmt(parts.n) : v}</span>
              <span className={`t-sm w7 ${subCls}`}>{sub}</span>
            </div>
          </div>
          <div className="card-s p16 col g8">
            <span className="label">{t('Weekly trend · demo data')}</span>
            <TrendChart m={trend} aria={t('{label} by week: {list}', { label, list: series.map((n, i) => `${trend.pts[i].label} ${unit(n)}`).join(', ') })} yCaption={label} xCaption={t('Week of (2027)')} />
          </div>
          <dl className="card-s ovh m-0 kv-rows">
            {rows.map(([k, val], i) => (
              <div key={k} className={`row between g12 ${i < rows.length - 1 ? 'bb' : ''}`} style={{ padding: '10px 14px' }}>
                <dt className="t-sm muted">{k}</dt><dd className="t-sm w7 num m-0">{val}</dd>
              </div>
            ))}
          </dl>
          <p className="t-xs faint">{t('All figures are demo data, not real statistics.')}</p>
          {href && <Link href={href} className="btn btn-primary" onClick={() => setOpen(false)}>{hrefLabel ?? t('Open')}<Icon name="arrow-r" size="s" /></Link>}
        </div>
      </Modal>
    </>
  );
}
