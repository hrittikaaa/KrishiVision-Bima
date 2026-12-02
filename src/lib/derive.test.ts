import { describe, expect, it } from 'vitest';
import { guideFor, progressFor, progressLabel, traceFor } from './derive';
import { STAGES } from './types';

describe('guideFor', () => {
  it('returns a guide for every stage', () => {
    for (const s of STAGES) expect(guideFor(s, true).title.length).toBeGreaterThan(0);
  });
  it('starts at step 1 of 5 and deep-links to the claim form', () => {
    const g = guideFor('none', true);
    expect(g.step).toBe('1 of 5');
    expect(g.href).toBe('/officer/claim/');
  });
  it('queued asks the user to go online and sync', () => {
    expect(guideFor('queued', false).action).toBe('sync');
  });
  it('links each stage to the next workspace', () => {
    expect(guideFor('verifying', true).href).toBe('/insurer/queue/');
    expect(guideFor('review', true).href).toBe('/insurer/claims/CLM-B27-0093/');
    expect(guideFor('approved', true).href).toBe('/mfi/payouts/');
    expect(guideFor('paid', true).href).toBe('/farmer/messages/');
    expect(guideFor('paid', true).step).toBe('5 of 5');
    expect(guideFor('rejected', true).step).toBe('end');
  });
});

describe('traceFor', () => {
  it('shows verification progress for the insurer', () => {
    const t = traceFor('verifying', 2);
    expect(t.find((x) => x.ws === 'Insurer')?.text).toBe('AI verifying · stage 3 of 6');
  });
  it('says the claim is still on the phone while queued', () => {
    const t = traceFor('queued', 0);
    expect(t.find((x) => x.ws === 'Insurer')?.text).toBe('Not received — still on the phone');
    expect(t.find((x) => x.ws === 'Field Officer')?.text).toBe('Saved offline · waiting to sync');
  });
  it('reports the settled loan once paid', () => {
    const t = traceFor('paid', 5);
    expect(t.find((x) => x.ws === 'MFI')?.text).toBe('Loan settled via insurance');
    expect(t.find((x) => x.ws === 'Farmer')?.text).toBe('SMS: Tk 3,750 to bKash');
  });
});

describe('progressFor', () => {
  it('has five steps and marks a rejection on the insurer decision', () => {
    const p = progressFor('rejected');
    expect(p).toHaveLength(5);
    expect(p[2].state).toBe('rej');
  });
  it('paid is fully done and none has nothing done', () => {
    expect(progressFor('paid').every((s) => s.state === 'done')).toBe(true);
    expect(progressFor('none')[0].state).toBe('now');
  });
  it('labels the stages', () => {
    expect(progressLabel('queued')).toBe('Saved offline');
    expect(progressLabel('approved')).toBe('Settlement pending');
  });
});
