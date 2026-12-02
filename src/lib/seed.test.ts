import { describe, expect, it } from 'vitest';
import { parseDeepLink } from './seed';

describe('parseDeepLink', () => {
  it('maps the insurer claim review deep link', () => {
    expect(parseDeepLink('?ws=insurer&page=detail&stage=review')).toEqual({
      route: '/insurer/claims/CLM-B27-0093/',
      params: { stage: 'review' },
      hasParams: true,
    });
  });
  it('maps simple pages in each workspace', () => {
    expect(parseDeepLink('?ws=farmer&page=messages&stage=paid&lang=en')).toMatchObject({ route: '/farmer/messages/', params: { stage: 'paid', lang: 'en' } });
    expect(parseDeepLink('?ws=mfi&page=payouts&stage=approved').route).toBe('/mfi/payouts/');
    expect(parseDeepLink('?ws=officer&page=capture&shot=fail&from=claim')).toMatchObject({ route: '/officer/capture/', params: { shot: 'fail', from: 'claim' } });
  });
  it('defaults to the workspace home when page is missing or unknown', () => {
    expect(parseDeepLink('?ws=insurer').route).toBe('/insurer/');
    expect(parseDeepLink('?ws=mfi&page=nope').route).toBe('/mfi/');
  });
  it('falls back to officer and stage none for unknown values', () => {
    const r = parseDeepLink('?ws=bogus&stage=bogus');
    expect(r.route).toBe('/officer/');
    expect(r.params.stage).toBeUndefined();
  });
  it('parses offline and numeric params', () => {
    expect(parseDeepLink('?offline=true&vstep=2&pts=4').params).toEqual({ offline: true, vstep: 2, pts: 4 });
  });
  it('reports when nothing is set', () => {
    expect(parseDeepLink('').hasParams).toBe(false);
    expect(parseDeepLink('?x=1').hasParams).toBe(false);
  });
});
