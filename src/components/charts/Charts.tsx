'use client';

import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { useI18n } from '@/i18n';
import type { AreaModel, DonutModel, SparkModel, TrendModel, VBarModel } from './builders';
import { Legend } from './DCard';

const AXIS = { fontSize: 11, fill: 'var(--ink-3)' } as const;

/** Hover or keyboard focus previews a point; click, Enter or Space pins it; click again, Escape unpins. */
function usePoint() {
  const [hover, setHover] = useState<number | null>(null);
  const [pin, setPin] = useState<number | null>(null);
  const toggle = (i: number) => setPin((p) => (p === i ? null : i));
  const bind = (i: number, label: string) => ({
    tabIndex: 0, role: 'button' as const, 'aria-label': label, 'aria-pressed': pin === i, style: { cursor: 'pointer', outline: 'none' },
    onMouseEnter: () => setHover(i), onMouseLeave: () => setHover(null), onFocus: () => setHover(i), onBlur: () => setHover(null),
    onClick: () => toggle(i),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(i); }
      if (e.key === 'Escape') setPin(null);
    },
  });
  return { active: hover ?? pin, pin, bind };
}

/** Tooltip positioned over the chart in viewBox fractions (px, py), clamped so it stays inside the card. */
function Tip({ px, py, children }: { px: number; py: number; children: ReactNode }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-20 w-max max-w-[280px] whitespace-nowrap -translate-x-1/2 -translate-y-full rounded-[10px] border border-[var(--line)] bg-white px-3 py-2 text-[12px] leading-snug shadow-[var(--sh-2)]"
      style={{ left: `${Math.min(86, Math.max(14, px * 100))}%`, top: `calc(${py * 100}% - 10px)` }}
    >
      {children}
    </div>
  );
}

function TipRow({ color, name, v }: { color?: string; name: string; v: string }) {
  return (
    <div className="flex items-center gap-2">
      {color && <span className="legend-sw !h-2.5 !w-2.5" style={{ background: color }} aria-hidden />}
      <span className="text-[var(--ink-2)]">{name}</span><b className="num ml-auto pl-3">{v}</b>
    </div>
  );
}

