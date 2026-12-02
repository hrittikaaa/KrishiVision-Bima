'use client';

import { CountUp } from '@/components/ui/CountUp';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { Sparkline } from '@/components/charts/Charts';
import { spark } from '@/components/charts/builders';
import { num } from '@/lib/format';
import { useDemo } from '@/store/demo';

interface KpiProps { label: string; v: number | string; icon: Parameters<typeof Icon>[0]['name']; tint: string; sub: string; subCls: string; series: number[]; color: string; index: number; highlight?: boolean }

/** "Tk 9.86 Cr" -> prefix "Tk ", number 9.86 (2 dp), suffix " Cr" so the figure can count up. */
function split(v: number | string) {
  if (typeof v === 'number') return { pre: '', n: v, dp: 0, post: '' };
  const m = v.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
  return m ? { pre: m[1], n: Number(m[2]), dp: (m[2].split('.')[1] ?? '').length, post: m[3] } : null;
}

export function KpiCard({ label, v, icon, tint, sub, subCls, series, color, index, highlight }: KpiProps) {
  const toast = useDemo((s) => s.pushToast);
  const parts = split(v);
  const fmt = parts ? (n: number) => `${parts.pre}${parts.dp ? n.toFixed(parts.dp) : num(Math.round(n))}${parts.post}` : null;
  return (
    <Reveal index={index} className="dcard hov" >
      <div className="col g10" style={highlight ? { outline: '3px solid rgba(62,155,87,0.35)', borderRadius: 14, outlineOffset: 8 } : undefined}>
        <div className="dcard-h" style={{ alignItems: 'center' }}>
          <span className="row g10" style={{ minWidth: 0 }}><span className={`icbox icbox-s ${tint}`}><Icon name={icon} size="s" /></span><span className="t-sm w7 muted ellipsis">{label}</span></span>
          <button type="button" className="kebab" aria-label={`More options: ${label}`} onClick={() => toast('Demo: card menu (export, pin, full screen) is not connected in the prototype', 'ok')}><Icon name="more-v" size="s" /></button>
        </div>
        <div className="row between g8" style={{ alignItems: 'flex-end' }}>
          <div className="col g4" style={{ minWidth: 0 }}>
            <span className="kpi" style={{ fontSize: 26 }}>{parts && fmt ? <CountUp value={parts.n} format={fmt} /> : v}</span>
            <span className={`t-xs w7 ${subCls}`}>{sub}</span>
          </div>
          <div style={{ width: 110, flex: 'none' }}><Sparkline m={spark(series, color)} label={`${label} trend`} /></div>
        </div>
      </div>
    </Reveal>
  );
}
