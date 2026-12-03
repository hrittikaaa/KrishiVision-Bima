import { describe, expect, it } from 'vitest';
import { loansFor, mfiKpis, payoutQueue, payoutView, selectionInfo, settleRowsFor, settlementView, unionRadius, waterfall } from './mfi';
import { SETTLE_ROWS } from '@/data/loans';
import { REG_DEFAULT } from '@/data/farmers';

describe('waterfall (loan first)', () => {
  it('settles the loan before the farmer sees anything', () => {
    expect(waterfall(30000, 26250)).toEqual({ loan: 26250, bkash: 3750 });
  });
  it('never pays the farmer while the loan is not fully cleared', () => {
    expect(waterfall(20000, 26250)).toEqual({ loan: 20000, bkash: 0 });
  });
  it('sends only the remainder when the payout exceeds the loan', () => {
    expect(waterfall(40000, 26250)).toEqual({ loan: 26250, bkash: 13750 });
  });
  it('handles zero and negative approved amounts', () => {
    expect(waterfall(0, 26250)).toEqual({ loan: 0, bkash: 0 });
    expect(waterfall(-5, 100)).toEqual({ loan: 0, bkash: 0 });
  });
});

describe('unionRadius', () => {
  it('grows with the square root of the claim count', () => {
    expect(unionRadius(0)).toBe(7);
    expect(unionRadius(12)).toBe(Math.round(7 + Math.sqrt(12) * 4.2));
  });
});

describe('selectionInfo', () => {
  it('counts Rahim in Fenarbak once his claim has synced', () => {
    const before = selectionInfo({ kind: 'union', name: 'Fenarbak' }, 'none')!;
    const after = selectionInfo({ kind: 'union', name: 'Fenarbak' }, 'verifying')!;
    expect(before.stats.find((s) => s.k === 'Submitted claims')?.v).toBe('11');
    expect(after.stats.find((s) => s.k === 'Submitted claims')?.v).toBe('12');
    expect(after).toMatchObject({ name: 'Fenarbak', risk: 'High flood risk', riskCls: 'b-red', isRahim: true });
  });
  it('adds the settlement to approved payouts once paid', () => {
    const pay = (s: Parameters<typeof selectionInfo>[1]) => parseFloat(selectionInfo({ kind: 'union', name: 'Fenarbak' }, s)!.stats.find((x) => x.k === 'Approved payouts')!.v.replace(/[^0-9.]/g, ''));
    expect(pay('paid')).toBeGreaterThan(pay('approved'));
  });
  it('describes an upazila and returns null for an unknown area', () => {
    expect(selectionInfo({ kind: 'upazila', name: 'Jamalganj' }, 'none')).toMatchObject({ kind: 'Upazila', riskCls: 'b-red' });
    expect(selectionInfo({ kind: 'union', name: 'Nowhere' }, 'none')).toBeNull();
  });
});

describe('loansFor', () => {
  it('derives Rahim\'s claim and repayment cells from the stage', () => {
    const r = (s: Parameters<typeof loansFor>[0]) => loansFor(s, REG_DEFAULT)[0];
    expect(r('none')).toMatchObject({ name: 'Rahim Uddin', claim: ['None', 'b-gray'], rep: ['Due 30 May 2027', 'b-gray', 'calendar'] });
    expect(r('approved').rep[0]).toBe('Settlement pending');
    expect(r('paid')).toMatchObject({ claim: ['Approved · paid', 'b-green'], rep: ['Settled via insurance', 'b-green', 'check'] });
    expect(r('rejected').rep[0]).toBe('Due 30 May · reschedule?');
  });
  it('adds a new enrolment as the second row only after registration', () => {
    expect(loansFor('none', REG_DEFAULT)).toHaveLength(9);
    const withJ = loansFor('none', { ...REG_DEFAULT, done: true });
    expect(withJ).toHaveLength(10);
    expect(withJ[1]).toMatchObject({ name: 'Jahanara Begum', loan: 20000, policy: 'KVB-POL-B27-00431', fresh: true });
  });
});

describe('payoutView', () => {
  it('only offers settlement when the insurer has approved', () => {
    expect(payoutView('approved').canSettle).toBe(true);
    expect(payoutView('review').canSettle).toBe(false);
    expect(payoutView('paid').canSettle).toBe(false);
  });
  it('shows the transaction once paid and a cautionary note before', () => {
    expect(payoutView('paid')).toMatchObject({ s3: 'Sent · TrxID DEMO-9KD4X2', note: 'Loan HU-JML-AG-25-1184 is closed. Rahim was notified by Bangla SMS and voice call.' });
    expect(payoutView('queued').note).toBe("The claim is still on the field officer's phone and has not reached the insurer.");
  });
  it('rejection means no payout', () => expect(payoutView('rejected')).toMatchObject({ s3: 'No payout', st: 'Claim rejected' }));
});

describe('settleRowsFor', () => {
  it('lists Rahim first once approved, completed once paid', () => {
    expect(settleRowsFor('review').map((r) => r.id)).toEqual(['CLM-B27-0088', 'CLM-B27-0087', 'CLM-B27-0085']);
    expect(settleRowsFor('approved')[0]).toMatchObject({ id: 'CLM-B27-0093', status: 'Ready to settle', loan: 26250, bkash: 3750 });
    expect(settleRowsFor('paid')[0].status).toBe('Completed');
  });
});

describe('mfiKpis', () => {
  const v = (s: Parameters<typeof mfiKpis>[0], reg: boolean, label: string) => mfiKpis(s, reg).find((k) => k.label === label)!;
  it('counts the new enrolment and claim', () => {
    expect(v('none', false, 'Total insured farmers').v).toBe(2180);
    expect(v('none', true, 'Total insured farmers').v).toBe(2181);
    expect(v('verifying', false, 'Claims submitted').v).toBe(131);
  });
  it('credits the loan recovery once paid', () => {
    expect(v('approved', false, 'Loans recovered via insurance').v).toBe('Tk 24.6 lakh');
    expect(v('paid', false, 'Loans recovered via insurance').v).toBe('Tk 24.9 lakh');
  });
});

describe('payout queue and settlement detail', () => {
  it('puts the live claim first and then the seeded settlements', () => {
    const q = payoutQueue('review');
    expect(q.map((x) => x.id)).toEqual(['CLM-B27-0093', 'CLM-B27-0088', 'CLM-B27-0087', 'CLM-B27-0085']);
    expect(q[0]).toMatchObject({ live: true, status: 'Awaiting insurer decision' });
    expect(q.slice(1).every((x) => !x.live)).toBe(true);
  });
  it("derives a seeded claim's detail from its own row, never settleable", () => {
    const abdul = SETTLE_ROWS.find((r) => r.name === 'Abdul Kader')!;
    expect(settlementView(abdul)).toMatchObject({ approved: 'Tk 26,400', loan: 'Tk 23,100', bkash: 'Tk 3,300', canSettle: false, paid: false, st: 'Processing', loanPct: 87.5 });
    expect(settlementView(SETTLE_ROWS.find((r) => r.status === 'Completed')!)).toMatchObject({ paid: true, s3: 'Sent to bKash' });
  });
  it("Rahim's split is 87.5% loan", () => expect(payoutView('approved').loanPct).toBe(87.5));
});
