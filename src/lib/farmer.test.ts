import { describe, expect, it } from 'vitest';
import { claimCardFor, coverFor, messagesFor, moneyFor, nextStepFor, policyRows, trackerFor } from './farmer';

describe('trackerFor', () => {
  it('has nothing to track before a claim exists', () => expect(trackerFor('none', 'en')).toEqual([]));
  it('has six steps and marks them done once paid', () => {
    const t = trackerFor('paid', 'en');
    expect(t).toHaveLength(6);
    expect(t.every((s) => s.state === 'done')).toBe(true);
  });
  it('marks the insurer review as the current step', () => {
    const t = trackerFor('review', 'en');
    expect(t.map((s) => s.state)).toEqual(['done', 'done', 'now', 'todo', 'todo', 'todo']);
  });
  it('shows a rejection at step 4 and skips the payout steps', () => {
    const t = trackerFor('rejected', 'en');
    expect(t[3]).toMatchObject({ state: 'rej', label: 'Not approved' });
    expect([t[4].state, t[5].state]).toEqual(['skip', 'skip']);
  });
  it('speaks Bangla by default wording', () => {
    expect(trackerFor('review', 'bn')[0].label).toBe('দাবি জমা হয়েছে');
  });
  it('says the claim is waiting for network while queued', () => {
    expect(trackerFor('queued', 'en')[0].sub).toBe("Saved on the officer's phone — will be sent when there is network");
  });
});

describe('messagesFor', () => {
  it('has the policy SMS and the pre-harvest note before any claim', () => {
    expect(messagesFor('none', 'en').map((m) => m.channel)).toEqual(['app', 'sms']);
  });
  it('has six messages once paid, newest first, with the settlement SMS on top', () => {
    const m = messagesFor('paid', 'bn');
    expect(m).toHaveLength(6);
    expect(m[0].text).toContain('৳২৬,২৫০');
    expect(m[0].text).toContain('৳৩,৭৫০');
    expect(m[1].channel).toBe('voice');
  });
  it('uses plain English amounts when English is selected', () => {
    expect(messagesFor('paid', 'en')[0].text).toContain('Tk 26,250');
  });
  it('adds an in-app note while the claim is only on the officer phone', () => {
    expect(messagesFor('queued', 'en')[0].channel).toBe('app');
    expect(messagesFor('queued', 'en')).toHaveLength(3);
  });
  it('explains a rejection and tells the farmer who to talk to', () => {
    expect(messagesFor('rejected', 'en')[0].text).toContain('Nasrin Akter');
  });
});

describe('claimCardFor', () => {
  it('is absent before a claim and gives the paid card a green border', () => {
    expect(claimCardFor('none', 'en')).toBeNull();
    expect(claimCardFor('paid', 'en')).toMatchObject({ title: 'Money sent', status: 'Completed', border: 'var(--leaf)' });
  });
  it('fills one segment per tracker step', () => {
    expect(claimCardFor('review', 'en')!.segs).toEqual(['done', 'done', 'now', 'todo', 'todo', 'todo']);
  });
});

describe('policyRows', () => {
  it('shows amounts in the chosen language and never the full insured amount as a payout', () => {
    const bn = policyRows('bn');
    const en = policyRows('en');
    expect(bn.find((r) => r.k === 'বীমার পরিমাণ')?.v).toBe('৳৪০,০০০');
    expect(en.find((r) => r.k === 'Sum insured')?.v).toBe('Tk 40,000');
    expect(en.find((r) => r.k === 'Premium (in the loan)')?.v).toBe('Tk 800');
  });
});

describe('nextStepFor', () => {
  it('has a step for every stage, in both languages', () => {
    for (const lang of ['en', 'bn'] as const)
      for (const st of ['none', 'queued', 'verifying', 'review', 'human', 'approved', 'paid', 'rejected'] as const) {
        const n = nextStepFor(st, lang);
        expect(n.title.length).toBeGreaterThan(0);
        if (n.hl) expect(n.text).toContain(n.hl);
      }
  });
  it('tells the farmer when the answer is nothing, and who to talk to after a rejection', () => {
    expect(nextStepFor('none', 'en').title).toBe('Nothing to do right now');
    expect(nextStepFor('rejected', 'en').tone).toBe('bad');
    expect(nextStepFor('paid', 'en').text).toContain('Tk 3,750');
  });
});

describe('coverFor', () => {
  it('counts the days left to the end of the policy period', () => {
    expect(coverFor('en', '2027-04-14').daysLeft).toBe(47);
    expect(coverFor('bn', '2027-04-14').headline).toBe('৪৭ দিন বাকি');
  });
  it('labels the marker with the date and how much of the cover is used', () => {
    expect(coverFor('en', '2027-04-14').tip).toEqual({ date: 'Today · 14 Apr 2027', used: '103 of 150 days used' });
    expect(coverFor('bn', '2027-04-14').tip.date).toBe('আজ · ১৪ এপ্রিল ২০২৭');
  });
  it('places today inside the bar and clamps outside the period', () => {
    const c = coverFor('en', '2027-04-14');
    expect(c.pct).toBeGreaterThan(65);
    expect(c.pct).toBeLessThan(72);
    expect(coverFor('en', '2026-12-01').pct).toBe(0);
    expect(coverFor('en', '2027-07-01').daysLeft).toBe(0);
  });
});

describe('moneyFor', () => {
  it('says nothing extra is owed before a payout', () => {
    expect(moneyFor('none', 'en').headline).toBe('No extra payment needed');
    expect(moneyFor('none', 'en').rows.map((r) => r.v)).toEqual(['Tk 40,000', 'Tk 25,000', 'Tk 800']);
  });
  it('splits the payout loan-first once approved', () => {
    const m = moneyFor('paid', 'en');
    expect(m.settled).toBe(true);
    expect(m.rows.map((r) => r.v)).toEqual(['Tk 30,000', 'Tk 26,250', 'Tk 3,750']);
  });
});
