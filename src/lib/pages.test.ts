import { describe, expect, it } from 'vitest';
import { gate, summaryModel, enrolmentRows, alertsFor } from './pages';
import { REG_DEFAULT } from '@/data/farmers';

describe('gate', () => {
  it('opens the payout receipt only once paid', () => {
    expect(gate('mfi-receipt', 'approved').state).toBe('locked');
    expect(gate('mfi-receipt', 'paid').state).toBe('ready');
  });
  it('opens the decision letter once the insurer has decided either way', () => {
    expect(gate('insurer-decision', 'review').state).toBe('locked');
    expect(gate('insurer-decision', 'approved').state).toBe('ready');
    expect(gate('insurer-decision', 'rejected').state).toBe('ready');
  });
  it('shows the re-visit task only while escalated to human review', () => {
    expect(gate('officer-revisit', 'human').state).toBe('ready');
    expect(gate('officer-revisit', 'review').state).toBe('locked');
  });
  it('locks the summary before the demo starts and points back to the guide', () => {
    const g = gate('demo-summary', 'none');
    expect(g.state).toBe('locked');
    expect(g.reason).toContain('guided demo');
    expect(gate('demo-summary', 'queued').state).toBe('ready');
  });
  it('always explains why a page is locked', () => {
    expect(gate('mfi-receipt', 'none').reason?.length).toBeGreaterThan(10);
  });
});

describe('summaryModel', () => {
  const ctx = { lang: 'en' as const, regDone: false };
  it('completes all four workspaces when paid, with the loan-first money', () => {
    const m = summaryModel('paid', ctx);
    expect(m.steps.map((s) => s.ws)).toEqual(['officer', 'insurer', 'mfi', 'farmer']);
    expect(m.steps.every((s) => s.done)).toBe(true);
    expect(m.money).toEqual({ approved: 30000, loan: 26250, bkash: 3750 });
    expect(m.steps[3].detail).toBe('SMS: Tk 3,750 to bKash');
  });
  it('has no payout when rejected', () => expect(summaryModel('rejected', ctx).money).toBeNull());
  it('does not mark the insurer step done while the claim is only on the phone', () => {
    const m = summaryModel('queued', ctx);
    expect(m.steps[0].done).toBe(true);
    expect(m.steps[1].done).toBe(false);
  });
});

describe('enrolmentRows', () => {
  it('lists the seeded enrolments, and adds the new farmer only after registration', () => {
    expect(enrolmentRows({ ...REG_DEFAULT, done: false }, true).some((r) => r.name === 'Jahanara Begum')).toBe(false);
    const rows = enrolmentRows({ ...REG_DEFAULT, done: true }, true);
    expect(rows[0]).toMatchObject({ name: 'Jahanara Begum', sync: 'Synced' });
  });
  it('shows a new enrolment as waiting while the phone is offline', () => {
    expect(enrolmentRows({ ...REG_DEFAULT, done: true }, false)[0].sync).toBe('Waiting to sync');
  });
});

describe('alertsFor', () => {
  it('always has the flood alert and adds sync and claim notices', () => {
    expect(alertsFor('none', true, 0).some((a) => a.title.includes('Flash-flood alert'))).toBe(true);
    expect(alertsFor('queued', false, 3).some((a) => a.title.includes('3 items waiting'))).toBe(true);
    expect(alertsFor('human', true, 0)[0].title).toContain('re-visit');
  });
});
