import { describe, expect, it } from 'vitest';
import { awaitingCount, insurerActivity, mfiNotes } from './activity';

describe('insurerActivity', () => {
  it('starts with the seeded escalations before Rahim files anything', () => {
    const a = insurerActivity('none');
    expect(a.map((x) => x.what)).toEqual([
      'escalated CLM-B27-0092 — photo GPS 380 m outside the plot',
      'escalated CLM-B27-0090 — cloud cover on optical satellite pass',
      'approved CLM-B27-0088 · Abdul Kader · Tahirpur',
    ]);
  });
  it('puts the newest event first and caps the feed at six', () => {
    const a = insurerActivity('paid');
    expect(a[0].who).toBe('Haor Unnayan Sangstha');
    expect(a).toHaveLength(6);
  });
  it('does not show the claim until it has synced', () => {
    expect(insurerActivity('queued').some((x) => x.what.includes('CLM-B27-0093'))).toBe(false);
    expect(insurerActivity('verifying').some((x) => x.what.includes('submitted CLM-B27-0093'))).toBe(true);
  });
  it('records a rejection and a human escalation', () => {
    expect(insurerActivity('rejected')[0].what).toBe('rejected CLM-B27-0093');
    expect(insurerActivity('human')[0].what).toBe('escalated CLM-B27-0093 for human assessment');
  });
});

describe('awaitingCount', () => {
  it('counts the five seeded claims awaiting a decision', () => expect(awaitingCount('none')).toBe(5));
  it('adds Rahim while his claim is verifying, in review or escalated', () => {
    expect(awaitingCount('verifying')).toBe(6);
    expect(awaitingCount('human')).toBe(6);
  });
  it('drops him once decided', () => {
    expect(awaitingCount('approved')).toBe(5);
    expect(awaitingCount('rejected')).toBe(5);
  });
});

describe('mfiNotes', () => {
  it('leads with the settlement once paid', () => {
    expect(mfiNotes('paid')[0].what).toBe('loan HU-JML-AG-25-1184 closed via insurance · Tk 3,750 to bKash');
  });
  it('always keeps the flood alert', () => {
    expect(mfiNotes('none').some((n) => n.who === 'Flood alert')).toBe(true);
  });
});