export function Sparkline({ m, label, className = 'h-10 w-full', dot = true }: { m: SparkModel; label: string; className?: string; dot?: boolean }) {
  return (
    <svg viewBox="0 0 110 40" className={className} role="img" aria-label={label} preserveAspectRatio="none">
      <g className="wipe">
        <path d={m.area} fill={m.color} opacity={0.12} />
        <polyline points={m.line} fill="none" stroke={m.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
      {dot && <circle cx={m.lx} cy={m.ly} r={2.6} fill={m.color} className="svg-fade" />}
    </svg>
  );
}

export function VBars({ m }: { m: VBarModel }) {
  const { f: { d } } = useI18n();
  const pt = usePoint();
  const tip = pt.active === null ? null : m.bars[pt.active];
  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto w-full max-w-[440px]">
        <svg viewBox="0 0 300 200" className="block w-full" role="group" aria-label={m.aria}>
          {m.grid.map((g) => (
            <g key={g.y}>
              <line x1={44} x2={292} y1={g.y} y2={g.y} stroke="var(--line)" strokeDasharray="3 4" />
              <text x={38} y={g.ty} textAnchor="end" {...AXIS}>{d(g.label)}</text>
            </g>
          ))}
          {m.bars.map((b, i) => (
            <rect
              key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={5} fill={b.color} className="growy-svg"
              {...pt.bind(i, `${b.tip.title}, ${b.tip.series}: ${d(b.tip.v)}`)}
              style={{ animationDelay: `${i * 60}ms`, cursor: 'pointer', opacity: pt.active === null || pt.active === i ? 1 : 0.55, transition: 'opacity .15s' }}
              stroke={pt.pin === i ? 'var(--ink)' : 'none'} strokeWidth={1.5}
            />
          ))}
          {m.vals.map((v, i) => <text key={i} x={v.x} y={v.y} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)" className="svg-fade num" pointerEvents="none">{d(v.v)}</text>)}
          {m.xl.map((x) => <text key={x.x} x={x.x} y={193} textAnchor="middle" {...AXIS}>{x.label}</text>)}
        </svg>
        {tip && (
          <Tip px={(Number(tip.x) + Number(tip.w) / 2) / 300} py={Number(tip.y) / 200}>
            <b className="block">{tip.tip.title}</b>
            <TipRow color={tip.color} name={tip.tip.series} v={d(tip.tip.v)} />
          </Tip>
        )}
      </div>
      {m.legend && <Legend rows={m.legend} />}
    </div>
  );
}

export function Donut({ m }: { m: DonutModel }) {
  const { f: { d } } = useI18n();
  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 180 180" className="h-[170px] w-[170px] flex-none" role="img" aria-label={m.aria}>
        <g className="pop">
          <g transform="rotate(-90 90 90)">
            <circle cx={90} cy={90} r={74} fill="none" stroke="var(--sage)" strokeWidth={18} />
            {m.segs.map((s, i) => <circle key={i} cx={90} cy={90} r={74} fill="none" stroke={s.color} strokeWidth={18} strokeDasharray={s.dash} strokeDashoffset={s.off} />)}
          </g>
        </g>
        <text x={90} y={90} textAnchor="middle" fontSize={26} fontWeight={800} fill="var(--ink)" className="num">{d(m.total)}</text>
        <text x={90} y={110} textAnchor="middle" fontSize={11.5} fill="var(--ink-3)">{m.unit}</text>
      </svg>
      <ul className="flex min-w-[170px] flex-1 flex-col gap-2">
        {m.legend.map((l) => (
          <li key={l.label} className="flex items-center gap-2 text-[13px]">
            <span className="legend-sw" style={{ background: l.color }} aria-hidden />
            <span className="flex-1 font-semibold">{l.label}</span>
            <span className="num text-[var(--ink-2)]">{d(l.v)}</span>
            <span className="num w-9 text-right text-[var(--ink-3)]">{d(l.pct)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AreaChart({ m }: { m: AreaModel }) {
  const { f: { d } } = useI18n();
  const pt = usePoint();
  const tip = pt.active === null ? null : m.pts[pt.active];
  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto w-full max-w-[720px]">
      <svg viewBox={`0 ${-m.top} 620 ${232 + m.top}`} className="block w-full" role="group" aria-label={m.aria}>
        <defs>
          <linearGradient id={m.gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={m.color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={m.color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {m.grid.map((g) => (
          <g key={g.y}>
            <line x1={80} x2={600} y1={g.y} y2={g.y} stroke="var(--line)" strokeDasharray="3 4" />
            <text x={72} y={g.ty} textAnchor="end" {...AXIS}>{d(g.label)}</text>
          </g>
        ))}
        {m.bars.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={4} fill="#DCE7DE" className="growy-svg" style={{ animationDelay: `${i * 60}ms` }} />)}
        <g className="wipe">
          <path d={m.area} fill={`url(#${m.gid})`} />
          {m.hasLine2 && <polyline points={m.line2} fill="none" stroke={m.color2} strokeWidth={2.5} strokeDasharray="6 5" strokeLinecap="round" />}
          <polyline points={m.line} fill="none" stroke={m.color} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        <g className="svg-fade">
          {tip && <line x1={tip.x} x2={tip.x} y1={20} y2={200} stroke="var(--ink-3)" strokeDasharray="3 4" pointerEvents="none" />}
          {m.pts.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={pt.active === i ? 6.5 : 4} fill={pt.pin === i ? m.color : '#fff'} stroke={m.color} strokeWidth={2.5} style={{ transition: 'r .15s' }} pointerEvents="none" />
              <circle cx={p.x} cy={p.y} r={14} fill="transparent" {...pt.bind(i, `${p.label}: ${m.names[0]} ${d(p.v)}${p.v2 ? `, ${m.names[1]} ${d(p.v2)}` : ''}`)} />
            </g>
          ))}
          {m.callout && (
            <g pointerEvents="none">
              <rect x={m.cbx} y={m.cby} width={96} height={28} rx={9} fill="var(--ink)" />
              <text x={m.ctx} y={m.cty} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#fff" className="num">{d(m.callout)}</text>
            </g>
          )}
        </g>
        {m.xl.map((x) => <text key={x.x} x={x.x} y={222} textAnchor="middle" {...AXIS}>{d(x.label)}</text>)}
      </svg>
      {tip && (
        <Tip px={Number(tip.x) / 620} py={(Number(tip.y) + m.top) / (232 + m.top)}>
          <b className="block">{tip.label}</b>
          <TipRow color={m.color} name={m.names[0]} v={d(tip.v)} />
          {tip.v2 && <TipRow color={m.color2} name={m.names[1]} v={d(tip.v2)} />}
        </Tip>
      )}
      </div>
      {m.legend && (
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {m.legend.map((l) => <li key={l.label} className="flex items-center gap-2 text-[12.5px] font-semibold"><span className="legend-sw !h-1 !w-5" style={{ ...Object.fromEntries(l.style.split(';').filter(Boolean).map((kv) => { const [k, v] = kv.split(':'); return [k.trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()), v.trim()]; })) }} aria-hidden />{l.label}</li>)}
        </ul>
      )}
    </div>
  );
}

export interface RingItem { v: string; unit: string; label: string; sub: string; frac: number; color: string; track: string; dash: string }
export function Rings({ rings, legend }: { rings: RingItem[]; legend?: { label: string; color: string }[] }) {
  const { f: { d } } = useI18n();
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        {rings.map((r) => (
          <figure key={r.label} className="m-0 flex flex-col items-center gap-2 text-center">
            <svg viewBox="0 0 140 140" className="h-[124px] w-[124px]" role="img" aria-label={`${r.label}: ${d(r.v)} ${r.unit}`}>
              <g className="pop" transform="rotate(-90 70 70)">
                <circle cx={70} cy={70} r={56} fill="none" stroke={r.track} strokeWidth={12} />
                <circle cx={70} cy={70} r={56} fill="none" stroke={r.color} strokeWidth={12} strokeLinecap="round" strokeDasharray={r.dash} />
              </g>
              <text x={70} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill="var(--ink)" className="num">{d(r.v)}</text>
              <text x={70} y={88} textAnchor="middle" fontSize={11} fill="var(--ink-3)">{r.unit}</text>
            </svg>
            <figcaption className="text-[12.5px] leading-tight"><b className="block">{r.label}</b><span className="text-[var(--ink-3)]">{r.sub}</span></figcaption>
          </figure>
        ))}
      </div>
      {legend && <Legend rows={legend} />}
    </div>
  );
}

export interface HBarRow { label: string; v: string; pct: number; color: string }
export function HBars({ rows, colA, colB }: { rows: HBarRow[]; colA: string; colB: string }) {
  const { f: { d } } = useI18n();
  return (
    <div>
      <div className="mb-2 flex justify-between"><span className="label">{colA}</span><span className="label">{colB}</span></div>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="mb-1 flex justify-between text-[13px]"><span className="font-semibold">{r.label}</span><span className="num font-bold">{d(r.v)}</span></div>
            <div className="bar" role="presentation"><i style={{ width: `${r.pct}%`, background: r.color }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Line chart with labelled axes for the KPI detail dialog. Points hover, focus and pin like the area chart. */
export function TrendChart({ m, aria, yCaption, xCaption }: { m: TrendModel; aria: string; yCaption: string; xCaption: string }) {
  const { t, f: { d } } = useI18n();
  const pt = usePoint();
  const tip = pt.active === null ? null : m.pts[pt.active];
  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${m.W} ${m.H}`} className="block w-full" role="group" aria-label={aria}>
        <text transform={`translate(11 ${(m.y0 + m.y1) / 2}) rotate(-90)`} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--ink-3)">{yCaption}</text>
        {m.grid.map((g) => (
          <g key={g.y}>
            <line x1={m.x0} x2={m.x1} y1={g.y} y2={g.y} stroke="var(--line)" strokeDasharray="3 4" />
            <text x={m.x0 - 10} y={g.ty} textAnchor="end" {...AXIS}>{d(g.label)}</text>
          </g>
        ))}
        <line x1={m.x0} x2={m.x1} y1={m.y1} y2={m.y1} stroke="var(--line-2)" />
        <path d={m.area} fill={m.color} opacity={0.1} />
        <polyline points={m.line} fill="none" stroke={m.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {tip && <line x1={tip.x} x2={tip.x} y1={m.y0} y2={m.y1} stroke="var(--ink-3)" strokeDasharray="3 4" pointerEvents="none" />}
        {m.pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={pt.active === i ? 6.5 : 4.5} fill={pt.pin === i ? m.color : '#fff'} stroke={m.color} strokeWidth={2.5} pointerEvents="none" />
            <circle cx={p.x} cy={p.y} r={16} fill="transparent" {...pt.bind(i, `${p.label}: ${d(p.v)}`)} />
            <text x={p.x} y={m.y1 + 20} textAnchor="middle" {...AXIS}>{p.label}</text>
          </g>
        ))}
        <text x={(m.x0 + m.x1) / 2} y={m.H - 4} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="var(--ink-3)">{xCaption}</text>
      </svg>
      {tip && (
        <Tip px={Number(tip.x) / m.W} py={Number(tip.y) / m.H}>
          <b className="block">{tip.label}</b>
          <TipRow color={m.color} name={t('Value')} v={d(tip.v)} />
          {tip.d && <TipRow name={t('vs previous week')} v={d(tip.d)} />}
        </Tip>
      )}
    </div>
  );
}
