import { describe, expect, it } from 'vitest';
import { claimRowsFor, filterRows, insurerKpis, reviewAccess, stageRunState, DEFAULT_FILTERS } from './insurer';

describe('claimRowsFor', () => {
  it('has nine seeded rows before the claim syncs and Rahim first after', () => {
    expect(claimRowsFor('none')).toHaveLength(9);
    expect(claimRowsFor('queued')).toHaveLength(9);
    expect(claimRowsFor('verifying')[0].id).toBe('CLM-B27-0093');
  });
});

describe('filterRows', () => {
  const rows = claimRowsFor('review');
  it('matches by upazila text, case-insensitively', () => {
    const ids = filterRows(rows, { ...DEFAULT_FILTERS, q: 'JAMAL' }).shown.map((r) => r.id);
    expect(ids).toEqual(['CLM-B27-0093', 'CLM-B27-0085']);
  });
  it('filters by severity', () => {
    const shown = filterRows(rows, { ...DEFAULT_FILTERS, sev: 'Severe' }).shown;
    expect(shown.every((r) => r.sev === 'Severe')).toBe(true);
    expect(shown.length).toBe(5);
  });
  it('the 10–12 Apr date filter drops older claims', () => {
    expect(filterRows(rows, { ...DEFAULT_FILTERS, date: 'recent' }).shown.every((r) => r.day >= 10)).toBe(true);
  });
  it('status tabs narrow the shown rows but counts stay on the filtered set', () => {
    const r = filterRows(rows, { ...DEFAULT_FILTERS, status: 'human' });
    expect(r.shown.map((x) => x.id)).toEqual(['CLM-B27-0092', 'CLM-B27-0090']);
    expect(r.counts.all).toBe(10);
    expect(r.counts.human).toBe(2);
  });
  it('returns nothing for a query with no match', () => {
    expect(filterRows(rows, { ...DEFAULT_FILTERS, q: 'zzz' }).shown).toEqual([]);
  });
});

describe('reviewAccess', () => {
  it('only opens the review once the claim has reached the insurer', () => {
    expect(reviewAccess('none')).toBe('queue');
    expect(reviewAccess('queued')).toBe('queue');
    expect(reviewAccess('verifying')).toBe('detail');
    expect(reviewAccess('paid')).toBe('detail');
  });
});

describe('stageRunState', () => {
  it('runs one stage at a time while verifying', () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => stageRunState(n, 'verifying', 2))).toEqual(['done', 'done', 'run', 'wait', 'wait', 'wait']);
  });
  it('completes all six once verification is done', () => {
    expect([1, 2, 3, 4, 5, 6].every((n) => stageRunState(n, 'review', 5) === 'done')).toBe(true);
  });
  it('shows nothing running before the claim arrives', () => {
    expect(stageRunState(1, 'none', 0)).toBe('wait');
  });
});

describe('insurerKpis', () => {
  const v = (s: Parameters<typeof insurerKpis>[0], label: string) => insurerKpis(s).find((k) => k.label === label)!.v;
  it('bumps submitted claims by one once synced', () => {
    expect(v('none', 'Claims submitted')).toBe(213);
    expect(v('verifying', 'Claims submitted')).toBe(214);
  });
  it('counts Rahim as awaiting review only while undecided', () => {
    expect(v('review', 'Awaiting review')).toBe(37);
    expect(v('approved', 'Awaiting review')).toBe(36);
  });
  it('adds an AI-verified claim after verification and a human-assessment claim on escalation', () => {
    expect(v('verifying', 'AI-verified claims')).toBe(152);
    expect(v('review', 'AI-verified claims')).toBe(153);
    expect(v('human', 'Needing human assessment')).toBe(30);
  });
  it('shows the approved payouts as Tk 41.5 L only after approval', () => {
    expect(v('review', 'Approved payouts')).toBe('Tk 41.2 L');
    expect(v('approved', 'Approved payouts')).toBe('Tk 41.5 L');
  });
});
