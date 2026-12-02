import { describe, expect, it } from 'vitest';
import { EASE, countUpValue } from './motion';

describe('countUpValue', () => {
  it('starts at the from value', () => expect(countUpValue(0, 100, 0)).toBe(0));
  it('ends exactly on the target', () => expect(countUpValue(0, 100, 1)).toBe(100));
  it('clamps beyond the end', () => expect(countUpValue(0, 100, 2.5)).toBe(100));
  it('eases out: past the linear midpoint at t=0.5', () => {
    const v = countUpValue(0, 100, 0.5);
    expect(v).toBeGreaterThan(50);
    expect(v).toBeLessThan(100);
  });
  it('counts down as well as up', () => {
    expect(countUpValue(100, 40, 1)).toBe(40);
    expect(countUpValue(100, 40, 0.5)).toBeLessThan(70);
  });
  it('returns the final value immediately when motion is reduced', () => {
    expect(countUpValue(0, 100, 0.2, true)).toBe(100);
  });
});

describe('EASE', () => {
  it('is the brand cubic-bezier(.2,.8,.2,1)', () => expect(EASE).toEqual([0.2, 0.8, 0.2, 1]));
});
