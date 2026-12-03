import { describe, expect, it } from 'vitest';
import { RAIL_NAV, BOTTOM_NAV, isActive } from './nav';

describe('insurer navigation', () => {
  it('has no separate entry for a single claim review', () => {
    for (const list of [RAIL_NAV.insurer, BOTTOM_NAV.insurer]) {
      expect(list.some((i) => i.href.startsWith('/insurer/claims/'))).toBe(false);
    }
  });
  it('keeps Claims queue highlighted inside a claim review and its decision page', () => {
    const queue = RAIL_NAV.insurer.find((i) => i.href === '/insurer/queue/')!;
    expect(isActive('/insurer/queue/', queue, 'insurer')).toBe(true);
    expect(isActive('/insurer/claims/CLM-B27-0093/', queue, 'insurer')).toBe(true);
    expect(isActive('/insurer/claims/CLM-B27-0093/decision/', queue, 'insurer')).toBe(true);
    expect(isActive('/insurer/policies/', queue, 'insurer')).toBe(false);
  });
});
