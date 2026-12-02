import { describe, expect, it } from 'vitest';
import { captureChecks, claimSteps, insuranceFor, loanNum, plotHint, regSummary, timelineFor } from './officer';
import { REG_DEFAULT } from '@/data/farmers';

describe('registration maths', () => {
  it('sum insured is 1.6x the loan and the premium 2% of it', () => {
    expect(insuranceFor(20000)).toEqual({ sumInsured: 32000, premium: 640 });
  });
  it('treats junk loan input as zero', () => {
    expect(loanNum('abc')).toBe(0);
    expect(loanNum('Tk 25,000')).toBe(25000);
    expect(insuranceFor(loanNum(''))).toEqual({ sumInsured: 0, premium: 0 });
  });
  it('summarises the enrolment for the read-back screen', () => {
    const rows = regSummary(REG_DEFAULT);
    expect(rows).toHaveLength(8);
    expect(rows.find((r) => r.k === 'Sum insured (illustrative)')?.v).toBe('Tk 32,000');
    expect(rows.find((r) => r.k === 'Premium, inside the loan')?.v).toBe('Tk 640');
    expect(rows.find((r) => r.k === 'Address')?.v).toBe('Shibpur, Fenarbak, Jamalganj, Sunamganj');
  });
});

describe('plotHint', () => {
  const base = { pts: 0, stick: false, saved: false };
  it('guides the first corner', () => {
    const h = plotHint(base, true);
    expect(h.text).toBe('Stand at the first corner of the field, then mark it');
    expect(h.actionLabel).toBe('Mark corner 1 of 4');
  });
  it('asks for the marker stick once the boundary closes', () => {
    const h = plotHint({ pts: 4, stick: false, saved: false }, true);
    expect(h.actionLabel).toBe('Place marker stick');
    expect(h.status).toEqual({ label: 'Not saved', badge: 'b-amber' });
  });
  it('saves, then leads to the baseline photo', () => {
    expect(plotHint({ pts: 4, stick: true, saved: false }, true).actionLabel).toBe('Save plot boundary');
    const done = plotHint({ pts: 4, stick: true, saved: true }, true);
    expect(done.actionLabel).toBe('Capture baseline photo');
    expect(done.status).toEqual({ label: 'Registered', badge: 'b-green' });
  });
  it('says saved offline when there is no connection', () => {
    expect(plotHint({ pts: 4, stick: true, saved: true }, false).status).toEqual({ label: 'Saved offline', badge: 'b-amber' });
  });
});

describe('claimSteps', () => {
  it('runs the first four steps in sequence while verifying', () => {
    expect(claimSteps('verifying', 2).map((s) => s.state)).toEqual(['done', 'done', 'run', 'wait', 'wait']);
  });
  it('waits to sync while the claim is queued', () => {
    expect(claimSteps('queued', 0).every((s) => s.state === 'sync')).toBe(true);
  });
  it('hands the final step to the insurer, then closes it', () => {
    expect(claimSteps('review', 5)[4]).toMatchObject({ state: 'run', stateLabel: 'With insurer' });
    expect(claimSteps('approved', 5)[4]).toMatchObject({ state: 'done', stateLabel: 'Approved' });
    expect(claimSteps('rejected', 5)[4]).toMatchObject({ state: 'rej', stateLabel: 'Rejected' });
  });
});

describe('captureChecks', () => {
  it('fails sharpness at 0.31 against the 0.60 minimum', () => {
    const c = captureChecks('fail');
    expect(c[0]).toMatchObject({ label: 'Image sharpness', val: '0.31 · min 0.60', ok: false });
  });
  it('passes all five checks', () => {
    expect(captureChecks('pass').every((c) => c.ok)).toBe(true);
  });
});

describe('timelineFor', () => {
  it('Rahim has four synced photos, plus the damage photo once a claim exists', () => {
    const none = timelineFor('rahim', { stage: 'none', online: true, photos: 0, plotSaved: false, name: 'X' });
    expect(none).toHaveLength(4);
    const filed = timelineFor('rahim', { stage: 'review', online: true, photos: 2, plotSaved: false, name: 'X' });
    expect(filed).toHaveLength(5);
    expect(filed[4]).toMatchObject({ label: 'Damage · flash flood', sync: 'Synced' });
  });
  it('shows the damage photo as waiting while it is only on the phone', () => {
    const q = timelineFor('rahim', { stage: 'queued', online: false, photos: 2, plotSaved: false, name: 'X' });
    expect(q[4]).toMatchObject({ sync: 'Waiting' });
  });
  it('a new enrolment is missing its baseline and can only capture after the plot is saved', () => {
    const a = timelineFor('jahanara', { stage: 'none', online: true, photos: 0, plotSaved: false, name: 'Jahanara Begum' });
    expect(a[0]).toMatchObject({ status: 'Missing · baseline', canCapture: false });
    const b = timelineFor('jahanara', { stage: 'none', online: true, photos: 0, plotSaved: true, name: 'Jahanara Begum' });
    expect(b[0].canCapture).toBe(true);
    expect(b[1]).toMatchObject({ status: 'Upcoming' });
  });
});
