import type { IconName } from '@/components/ui/Icon';
import { GUIDE_COPY } from '@/data/copy';
import { RAHIM_ID } from '@/data/claims';
import type { Stage } from './types';

export interface Guide {
  step: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  /** 'sync' = bring the phone online and sync before navigating. */
  action?: 'sync';
}

const GUIDE_HREF: Record<Stage, string> = {
  none: '/officer/claim/',
  queued: '/officer/sync/',
  verifying: '/insurer/queue/',
  review: `/insurer/claims/${RAHIM_ID}/`,
  human: `/insurer/claims/${RAHIM_ID}/`,
  approved: '/mfi/payouts/',
  paid: '/farmer/messages/',
  rejected: '/farmer/claim/',
};

export function guideFor(stage: Stage, online: boolean): Guide {
  const g = GUIDE_COPY[stage];
  void online;
  return { ...g, href: GUIDE_HREF[stage], ...(stage === 'queued' ? { action: 'sync' as const } : {}) };
}

export interface TraceItem { ws: 'Field Officer' | 'Insurer' | 'MFI' | 'Farmer'; text: string; icon: IconName; tint: string; href: string }

export function traceFor(stage: Stage, vstep: number): TraceItem[] {
  const synced = stage !== 'none' && stage !== 'queued';
  const off = ({ none: 'Not filed yet', queued: 'Saved offline · waiting to sync' } as Partial<Record<Stage, string>>)[stage] ?? 'Submitted 12 Apr, 09:48';
  const ins: Record<Stage, string> = {
    none: 'Not received', queued: 'Not received — still on the phone', verifying: `AI verifying · stage ${Math.min(6, vstep + 1)} of 6`,
    review: 'AI verified 0.91 · awaiting decision', human: 'With a human assessor', approved: 'Approved by Farhana Islam', paid: 'Approved · paid', rejected: 'Rejected',
  };
  const mfi = ({ approved: 'Loan settlement pending', paid: 'Loan settled via insurance', rejected: 'Loan due 30 May · reschedule' } as Partial<Record<Stage, string>>)[stage] ?? 'Loan current · due 30 May';
  const far: Record<Stage, string> = {
    none: 'Policy active', queued: 'Officer recorded the damage', verifying: 'SMS: photos received', review: 'Claim under review', human: 'Claim under review',
    approved: 'SMS: claim approved', paid: 'SMS: Tk 3,750 to bKash', rejected: 'SMS: claim not approved',
  };
  return [
    { ws: 'Field Officer', text: off, icon: 'camera', tint: 'tint c-forest', href: '/officer/claim/' },
    { ws: 'Insurer', text: ins[stage], icon: 'shield', tint: 'tint-sky c-sky', href: synced ? `/insurer/claims/${RAHIM_ID}/` : '/insurer/queue/' },
    { ws: 'MFI', text: mfi, icon: 'bank', tint: 'tint-amber c-amber', href: '/mfi/payouts/' },
    { ws: 'Farmer', text: far[stage], icon: 'user', tint: 'tint-leaf c-leaf', href: stage === 'none' ? '/farmer/' : '/farmer/claim/' },
  ];
}

export type ProgressState = 'done' | 'now' | 'todo' | 'rej';
const P_LABELS = ['Filed', 'AI verified', 'Insurer decision', 'Loan settled', 'Farmer paid'];
const DONE_N: Record<Stage, number> = { none: 0, queued: 0, verifying: 1, review: 2, human: 2, approved: 3, paid: 5, rejected: 3 };

export function progressFor(stage: Stage): { label: string; state: ProgressState }[] {
  const doneN = DONE_N[stage];
  return P_LABELS.map((label, i) => ({
    label,
    state: i < doneN ? (stage === 'rejected' && i === 2 ? 'rej' : 'done') : i === doneN && stage !== 'paid' && stage !== 'rejected' ? 'now' : 'todo',
  }));
}

export const progressLabel = (stage: Stage): string =>
  ({ none: 'Not filed yet', queued: 'Saved offline', verifying: 'AI verifying', review: 'Awaiting insurer', human: 'Human review', approved: 'Settlement pending', paid: 'Completed', rejected: 'Rejected' })[stage];
