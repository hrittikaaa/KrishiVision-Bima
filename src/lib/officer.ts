import type { IconName } from '@/components/ui/Icon';
import { TL_DATES, TL_LABELS, TL_QUALITY, TL_UPCOMING, type RegForm } from '@/data/farmers';
import { IMG, STAGE_IMGS, type Img } from '@/data/images';
import { EN, type I18n } from '@/i18n/core';
import type { BadgeKind, Stage } from './types';

// ---------- registration ----------
export const loanNum = (s: string): number => Math.max(0, parseInt(String(s).replace(/[^0-9]/g, ''), 10) || 0);

export function insuranceFor(loan: number): { sumInsured: number; premium: number } {
  const sumInsured = Math.round(loan * 1.6);
  return { sumInsured, premium: Math.round(sumInsured * 0.02) };
}

export function regSummary(r: RegForm, { t, tp, f }: I18n = EN): { k: string; v: string }[] {
  const loan = loanNum(r.loan);
  const ins = insuranceFor(loan);
  return [
    { k: t('Farmer'), v: t(r.name) }, { k: t('Mobile / bKash'), v: f.d(r.phone) },
    { k: t('Address'), v: tp(`${r.village}, ${r.union}, ${r.upazila}, ${r.district}`) },
    { k: t('Crop · season'), v: t('Boro rice · Boro 2027') }, { k: t('MFI / branch'), v: tp(r.mfi) }, { k: t('Crop loan'), v: f.money(loan) },
    { k: t('Sum insured (illustrative)'), v: f.money(ins.sumInsured) }, { k: t('Premium, inside the loan'), v: f.money(ins.premium) },
  ];
}

// ---------- plot boundary ----------
export function plotHint(p: { pts: number; stick: boolean; saved: boolean }, online: boolean, { t, f }: I18n = EN) {
  const closed = p.pts >= 4;
  const text = !closed
    ? p.pts === 0 ? t('Stand at the first corner of the field, then mark it') : t('Walk along the bund to corner {n} of 4', { n: f.d(p.pts + 1) })
    : !p.stick ? t('Boundary closed. Fix the marker stick where photos will be taken')
      : !p.saved ? t('Check the outline, then save the boundary') : t('Plot saved. The baseline photo is due within 7 days');
  const icon: IconName = !closed ? 'route' : !p.stick ? 'flag' : 'check';
  const actionLabel = !closed ? t('Mark corner {n} of 4', { n: f.d(p.pts + 1) }) : !p.stick ? t('Place marker stick') : !p.saved ? t('Save plot boundary') : t('Capture baseline photo');
  const actionIcon: IconName = !closed ? 'pin' : !p.stick ? 'flag' : !p.saved ? 'check' : 'camera';
  const status: { label: string; badge: BadgeKind } = !closed ? { label: t('Drawing'), badge: 'b-amber' }
    : !p.saved ? { label: t('Not saved'), badge: 'b-amber' }
      : online ? { label: t('Registered'), badge: 'b-green' } : { label: t('Saved offline'), badge: 'b-amber' };
  return { text, icon, actionLabel, actionIcon, status, closed };
}

// ---------- claim status tracker ----------
export type StepState = 'done' | 'run' | 'wait' | 'sync' | 'rej';
const STEP_NAMES: [string, string][] = [
  ['Photo verification', 'Quality gate on every image'], ['Same-plot verification', 'GPS boundary, similarity, duplicates'],
  ['Damage classification', 'Growth stage, damage type, severity'], ['Satellite cross-check', 'Sentinel-1 flood and Sentinel-2 NDVI'],
  ['Insurer decision', 'A human reviewer approves or rejects'],
];

