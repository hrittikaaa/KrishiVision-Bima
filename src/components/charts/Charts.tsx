import type { AreaModel, DonutModel, SparkModel, VBarModel } from './builders';
import { Legend } from './DCard';

const AXIS = { fontSize: 11, fill: 'var(--ink-3)' } as const;

export function Sparkline({ m, label }: { m: SparkModel; label: string }) {
  return (
    <svg viewBox="0 0 110 40" className="h-10 w-full" role="img" aria-label={label} preserveAspectRatio="none">
      <g className="wipe">
        <path d={m.area} fill={m.color} opacity={0.12} />
        <polyline points={m.line} fill="none" stroke={m.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
      <circle cx={m.lx} cy={m.ly} r={2.6} fill={m.color} className="svg-fade" />
    </svg>
  );
}

export function VBars({ m }: { m: VBarModel }) {
  return (
    <div className="flex flex-col gap-3">
      <svg viewBox="0 0 300 200" className="w-full" role="img" aria-label={m.aria}>
        {m.grid.map((g) => (
          <g key={g.y}>
            <line x1={44} x2={292} y1={g.y} y2={g.y} stroke="var(--line)" strokeDasharray="3 4" />
            <text x={38} y={g.ty} textAnchor="end" {...AXIS}>{g.label}</text>
          </g>
        ))}
        {m.bars.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={5} fill={b.color} className="growy-svg" style={{ animationDelay: `${i * 60}ms` }} />
        ))}
        {m.vals.map((v, i) => <text key={i} x={v.x} y={v.y} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--ink)" className="svg-fade num">{v.v}</text>)}
        {m.xl.map((x) => <text key={x.x} x={x.x} y={193} textAnchor="middle" {...AXIS}>{x.label}</text>)}
      </svg>
      {m.legend && <Legend rows={m.legend} />}
    </div>
  );
}

export function Donut({ m }: { m: DonutModel }) {
  return (
    <div className="flex flex-wrap items-center gap-5">
      <svg viewBox="0 0 180 180" className="h-[170px] w-[170px] flex-none" role="img" aria-label={m.aria}>
        <g className="pop">
          <g transform="rotate(-90 90 90)">
            <circle cx={90} cy={90} r={74} fill="none" stroke="var(--sage)" strokeWidth={18} />
            {m.segs.map((s, i) => <circle key={i} cx={90} cy={90} r={74} fill="none" stroke={s.color} strokeWidth={18} strokeDasharray={s.dash} strokeDashoffset={s.off} />)}
          </g>
        </g>
        <text x={90} y={90} textAnchor="middle" fontSize={26} fontWeight={800} fill="var(--ink)" className="num">{m.total}</text>
        <text x={90} y={110} textAnchor="middle" fontSize={11.5} fill="var(--ink-3)">{m.unit}</text>
      </svg>
      <ul className="flex min-w-[170px] flex-1 flex-col gap-2">
        {m.legend.map((l) => (
          <li key={l.label} className="flex items-center gap-2 text-[13px]">
            <span className="legend-sw" style={{ background: l.color }} aria-hidden />
            <span className="flex-1 font-semibold">{l.label}</span>
            <span className="num text-[var(--ink-2)]">{l.v}</span>
            <span className="num w-9 text-right text-[var(--ink-3)]">{l.pct}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AreaChart({ m }: { m: AreaModel }) {
  return (
    <div className="flex flex-col gap-3">
      <svg viewBox="0 0 620 232" className="w-full" role="img" aria-label={m.aria}>
        <defs>
          <linearGradient id={m.gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={m.color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={m.color} stopOpacity={0} />
          </linearGradient>
        </defs>
        {m.grid.map((g) => (
          <g key={g.y}>
            <line x1={80} x2={600} y1={g.y} y2={g.y} stroke="var(--line)" strokeDasharray="3 4" />
            <text x={72} y={g.ty} textAnchor="end" {...AXIS}>{g.label}</text>
          </g>
        ))}
        {m.bars.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={4} fill="#DCE7DE" className="growy-svg" style={{ animationDelay: `${i * 60}ms` }} />)}
        <g className="wipe">
          <path d={m.area} fill={`url(#${m.gid})`} />
          {m.hasLine2 && <polyline points={m.line2} fill="none" stroke={m.color2} strokeWidth={2.5} strokeDasharray="6 5" strokeLinecap="round" />}
          <polyline points={m.line} fill="none" stroke={m.color} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
        </g>
        <g className="svg-fade">
          {m.pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={4} fill="#fff" stroke={m.color} strokeWidth={2.5} />)}
          {m.callout && (
            <g>
              <rect x={m.cbx} y={m.cby} width={96} height={28} rx={9} fill="var(--ink)" />
              <text x={m.ctx} y={m.cty} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#fff" className="num">{m.callout}</text>
            </g>
          )}
        </g>
        {m.xl.map((x) => <text key={x.x} x={x.x} y={222} textAnchor="middle" {...AXIS}>{x.label}</text>)}
      </svg>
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
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        {rings.map((r) => (
          <figure key={r.label} className="m-0 flex flex-col items-center gap-2 text-center">
            <svg viewBox="0 0 140 140" className="h-[124px] w-[124px]" role="img" aria-label={`${r.label}: ${r.v} ${r.unit}`}>
              <g className="pop" transform="rotate(-90 70 70)">
                <circle cx={70} cy={70} r={56} fill="none" stroke={r.track} strokeWidth={12} />
                <circle cx={70} cy={70} r={56} fill="none" stroke={r.color} strokeWidth={12} strokeLinecap="round" strokeDasharray={r.dash} />
              </g>
              <text x={70} y={70} textAnchor="middle" fontSize={24} fontWeight={800} fill="var(--ink)" className="num">{r.v}</text>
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
  return (
    <div>
      <div className="mb-2 flex justify-between"><span className="label">{colA}</span><span className="label">{colB}</span></div>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="mb-1 flex justify-between text-[13px]"><span className="font-semibold">{r.label}</span><span className="num font-bold">{r.v}</span></div>
            <div className="bar" role="presentation"><i style={{ width: `${r.pct}%`, background: r.color }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
