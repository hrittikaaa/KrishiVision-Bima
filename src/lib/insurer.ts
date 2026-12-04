import type { IconName } from '@/components/ui/Icon';
import { CLAIM_ROWS, rahimRow, type ClaimRow, type ClaimStatus } from '@/data/claims';
import { EN, type I18n } from '@/i18n/core';
import type { Stage } from './types';

export const synced = (s: Stage): boolean => s !== 'none' && s !== 'queued';

/** Queue rows as the insurer sees them: Rahim's claim only appears once it has actually synced. */
export function claimRowsFor(stage: Stage): ClaimRow[] {
  const r = rahimRow(stage);
  return r ? [r, ...CLAIM_ROWS] : [...CLAIM_ROWS];
}

export interface ClaimFilters { q: string; district: string; type: string; sev: string; date: 'season' | 'recent'; status: 'all' | ClaimStatus }
export const DEFAULT_FILTERS: ClaimFilters = { q: '', district: 'all', type: 'all', sev: 'all', date: 'season', status: 'all' };

export function filterRows(rows: ClaimRow[], f: ClaimFilters) {
  const q = f.q.trim().toLowerCase();
  const filtered = rows.filter((x) =>
    (!q || `${x.id} ${x.farmer} ${x.upazila}`.toLowerCase().includes(q))
    && (f.district === 'all' || x.district === f.district) && (f.type === 'all' || x.type === f.type)
    && (f.sev === 'all' || x.sev === f.sev) && (f.date === 'season' || x.day >= 10));
  const count = (k: ClaimStatus) => filtered.filter((x) => x.st === k).length;
  return {
    filtered,
    shown: filtered.filter((x) => f.status === 'all' || x.st === f.status),
    counts: { all: filtered.length, ai: count('ai'), human: count('human'), pending: count('pending'), approved: count('approved'), rejected: count('rejected') },
  };
}

/** The review screen exists only for a claim that has reached the insurer. */
export const reviewAccess = (s: Stage): 'detail' | 'queue' => (synced(s) ? 'detail' : 'queue');

export type RunState = 'done' | 'run' | 'wait';
/** State of AI pipeline stage `n` (1..6) for the current claim stage. */
export function stageRunState(n: number, stage: Stage, vstep: number): RunState {
  const done = stage === 'verifying' ? vstep : ['review', 'human', 'approved', 'paid', 'rejected'].includes(stage) ? 6 : 0;
  if (n <= done) return 'done';
  return stage === 'verifying' && n === done + 1 ? 'run' : 'wait';
}

export interface Kpi {
  label: string; v: number | string; icon: IconName; tint: string; sub: string; subCls: string; series: number[]; color: string;
  /** Format for numeric values (count-up). */
  suffix?: string;
  /** Page the KPI detail dialog links to. */
  href?: string; hrefLabel?: string;
}

export function insurerKpis(stage: Stage, { t, f }: I18n = EN): Kpi[] {
  const s = synced(stage) ? 1 : 0;
  const aiDone = ['review', 'human', 'approved', 'paid', 'rejected'].includes(stage) ? 1 : 0;
  const open = ['verifying', 'review', 'human'].includes(stage) ? 1 : 0;
  const decided = stage === 'approved' || stage === 'paid';
  return [
    { label: t('Active policies'), href: '/insurer/policies/', hrefLabel: t('Open policies'), v: 2846, icon: 'shield', tint: 'tint c-forest', sub: t('+{n} this week', { n: f.d(12) }), subCls: 'c-leaf', series: [2780, 2795, 2810, 2822, 2834, 2846], color: '#1F4D3A' },
    { label: t('Claims submitted'), href: '/insurer/queue/', hrefLabel: t('Open claims queue'), v: 213 + s, icon: 'file-plus', tint: 'tint-sky c-sky', sub: t('+{n} since 11 Apr', { n: f.d(101 + s) }), subCls: 'c-amber', series: [6, 15, 29, 51, 112, 213 + s], color: '#2E8FB8' },
    { label: t('Awaiting review'), href: '/insurer/queue/', hrefLabel: t('Open claims queue'), v: 36 + open, icon: 'hourglass', tint: 'tint-amber c-amber', sub: t('Median age {n} d', { n: f.d('1.6') }), subCls: 'faint', series: [12, 18, 22, 30, 41, 36], color: '#D69A22' },
    { label: t('AI-verified claims'), href: '/insurer/queue/', hrefLabel: t('Open claims queue'), v: 152 + aiDone, icon: 'cpu', tint: 'tint-sky c-sky', sub: t('{p} of submitted', { p: f.d('71%') }), subCls: 'faint', series: [4, 10, 21, 38, 88, 152 + aiDone], color: '#2E8FB8' },
    { label: t('Needing human assessment'), href: '/insurer/assessments/', hrefLabel: t('Open assessments'), v: 29 + (stage === 'human' ? 1 : 0), icon: 'user', tint: 'tint-amber c-amber', sub: t('Confidence < {p}', { p: f.d('70%') }), subCls: 'faint', series: [2, 3, 6, 9, 24, 29 + (stage === 'human' ? 1 : 0)], color: '#D9614C' },
    { label: t('Total insured crop value'), href: '/insurer/policies/', hrefLabel: t('Open policies'), v: 'Tk 9.86 Cr', icon: 'sprout', tint: 'tint-leaf c-leaf', sub: t('Boro 2027'), subCls: 'faint', series: [9.1, 9.3, 9.5, 9.6, 9.8, 9.86], color: '#3E9B57' },
    { label: t('Median time to decision'), href: '/insurer/reports/', hrefLabel: t('Open reports'), v: '2.4 days', icon: 'clock', tint: 'tint c-forest', sub: t('−{n} d vs early season', { n: f.d('2.4') }), subCls: 'c-leaf', series: [4.8, 4.1, 3.6, 3.2, 2.9, 2.4], color: '#1F4D3A' },
    { label: t('Approved payouts'), href: '/insurer/reports/', hrefLabel: t('Open reports'), v: decided ? 'Tk 41.5 L' : 'Tk 41.2 L', icon: 'wallet', tint: 'tint-leaf c-leaf', sub: t('{p} settled to MFIs', { p: f.d('81%') }), subCls: 'faint', series: [2, 5, 9, 15, 28, decided ? 41.5 : 41.2], color: '#3E9B57' },
  ];
}
