import { describe, expect, it } from 'vitest';
import { areaData, donutData, niceTicks, ringData, spark, trendData, vbarData } from './builders';

describe('spark', () => {
  it('builds one point per value and a closed area path', () => {
    const s = spark([1, 2, 3], '#1F4D3A');
    expect(s.line.split(' ')).toHaveLength(3);
    expect(s.area.startsWith('M')).toBe(true);
    expect(s.area.endsWith('Z')).toBe(true);
  });
  it('puts the highest value at the top (smaller y)', () => {
    const [a, , c] = spark([1, 2, 3], '#000').line.split(' ').map((p) => Number(p.split(',')[1]));
    expect(c).toBeLessThan(a);
  });
});

describe('vbarData', () => {
  const o = {
    title: 't', sub: 's', aria: 'a', max: 150, ticks: [0, 50, 100, 150], showVals: true,
    cats: [{ label: 'Flood', color: '#1F4D3A' }, { label: 'Hail', color: '#7FBF95' }],
    series: [{ label: 'Claims', color: '#1F4D3A', vals: [128, 38] }],
  };
  it('scales bar height to the value against max', () => {
    const m = vbarData(o);
    expect(Number(m.bars[0].h)).toBeCloseTo((128 / 150) * 162, 1);
  });
  it('colours single-series bars per category', () => {
    expect(vbarData(o).bars[1].color).toBe('#7FBF95');
  });
  it('emits value labels and a grid with one line per tick', () => {
    const m = vbarData(o);
    expect(m.vals.map((v) => v.v)).toEqual(['128', '38']);
    expect(m.grid).toHaveLength(4);
  });
  it('enforces a minimum visible bar height of 2', () => {
    const m = vbarData({ ...o, series: [{ label: 'c', color: '#000', vals: [0, 0] }] });
    expect(Number(m.bars[0].h)).toBe(2);
  });
});

describe('donutData', () => {
  const m = donutData({
    title: 't', sub: 's', unit: 'claims', aria: 'a',
    segs: [{ label: 'Approved', v: 127, color: '#3E9B57' }, { label: 'Awaiting', v: 36, color: '#2E8FB8' }, { label: 'Human', v: 29, color: '#D69A22' }, { label: 'Rejected', v: 21, color: '#D9614C' }],
  });
  const C = 2 * Math.PI * 74;
  it('totals the segments', () => expect(m.total).toBe('213'));
  it('sizes each arc to its share of the circumference minus a 3px gap', () => {
    const d = (127 / 213) * C - 3;
    expect(m.segs[0].dash).toBe(`${d.toFixed(2)} ${(C - d).toFixed(2)}`);
  });
  it('offsets each arc by the cumulative length before it', () => {
    expect(m.segs[0].off).toBe('0.00');
    expect(Number(m.segs[1].off)).toBeCloseTo(-(127 / 213) * C, 1);
  });
  it('reports rounded percentages that sum to about 100', () => {
    const sum = m.legend.reduce((a, l) => a + parseInt(l.pct, 10), 0);
    expect(sum).toBeGreaterThanOrEqual(99);
    expect(sum).toBeLessThanOrEqual(101);
  });
});

describe('areaData', () => {
  const m = areaData({
    title: 't', sub: 's', aria: 'a', gid: 'g', color: '#2E8FB8', labels: ['a', 'b', 'c'], vals: [1, 2, 3], max: 4, ticks: [0, 2, 4], tickFmt: (t) => `${t} d`,
  });
  it('has a point per value and tick labels from tickFmt', () => {
    expect(m.pts).toHaveLength(3);
    expect(m.grid.map((g) => g.label)).toEqual(['0 d', '2 d', '4 d']);
  });
  it('has no second line unless vals2 is given', () => expect(m.hasLine2).toBe(false));
  it('keeps the callout inside the plot area', () => {
    expect(Number(m.cbx)).toBeGreaterThanOrEqual(56);
  });
});

describe('ringData', () => {
  it('clamps the fraction between 2% and 100% of the circumference', () => {
    const C = 2 * Math.PI * 56;
    const [lo, hi] = ringData([{ frac: 0 }, { frac: 3 }]);
    expect(lo.dash).toBe(`${(0.02 * C).toFixed(1)} ${C.toFixed(1)}`);
    expect(hi.dash).toBe(`${C.toFixed(1)} ${C.toFixed(1)}`);
  });
});

describe('niceTicks', () => {
  it('covers the data range with round steps', () => {
    const t = niceTicks(4.1, 4.99);
    expect(t[0]).toBeLessThanOrEqual(4.1);
    expect(t[t.length - 1]).toBeGreaterThanOrEqual(4.99);
  });
  it('keeps whole-number steps for counts', () => {
    expect(niceTicks(12, 41, true).every((v) => Number.isInteger(v))).toBe(true);
  });
});

describe('trendData', () => {
  const m = trendData({ labels: ['a', 'b', 'c'], vals: [10, 30, 20], fmt: (n) => `${n}`, color: '#000', integer: true });
  it('has one labelled point per value and a delta from the second point on', () => {
    expect(m.pts.map((p) => p.label)).toEqual(['a', 'b', 'c']);
    expect(m.pts[0].d).toBeNull();
    expect(m.pts[1].d).toBe('+20');
    expect(m.pts[2].d).toBe('−10');
  });
  it('puts higher values higher on the chart', () => {
    expect(Number(m.pts[1].y)).toBeLessThan(Number(m.pts[0].y));
  });
});

describe('areaData callout', () => {
  const base = { title: 't', aria: 'a', gid: 'g', color: '#000', labels: ['a', 'b'], max: 100, ticks: [0, 100], tickFmt: (n: number) => `${n}`, callout: 'x' };
  it('sits above a low last point with no extra headroom', () => {
    const m = areaData({ ...base, vals: [0, 20] });
    expect(Number(m.cby) + 28).toBeLessThan(Number(m.pts[1].y));
    expect(m.top).toBe(0);
  });
  it('stays above a last point near the top by adding headroom', () => {
    const m = areaData({ ...base, vals: [0, 96] });
    expect(Number(m.cby) + 28).toBeLessThan(Number(m.pts[1].y));
    expect(Number(m.cby)).toBeGreaterThanOrEqual(-m.top);
  });
});
