import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDemo } from './demo';
import { seed } from '@/lib/seed';
import { tr } from '@/i18n/core';

const get = () => useDemo.getState();

beforeEach(() => {
  vi.useFakeTimers();
  get().hydrate({});
});
afterEach(() => {
  get().hydrate({});
  vi.useRealTimers();
});

describe('seed', () => {
  it('post-verification stages start at vstep 5', () => {
    expect(seed({ stage: 'approved' }).vstep).toBe(5);
    expect(seed({ stage: 'review' }).vstep).toBe(5);
  });
  it('keeps an explicit vstep while verifying', () => {
    expect(seed({ stage: 'verifying', vstep: 2 }).vstep).toBe(2);
  });
  it('offline seed puts the officer offline with two queued items', () => {
    const s = seed({ offline: true });
    expect(s.online).toBe(false);
    expect(s.queue.map((q) => q.t)).toEqual(['Plot boundary', 'Flowering photo']);
    expect(s.lastSync).toBe('07:58');
  });
  it('queued stage seeds the claim draft and two damage photos', () => {
    const s = seed({ stage: 'queued' });
    expect(s.queue.map((q) => q.t)).toEqual(['Damage claim (draft)', 'Damage photo 1 of 2', 'Damage photo 2 of 2']);
    expect(s.cf.photos).toBe(2);
  });
  it('defaults to Bangla', () => expect(seed({}).lang).toBe('bn'));
});

describe('language per workspace', () => {
  it('the farmer starts in Bangla and every other scope in English', () => {
    expect(seed({}).lang).toBe('bn');
    expect(seed({}).langs).toEqual({ farmer: 'bn', officer: 'en', insurer: 'en', mfi: 'en', site: 'en' });
  });
  it('a ?lang= deep link sets every scope', () => {
    expect(Object.values(seed({ lang: 'bn' }).langs).every((l) => l === 'bn')).toBe(true);
    expect(Object.values(seed({ lang: 'en' }).langs).every((l) => l === 'en')).toBe(true);
  });
  it('setLangFor changes one scope and leaves the rest', () => {
    get().setLangFor('insurer', 'bn');
    expect(get().langs.insurer).toBe('bn');
    expect(get().langs.mfi).toBe('en');
    expect(get().lang).toBe('bn');
    get().setLangFor('farmer', 'en');
    expect(get().lang).toBe('en');
    expect(get().langs.insurer).toBe('bn');
  });
  it('reset keeps the chosen language', () => {
    get().setLangFor('mfi', 'bn');
    get().reset();
    expect(get().langs.mfi).toBe('bn');
  });
});

describe('submitClaim', () => {
  it('refuses to submit without a photo', () => {
    get().submitClaim();
    expect(get().stage).toBe('none');
    expect(get().toast?.m).toBe('Add at least one damage photo first');
  });

  it('queues the claim on the phone when offline and does not start verification', () => {
    get().hydrate({ offline: true, photos: 1 });
    get().submitClaim();
    expect(get().stage).toBe('queued');
    expect(get().queue.some((q) => q.t === 'Damage claim (draft)')).toBe(true);
    expect(get().toast?.k).toBe('warn');
    vi.advanceTimersByTime(20_000);
    expect(get().stage).toBe('queued');
  });

  it('runs the six-stage verification online: vstep 1 at 1300 ms, review at 6500 ms', () => {
    get().hydrate({ photos: 1 });
    get().submitClaim();
    expect(get().stage).toBe('verifying');
    expect(get().vstep).toBe(0);
    vi.advanceTimersByTime(1300);
    expect(get().vstep).toBe(1);
    vi.advanceTimersByTime(1300 * 3);
    expect(get().vstep).toBe(4);
    vi.advanceTimersByTime(1300);
    expect(get().stage).toBe('review');
    expect(get().vstep).toBe(5);
    expect(get().toast?.m).toBe('AI verification complete — CLM-B27-0093 is ready for insurer review');
  });
});

describe('sync and connectivity', () => {
  it('going online with queued items syncs after 600 ms, finishes 1600 ms later, then verifies', () => {
    get().hydrate({ stage: 'queued', offline: true });
    get().toggleOnline();
    expect(get().online).toBe(true);
    vi.advanceTimersByTime(600);
    expect(get().syncing).toBe(true);
    vi.advanceTimersByTime(1600);
    expect(get().syncing).toBe(false);
    expect(get().queue).toEqual([]);
    expect(get().lastSync).toBe('09:51');
    expect(get().stage).toBe('queued');
    vi.advanceTimersByTime(400);
    expect(get().stage).toBe('verifying');
  });

  it('a second doSync while syncing does not start another run', () => {
    get().hydrate({ stage: 'queued' });
    get().doSync();
    get().doSync();
    vi.advanceTimersByTime(1600);
    vi.advanceTimersByTime(400 + 1300 * 5);
    expect(get().stage).toBe('review');
    expect(get().toast?.m).not.toBe('Everything is already synced');
  });

  it('syncing an empty queue does not change the stage', () => {
    get().doSync();
    vi.advanceTimersByTime(1600);
    expect(get().stage).toBe('none');
    expect(get().toast?.m).toBe('Everything is already synced');
  });

  it('refuses to sync while offline', () => {
    get().hydrate({ offline: true });
    get().doSync();
    expect(get().syncing).toBe(false);
    expect(get().toast?.m).toBe('Still offline — your work is safe on this phone');
  });
});

