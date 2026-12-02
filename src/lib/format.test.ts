import { describe, expect, it } from 'vitest';
import { bd, money, num, tk } from './format';
import { AI_STAGES } from '@/data/ai';
import { APPROVED, BKASH, LOAN } from '@/data/loans';
import { CLAIM_ROWS } from '@/data/claims';

describe('format', () => {
  it('groups numbers the en-IN way', () => expect(num(2180)).toBe('2,180'));
  it('formats Tk', () => expect(tk(26250)).toBe('Tk 26,250'));
  it('converts digits to Bangla', () => expect(bd('0.71')).toBe('০.৭১'));
  it('formats bn money with the taka sign and Bangla digits', () => expect(money(3750, 'bn')).toBe('৳৩,৭৫০'));
  it('formats en money as Tk', () => expect(money(30000, 'en')).toBe('Tk 30,000'));
});

describe('demo data', () => {
  const sat = AI_STAGES[3];
  const text = sat.checks.map((c) => `${c.label} ${c.val}`).join(' | ');

  it('uses the corrected Sentinel-1 backscatter value', () => {
    expect(text).toContain('−19.4 dB');
    expect(text).not.toContain('−9.8');
  });

  it('labels the NDVI check as a secondary, cloud-limited signal', () => {
    expect(text).toContain('secondary signal, cloud-limited');
  });

  it('keeps the loan-first waterfall consistent', () => {
    expect([APPROVED, LOAN, BKASH]).toEqual([30000, 26250, 3750]);
    expect(LOAN + BKASH).toBe(APPROVED);
  });

  it('seeds nine queue rows that never include Rahim by default', () => {
    expect(CLAIM_ROWS).toHaveLength(9);
    expect(CLAIM_ROWS.some((r) => r.id === 'CLM-B27-0093')).toBe(false);
  });
});
