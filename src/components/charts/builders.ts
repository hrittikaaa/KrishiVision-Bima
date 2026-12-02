// Pure chart geometry, ported from the prototype's spark / vbarData / donutData / areaData / ringData.
import { num } from '@/lib/format';

export interface LegendRow { label: string; sub?: string; color: string }

// ---------- sparkline (viewBox 110 x 40) ----------
export interface SparkModel { line: string; area: string; lx: string; ly: string; color: string }
export function spark(vals: number[], color: string): SparkModel {
  const n = vals.length;
  const mn = Math.min(...vals);
  const rg = Math.max(...vals) - mn || 1;
  const pts = vals.map((v, i) => [4 + i * (102 / (n - 1)), 34 - ((v - mn) / rg) * 28] as const);
  const strs = pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`);
  const last = pts[n - 1];
  return { line: strs.join(' '), area: `M${pts[0][0].toFixed(1)},40 L${strs.join(' L')} L${last[0].toFixed(1)},40 Z`, lx: last[0].toFixed(1), ly: last[1].toFixed(1), color };
}

// ---------- vertical bars (viewBox 300 x 200) ----------
export interface VBarOpts {
  title: string; sub?: string; aria: string; legend?: LegendRow[];
  max: number; ticks: number[]; tickFmt?: (t: number) => string; showVals?: boolean;
  cats: { label: string; color?: string }[];
  series: { label: string; color: string; vals: number[] }[];
}
export interface VBarModel {
  title: string; sub?: string; aria: string; legend?: LegendRow[];
  bars: { x: string; y: string; w: string; h: string; color: string }[];
  vals: { x: string; y: string; v: string }[];
  grid: { y: string; ty: string; label: string }[];
  xl: { x: string; label: string }[];
}
export function vbarData(o: VBarOpts): VBarModel {
  const x0 = 44, x1 = 292, y1 = 176, H = 162;
  const n = o.cats.length;
  const gw = (x1 - x0) / n;
  const ns = o.series.length;
  const bw = ns === 1 ? Math.min(40, gw * 0.52) : Math.min(24, gw * 0.32);
  const gap = 5;
  const bars: VBarModel['bars'] = [];
  const vals: VBarModel['vals'] = [];
  o.cats.forEach((c, i) => {
    const cx = x0 + gw * i + gw / 2;
    const totalW = ns * bw + (ns - 1) * gap;
    o.series.forEach((sr, j) => {
      const v = sr.vals[i];
      const h = Math.max(2, (v / o.max) * H);
      const x = cx - totalW / 2 + j * (bw + gap);
      bars.push({ x: x.toFixed(1), y: (y1 - h).toFixed(1), w: bw.toFixed(1), h: h.toFixed(1), color: ns === 1 ? c.color ?? sr.color : sr.color });
      if (o.showVals) vals.push({ x: (x + bw / 2).toFixed(1), y: (y1 - h - 6).toFixed(1), v: String(v) });
    });
  });
  return {
    title: o.title, sub: o.sub, aria: o.aria, legend: o.legend, bars, vals,
    grid: o.ticks.map((t) => { const y = y1 - (t / o.max) * H; return { y: y.toFixed(1), ty: (y + 3.5).toFixed(1), label: o.tickFmt ? o.tickFmt(t) : String(t) }; }),
    xl: o.cats.map((c, i) => ({ x: (x0 + gw * i + gw / 2).toFixed(1), label: c.label })),
  };
}

// ---------- donut (viewBox 180 x 180, r 74) ----------
export interface DonutOpts { title: string; sub?: string; aria: string; unit: string; segs: { label: string; v: number; color: string }[] }
export interface DonutModel {
  title: string; sub?: string; aria: string; unit: string; total: string;
  segs: { color: string; dash: string; off: string }[];
  legend: { label: string; color: string; v: string; pct: string }[];
}
export function donutData(o: DonutOpts): DonutModel {
  const C = 2 * Math.PI * 74;
  const tot = o.segs.reduce((a, b) => a + b.v, 0) || 1;
  let cum = 0;
  const segs = o.segs.map((g) => {
    const len = (g.v / tot) * C;
    const d = Math.max(0, len - 3);
    const r = { color: g.color, dash: `${d.toFixed(2)} ${(C - d).toFixed(2)}`, off: (-cum).toFixed(2) };
    cum += len;
    return r;
  });
  return {
    title: o.title, sub: o.sub, aria: o.aria, unit: o.unit, total: num(tot), segs,
    legend: o.segs.map((g) => ({ label: g.label, color: g.color, v: num(g.v), pct: `${Math.round((g.v / tot) * 100)}%` })),
  };
}

// ---------- area + line (viewBox 620 x 232) ----------
export interface AreaOpts {
  title: string; sub?: string; aria: string; gid: string; color: string; color2?: string;
  labels: string[]; vals: number[]; vals2?: number[]; max: number; ticks: number[]; tickFmt: (t: number) => string;
  bars?: number[]; barMax?: number; callout?: string; legend?: { style: string; label: string }[]; foot?: string;
}
export interface AreaModel {
  title: string; sub?: string; aria: string; gid: string; color: string; color2: string;
  hasLine2: boolean; line2: string;
  grid: { y: string; ty: string; label: string }[];
  bars: { x: string; y: string; w: number; h: string }[];
  line: string; area: string; pts: { x: string; y: string }[]; xl: { x: string; label: string }[];
  cbx: string; cby: string; ctx: string; cty: string;
  callout?: string; legend?: { style: string; label: string }[]; foot?: string;
}
export function areaData(o: AreaOpts): AreaModel {
  const x0 = 80, x1 = 600, y1 = 200, H = 180;
  const n = o.vals.length;
  const X = (i: number) => x0 + (i * (x1 - x0)) / (n - 1);
  const Y = (v: number) => y1 - (v / o.max) * H;
  const pts = o.vals.map((v, i) => ({ x: X(i).toFixed(1), y: Y(v).toFixed(1) }));
  const strs = pts.map((p) => `${p.x},${p.y}`);
  const last = pts[n - 1];
  const lx = Math.min(Math.max(Number(last.x), 104), 572);
  const ly = Math.max(Number(last.y) - 44, 2);
  return {
    title: o.title, sub: o.sub, aria: o.aria, gid: o.gid, color: o.color, color2: o.color2 ?? '#D9614C',
    hasLine2: !!o.vals2, line2: o.vals2 ? o.vals2.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ') : '',
    grid: o.ticks.map((t) => ({ y: Y(t).toFixed(1), ty: (Y(t) + 4).toFixed(1), label: o.tickFmt(t) })),
    bars: (o.bars ?? []).map((b, i) => { const h = (b / (o.barMax ?? 1)) * H * 0.85; return { x: (X(i) - 18).toFixed(1), y: (y1 - h).toFixed(1), w: 36, h: h.toFixed(1) }; }),
    line: strs.join(' '), area: `M${pts[0].x},${y1} L${strs.join(' L')} L${last.x},${y1} Z`, pts,
    xl: o.labels.map((l, i) => ({ x: X(i).toFixed(1), label: l })),
    cbx: (lx - 48).toFixed(1), cby: ly.toFixed(1), ctx: lx.toFixed(1), cty: (ly + 18.5).toFixed(1),
    callout: o.callout, legend: o.legend, foot: o.foot,
  };
}

// ---------- rings (viewBox 140 x 140, r 56) ----------
export function ringData<T extends { frac: number }>(list: T[]): (T & { dash: string })[] {
  const C = 2 * Math.PI * 56;
  return list.map((r) => ({ ...r, dash: `${(Math.min(1, Math.max(0.02, r.frac)) * C).toFixed(1)} ${C.toFixed(1)}` }));
}