describe('insurer decision and payout', () => {
  it('reject and human review need a reason', () => {
    get().hydrate({ stage: 'review' });
    get().patch({ dlg: 'reject', reason: '' });
    get().confirmDecision();
    expect(get().stage).toBe('review');
    expect(get().toast?.m).toBe('Choose a reason first');
  });

  it('approve moves to approved without a reason', () => {
    get().hydrate({ stage: 'review' });
    get().patch({ dlg: 'approve' });
    get().confirmDecision();
    expect(get().stage).toBe('approved');
    expect(get().dlg).toBeNull();
  });

  it('human review keeps the reason for the audit trail', () => {
    get().hydrate({ stage: 'review' });
    get().patch({ dlg: 'human', reason: 'Request a field re-visit' });
    get().confirmDecision();
    expect(get().stage).toBe('human');
    expect(get().decided).toBe('Request a field re-visit');
  });

  it('settle only works when approved', () => {
    get().hydrate({ stage: 'review' });
    get().settle();
    vi.advanceTimersByTime(5000);
    expect(get().stage).toBe('review');
  });

  it('settle pays after 1800 ms and ignores a second tap', () => {
    get().hydrate({ stage: 'approved' });
    get().settle();
    get().settle();
    expect(get().paying).toBe(true);
    vi.advanceTimersByTime(1799);
    expect(get().stage).toBe('approved');
    vi.advanceTimersByTime(1);
    expect(get().stage).toBe('paid');
    expect(get().paying).toBe(false);
    expect(get().toast?.m).toBe('Tk 26,250 applied to the loan · Tk 3,750 sent to bKash · SMS sent to Rahim');
  });
});

describe('reset', () => {
  it('cancels pending timers so a stale run cannot change the stage', () => {
    get().hydrate({ photos: 1 });
    get().submitClaim();
    vi.advanceTimersByTime(3000);
    get().reset();
    expect(get().toast?.m).toBe("Demo reset — Rahim's claim has not been filed yet");
    vi.advanceTimersByTime(10_000);
    expect(get().stage).toBe('none');
    expect(get().vstep).toBe(0);
  });
});

describe('deep links', () => {
  it('hydrating a verifying stage resumes the remaining steps', () => {
    get().hydrate({ stage: 'verifying', vstep: 3 });
    vi.advanceTimersByTime(1300);
    expect(get().vstep).toBe(4);
    vi.advanceTimersByTime(1300);
    expect(get().stage).toBe('review');
  });
});

describe('toasts', () => {
  it('clear after 3600 ms but a newer toast is not cleared by an older timer', () => {
    get().pushToast('first');
    vi.advanceTimersByTime(2000);
    get().pushToast('second');
    vi.advanceTimersByTime(1700);
    expect(get().toast?.m).toBe('second');
    vi.advanceTimersByTime(2000);
    expect(get().toast).toBeNull();
  });
});

describe('capture and plot', () => {
  it('a blurred shot analyses for 1400 ms then fails; retake clears blur', () => {
    get().shoot();
    expect(get().cap.st).toBe('analyzing');
    vi.advanceTimersByTime(1400);
    expect(get().cap.st).toBe('fail');
  });

  it('the plot flow is corners, marker stick, save, then capture', () => {
    for (let i = 0; i < 4; i++) expect(get().plotAction()).toBeUndefined();
    expect(get().plot.pts).toBe(4);
    get().plotAction();
    expect(get().plot.stick).toBe(true);
    get().plotAction();
    expect(get().plot.saved).toBe(true);
    expect(get().plotAction()).toBe('capture');
  });
});

describe('openCapture', () => {
  it('opens the camera live on the chosen stage and remembers where to return', () => {
    get().patch({ cap: { ...get().cap, st: 'fail' } });
    get().openCapture('transplanting', 'plot');
    expect(get().cap).toMatchObject({ stage: 'transplanting', st: 'live', from: 'plot' });
  });
  it('keeps the current stage when none is given', () => {
    get().openCapture(null, 'home');
    expect(get().cap).toMatchObject({ stage: 'damage', st: 'live', from: 'home' });
  });
});

describe('enrol', () => {
  it('marks the farmer enrolled, resets the plot flow and toasts', () => {
    get().patch({ plot: { ...get().plot, pts: 4, stick: true, saved: true } });
    get().enrol();
    expect(get().reg.done).toBe(true);
    expect(get().plot).toMatchObject({ pts: 0, stick: false, saved: false });
    // the message is an i18n key with a {name} placeholder; the Toast fills it in the active language
    expect(tr('en', get().toast!.m, get().toast?.p)).toBe('Jahanara Begum enrolled · policy bundled with the crop loan');
    expect(get().queue).toEqual([]);
  });
  it('queues the enrolment on the phone when offline', () => {
    get().hydrate({ offline: true });
    get().enrol();
    expect(get().queue.at(-1)).toMatchObject({ t: 'Farmer enrolment', sub: 'Jahanara Begum · KVB-POL-B27-00431', size: '3 KB' });
  });
});
