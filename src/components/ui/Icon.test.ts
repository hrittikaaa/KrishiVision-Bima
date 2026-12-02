import { describe, expect, it } from 'vitest';
import { iconPaths } from './iconPaths';

describe('iconPaths', () => {
  const names = Object.keys(iconPaths);

  it('ports at least the 85 prototype icons', () => {
    expect(names.length).toBeGreaterThanOrEqual(85);
  });

  it('has non-empty SVG markup for every icon', () => {
    for (const n of names) expect(iconPaths[n as keyof typeof iconPaths].length, n).toBeGreaterThan(10);
  });

  it('contains the icons the screens depend on', () => {
    for (const n of ['camera', 'check-circle', 'wifi-off', 'hourglass', 'repay', 'satellite', 'waves', 'smartphone-sms', 'phone-mobile', 'monitor']) {
      expect(names, n).toContain(n);
    }
  });

  it('embeds no external URLs or xmlns strings', () => {
    const all = JSON.stringify(iconPaths);
    expect(all).not.toMatch(/http/);
    expect(all).not.toMatch(/xmlns/);
  });
});
