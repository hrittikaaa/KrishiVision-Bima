import { describe, expect, it } from 'vitest';
import type { ChatMsg } from '@/data/chat';
import { STAGES } from './types';
import { CLAIM_IDS, claimEvents, claimInfo, claimRank, stageRank, timeline } from './claimEvents';

const RAHIM = 'CLM-B27-0093';
const msg = (id: number, rank: number, text = 'c'): ChatMsg => ({ id, from: 'mfi', at: 'Just now', text, rank });

describe('claimEvents for the live claim', () => {
  it('has nothing before the claim reaches the insurer', () => {
    expect(claimEvents(RAHIM, 'none')).toEqual([]);
    expect(claimEvents(RAHIM, 'queued')).toEqual([]);
  });
  it('shows filed then under review while verifying', () => {
    const e = claimEvents(RAHIM, 'verifying');
    expect(e.map((x) => x.key)).toEqual(['filed', 'review']);
    expect(e[1].what).toContain('under review');
  });
  it('adds the escalation when a human is needed', () => {
    expect(claimEvents(RAHIM, 'human').map((x) => x.key)).toEqual(['filed', 'review', 'escalated']);
  });
  it('ends with approval, then the confirmed payout split', () => {
    expect(claimEvents(RAHIM, 'approved').map((x) => x.key)).toEqual(['filed', 'review', 'approved']);
    const paid = claimEvents(RAHIM, 'paid');
    expect(paid.map((x) => x.key)).toEqual(['filed', 'review', 'approved', 'paid']);
    expect(paid[3].what).toBe("payout split confirmed · Tk 26,250 to loan HU-JML-AG-25-1184, Tk 3,750 to the farmer's bKash");
  });
  it('records a rejection instead of an approval', () => {
    const k = claimEvents(RAHIM, 'rejected').map((x) => x.key);
    expect(k).toContain('rejected');
    expect(k).not.toContain('approved');
  });
  it('keeps event ranks in step with the stage rank for every stage', () => {
    for (const s of STAGES) for (const ev of claimEvents(RAHIM, s)) expect(ev.rank).toBeLessThanOrEqual(stageRank(s));
  });
});

describe('claimEvents for the seeded claims', () => {
  it('derives filed plus the current status from the claim row', () => {
    expect(claimEvents('CLM-B27-0092', 'none').map((x) => x.key)).toEqual(['filed', 'escalated']);
    expect(claimEvents('CLM-B27-0088', 'none').map((x) => x.key)).toEqual(['filed', 'approved']);
    expect(claimEvents('CLM-B27-0086', 'none').map((x) => x.key)).toEqual(['filed', 'rejected']);
  });
  it('does not change with the demo stage', () => {
    expect(claimEvents('CLM-B27-0092', 'paid')).toEqual(claimEvents('CLM-B27-0092', 'none'));
  });
  it('returns nothing for an unknown claim', () => {
    expect(claimEvents('CLM-X', 'paid')).toEqual([]);
    expect(claimInfo('CLM-X')).toBeNull();
  });
  it('names every claim it lists', () => {
    for (const id of CLAIM_IDS) expect(claimInfo(id)).not.toBeNull();
  });
});

describe('timeline', () => {
  it('puts a comment after the events that existed when it was written, and later events after it', () => {
    // written while under review (rank 2); the claim was escalated afterwards
    const t = timeline(RAHIM, 'human', [msg(1, 2, 'looks fine')]);
    expect(t.map((i) => (i.kind === 'event' ? i.ev.key : 'comment'))).toEqual(['filed', 'review', 'comment', 'escalated']);
  });
  it('keeps comments in the order they were posted', () => {
    const t = timeline(RAHIM, 'review', [msg(5, 2, 'second'), msg(3, 2, 'first')]);
    const texts = t.filter((i) => i.kind === 'msg').map((i) => (i.kind === 'msg' ? i.msg.text : ''));
    expect(texts).toEqual(['first', 'second']);
  });
  it('shows only comments for a claim with no events', () => {
    expect(timeline('CLM-X', 'none', [msg(1, 0)]).map((i) => i.kind)).toEqual(['msg']);
  });
});

describe('claimRank', () => {
  it('follows the stage for the live claim and stays 0 for seeded claims', () => {
    expect(claimRank(RAHIM, 'paid')).toBe(5);
    expect(claimRank('CLM-B27-0092', 'paid')).toBe(0);
  });
});
