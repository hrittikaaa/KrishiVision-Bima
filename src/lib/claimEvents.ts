import type { IconName } from '@/components/ui/Icon';
import { CLAIM_ROWS, RAHIM_ID, type ClaimRow } from '@/data/claims';
import type { ChatMsg } from '@/data/chat';
import { APPROVED, BKASH, LOAN, LOAN_REF } from '@/data/loans';
import { EN, type I18n } from '@/i18n/core';
import type { Stage } from './types';

/** One fact on a claim's timeline: filed, under review, escalated, approved or rejected, payout split confirmed. */
export interface ClaimEvent { key: string; rank: number; who: string; what: string; time: string; icon: IconName; tint: string }

/** How far Rahim's claim has got, so a comment can be placed after the events that already happened. */
export function stageRank(stage: Stage): number {
  switch (stage) {
    case 'none': case 'queued': return 0;
    case 'verifying': case 'review': return 2;
    case 'human': return 3;
    case 'approved': case 'rejected': return 4;
    case 'paid': return 5;
  }
}

/** Rank to stamp on a new comment: Rahim's claim follows the demo stage, the seeded claims never move. */
export const claimRank = (claimId: string, stage: Stage): number => (claimId === RAHIM_ID ? stageRank(stage) : 0);

const LEAF = 'tint-leaf c-leaf';
const SKY = 'tint-sky c-sky';
const AMBER = 'tint-amber c-amber';
const CORAL = 'tint-coral c-coral';

function rahimEvents(stage: Stage, { t, f }: I18n): ClaimEvent[] {
  const rank = stageRank(stage);
  const out: ClaimEvent[] = [];
  if (rank >= 1) out.push({ key: 'filed', rank: 1, who: t('Nasrin Akter'), what: t('filed {id} · flash flood · Jamalganj', { id: RAHIM_ID }), time: t('12 Apr, 09:48'), icon: 'file-plus', tint: 'tint c-forest' });
  if (stage === 'verifying') out.push({ key: 'review', rank: 2, who: t('Decision engine'), what: t('is verifying the evidence · claim under review'), time: t('12 Apr, 09:50'), icon: 'cpu', tint: SKY });
  else if (rank >= 2) out.push({ key: 'review', rank: 2, who: t('Decision engine'), what: t('verified the claim · confidence {c} · recommends approval', { c: f.d('0.91') }), time: t('12 Apr, 09:55'), icon: 'cpu', tint: SKY });
  if (stage === 'human') out.push({ key: 'escalated', rank: 3, who: t('Farhana Islam'), what: t('escalated the claim for human assessment'), time: t('Just now'), icon: 'user', tint: AMBER });
  if (stage === 'approved' || stage === 'paid') out.push({ key: 'approved', rank: 4, who: t('Farhana Islam'), what: t('approved the claim · {amt}', { amt: f.money(APPROVED) }), time: t('14 Apr, 11:06'), icon: 'check', tint: LEAF });
  if (stage === 'rejected') out.push({ key: 'rejected', rank: 4, who: t('Farhana Islam'), what: t('rejected the claim'), time: t('14 Apr'), icon: 'x-circle', tint: CORAL });
  if (stage === 'paid') out.push({ key: 'paid', rank: 5, who: t('Settlement'), what: t("payout split confirmed · {a} to loan {ref}, {b} to the farmer's bKash", { a: f.money(LOAN), ref: LOAN_REF, b: f.money(BKASH) }), time: t('14 Apr, 11:24'), icon: 'repay', tint: LEAF });
  return out;
}

function staticEvents(r: ClaimRow, { t, f }: I18n): ClaimEvent[] {
  const day = t('{d} Apr', { d: f.d(r.day) });
  const out: ClaimEvent[] = [{ key: 'filed', rank: 0, who: t('Field officer'), what: t('filed {id} · {type} · {where}', { id: r.id, type: t(r.type.toLowerCase()), where: t(r.upazila) }), time: day, icon: 'file-plus', tint: 'tint c-forest' }];
  switch (r.st) {
    case 'ai': out.push({ key: 'review', rank: 0, who: t('Decision engine'), what: t('verified the claim · confidence {c}', { c: f.d(r.conf?.toFixed(2) ?? '') }), time: day, icon: 'cpu', tint: SKY }); break;
    case 'pending': out.push({ key: 'review', rank: 0, who: t('Decision engine'), what: t('verification pending · claim under review'), time: day, icon: 'hourglass', tint: SKY }); break;
    case 'human': out.push({ key: 'escalated', rank: 0, who: t('Decision engine'), what: t('escalated the claim for human assessment'), time: day, icon: 'user', tint: AMBER }); break;
    case 'approved': out.push({ key: 'approved', rank: 0, who: t('Insurer'), what: t('approved the claim'), time: day, icon: 'check', tint: LEAF }); break;
    case 'rejected': out.push({ key: 'rejected', rank: 0, who: t('Insurer'), what: t('rejected the claim'), time: day, icon: 'x-circle', tint: CORAL }); break;
  }
  return out;
}

/** System events for one claim, oldest first. Rahim's follow the demo stage; the others are fixed. */
export function claimEvents(claimId: string, stage: Stage, i: I18n = EN): ClaimEvent[] {
  if (claimId === RAHIM_ID) return rahimEvents(stage, i);
  const row = CLAIM_ROWS.find((r) => r.id === claimId);
  return row ? staticEvents(row, i) : [];
}

/** Who and where a claim is, for naming its thread. Null for ids the demo does not know. */
export function claimInfo(claimId: string): { farmer: string; sub: string } | null {
  if (claimId === RAHIM_ID) return { farmer: 'Rahim Uddin', sub: 'Flash flood · Jamalganj, Sunamganj' };
  const r = CLAIM_ROWS.find((x) => x.id === claimId);
  return r ? { farmer: r.farmer, sub: `${r.type} · ${r.upazila}, ${r.district}` } : null;
}

export const CLAIM_IDS: string[] = [RAHIM_ID, ...CLAIM_ROWS.map((r) => r.id)];

export type TimelineItem = { kind: 'event'; ev: ClaimEvent } | { kind: 'msg'; msg: ChatMsg };

/** Events and comments in one list: a comment sits after every event that had happened when it was written. */
export function timeline(claimId: string, stage: Stage, msgs: ChatMsg[], i: I18n = EN): TimelineItem[] {
  const keyed: { k: [number, number, number]; item: TimelineItem }[] = [
    ...claimEvents(claimId, stage, i).map((ev, i) => ({ k: [ev.rank, 0, i] as [number, number, number], item: { kind: 'event', ev } as TimelineItem })),
    ...msgs.map((msg) => ({ k: [msg.rank, 1, msg.id] as [number, number, number], item: { kind: 'msg', msg } as TimelineItem })),
  ];
  return keyed.sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.k[2] - b.k[2]).map((x) => x.item);
}