export function claimSteps(stage: Stage, vstep: number, { t, f }: I18n = EN) {
  return STEP_NAMES.map(([label, sub], i) => {
    let state: StepState;
    if (stage === 'queued') state = 'sync';
    else if (i < 4) state = stage === 'verifying' ? (i < vstep ? 'done' : i === vstep ? 'run' : 'wait') : stage === 'none' ? 'wait' : 'done';
    else state = ({ review: 'run', human: 'run', approved: 'done', paid: 'done', rejected: 'rej' } as Partial<Record<Stage, StepState>>)[stage] ?? 'wait';
    const stateLabel = t(({ done: i === 4 ? 'Approved' : 'Passed', run: i === 4 ? 'With insurer' : 'Running', wait: 'Waiting', sync: 'Waiting to sync', rej: 'Rejected' } as const)[state]);
    return { n: i + 1, label: t(label), sub: t(sub), state, stateLabel, spinning: state === 'run' && i < 4, num: f.d(i + 1) };
  });
}

// ---------- camera quality checks ----------
export interface CheckRow { label: string; val: string; ok: boolean; warn?: boolean }
export function captureChecks(st: 'fail' | 'pass', { t, f }: I18n = EN): CheckRow[] {
  const rows = captureChecksEn(st);
  return rows.map((r) => ({ ...r, label: t(r.label), val: f.d(t(r.val)) }));
}
function captureChecksEn(st: 'fail' | 'pass'): CheckRow[] {
  return st === 'fail'
    ? [
      { label: 'Image sharpness', val: '0.31 · min 0.60', ok: false }, { label: 'Lighting', val: '0.58 · OK', ok: true },
      { label: 'Field visibility', val: 'Obscured by blur', ok: false, warn: true }, { label: 'Marker stick detected', val: '71% · weak', ok: false, warn: true },
      { label: 'GPS location verified', val: 'Inside plot · ±3 m', ok: true },
    ]
    : [
      { label: 'Image sharpness', val: '0.86', ok: true }, { label: 'Lighting', val: '0.62 · OK', ok: true }, { label: 'Field visibility', val: '94% of frame', ok: true },
      { label: 'Marker stick detected', val: '98%', ok: true }, { label: 'GPS location verified', val: 'Inside plot · ±2.8 m', ok: true },
    ];
}

// ---------- growth timeline ----------
export interface TlItem {
  n: number; label: string; date: string; img?: Img; viewerIndex?: number; q?: string;
  kind: 'done' | 'damage' | 'due' | 'upcoming';
  sync?: 'Synced' | 'Waiting'; status?: string; statusBadge?: BadgeKind; canCapture?: boolean;
}
export interface TlCtx { stage: Stage; online: boolean; photos: number; plotSaved: boolean; name: string }

export function timelineFor(which: 'rahim' | 'jahanara', c: TlCtx, { t }: I18n = EN): TlItem[] {
  if (which === 'rahim') {
    const items: TlItem[] = TL_LABELS.map((label, i) => ({ n: i + 1, label: t(label), date: t(TL_DATES[i]), img: STAGE_IMGS[i], viewerIndex: i, q: t(TL_QUALITY[i]), kind: 'done', sync: 'Synced' }));
    if (c.photos > 0 || c.stage !== 'none') {
      const pend = c.stage === 'queued' || (!c.online && c.stage === 'none');
      items.push({ n: 5, label: t('Damage · flash flood'), date: t('12 Apr 2027'), img: IMG.flood, viewerIndex: 4, q: t('Quality 88'), kind: 'damage', sync: pend ? 'Waiting' : 'Synced' });
    }
    return items;
  }
  return TL_LABELS.map((label, i) => {
    const due = i === 0;
    return {
      n: i + 1, label: t(label), kind: due ? 'due' : 'upcoming',
      date: due ? (c.plotSaved ? t('Due within 7 days') : t('After plot registration')) : t(TL_UPCOMING[i]),
      status: due ? t('Missing · baseline') : t('Upcoming'), statusBadge: due ? 'b-amber' : 'b-gray', canCapture: due && c.plotSaved,
    } satisfies TlItem;
  });
}
