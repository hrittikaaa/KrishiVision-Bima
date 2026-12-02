import type { IconName } from '@/components/ui/Icon';
import type { RegForm } from '@/data/farmers';
import { APPROVED, BKASH, LOAN } from '@/data/loans';
import { traceFor } from './derive';
import { loanNum } from './officer';
import { tk } from './format';
import type { BadgeKind, Lang, Stage, Workspace } from './types';

export type GatedPage = 'insurer-decision' | 'mfi-receipt' | 'officer-revisit' | 'demo-summary';

/** Pages that only make sense once the claim reaches a given stage. Locked pages say why instead of showing fake data. */
export function gate(page: GatedPage, stage: Stage): { state: 'ready' | 'locked'; reason?: string } {
  const ok = (cond: boolean, reason: string) => (cond ? { state: 'ready' as const } : { state: 'locked' as const, reason });
  switch (page) {
    case 'insurer-decision': return ok(['approved', 'paid', 'rejected'].includes(stage), 'The insurer has not made a decision on this claim yet.');
    case 'mfi-receipt': return ok(stage === 'paid', 'No settlement receipt yet: the payout has not been released. Settle the approved claim in Payouts & recovery first.');
    case 'officer-revisit': return ok(stage === 'human', 'No re-visit requested. The insurer asks for one when a claim is sent for human review.');
    case 'demo-summary': return ok(stage !== 'none', 'Nothing to summarise yet. Start the guided demo: file the flood claim from the Field Officer app.');
  }
}

export interface SummaryStep { ws: Workspace; title: string; detail: string; time: string; done: boolean; href: string }

export function summaryModel(stage: Stage, ctx: { lang: Lang; regDone: boolean }): { steps: SummaryStep[]; money: { approved: number; loan: number; bkash: number } | null } {
  void ctx;
  const t = traceFor(stage, 5);
  const synced = stage !== 'none' && stage !== 'queued';
  const ai = ['review', 'human', 'approved', 'paid', 'rejected'].includes(stage);
  const steps: SummaryStep[] = [
    { ws: 'officer', title: 'Field Officer files the claim', detail: t[0].text, time: '12 Apr, 09:48', done: stage !== 'none', href: '/officer/claim/' },
    { ws: 'insurer', title: ai ? 'AI verifies, a human reviewer decides' : 'Insurer receives the claim', detail: t[1].text, time: ai ? '12–14 Apr' : '12 Apr, 09:48', done: synced, href: '/insurer/claims/CLM-B27-0093/' },
    { ws: 'mfi', title: 'MFI settles the loan first', detail: t[2].text, time: '14 Apr, 11:24', done: stage === 'paid', href: '/mfi/payouts/' },
    { ws: 'farmer', title: 'Farmer is told in Bangla', detail: t[3].text, time: '14 Apr, 11:25', done: stage === 'paid' || stage === 'rejected', href: '/farmer/messages/' },
  ];
  return { steps, money: stage === 'approved' || stage === 'paid' ? { approved: APPROVED, loan: LOAN, bkash: BKASH } : null };
}

export interface EnrolmentRow { name: string; village: string; policy: string; loan: number; sync: 'Synced' | 'Waiting to sync'; when: string; fresh?: boolean; badge: BadgeKind }

export function enrolmentRows(reg: RegForm, online: boolean): EnrolmentRow[] {
  const seeded: EnrolmentRow[] = [
    { name: 'Rokeya Begum', village: 'Shibpur, Fenarbak', policy: 'KVB-POL-B27-00398B', loan: 24000, sync: 'Synced', when: '6 Jan 2027', badge: 'b-green' },
    { name: 'Shafiq Mia', village: 'Uttar Beheli, Beheli', policy: 'KVB-POL-B27-00402', loan: 18000, sync: 'Synced', when: '6 Jan 2027', badge: 'b-green' },
    { name: 'Kamal Hossain', village: 'Balijuri, Tahirpur', policy: 'KVB-POL-B27-00317', loan: 28000, sync: 'Synced', when: '4 Jan 2027', badge: 'b-green' },
  ];
  if (!reg.done) return seeded;
  return [{ name: reg.name, village: `${reg.village}, ${reg.union}`, policy: 'KVB-POL-B27-00431', loan: loanNum(reg.loan), sync: online ? 'Synced' : 'Waiting to sync', when: 'Today', fresh: true, badge: online ? 'b-green' : 'b-amber' }, ...seeded];
}

export interface Alert { title: string; text: string; time: string; icon: IconName; tint: string }

export function alertsFor(stage: Stage, online: boolean, queued: number): Alert[] {
  const out: Alert[] = [];
  if (stage === 'human') out.push({ title: 'Plot re-visit requested', text: 'The insurer sent CLM-B27-0093 for human review. Open the re-visit task.', time: 'Just now', icon: 'user', tint: 'tint-amber c-amber' });
  if (queued > 0) out.push({ title: `${queued} items waiting to sync`, text: online ? 'Connection restored. Sync starts automatically.' : 'Saved on this phone. They upload when you are back online.', time: 'Now', icon: 'cloud-up', tint: 'tint-sky c-sky' });
  if (stage === 'approved' || stage === 'paid') out.push({ title: 'Claim CLM-B27-0093 approved', text: stage === 'paid' ? "The loan is settled and Rahim's bKash payout was sent." : "The MFI will settle Rahim's loan first.", time: '14 Apr, 11:06', icon: 'check-circle', tint: 'tint-leaf c-leaf' });
  out.push(
    { title: 'Flash-flood alert for Jamalganj haors', text: 'Photograph damaged plots within 72 hours of the event.', time: '11 Apr, 13:05', icon: 'waves', tint: 'tint-coral c-coral' },
    { title: 'Flowering photo due today', text: 'Shafiq Mia · Beheli', time: 'Today', icon: 'camera', tint: 'tint c-forest' },
    { title: 'Pre-harvest photo tomorrow', text: 'Rokeya Begum · Shibpur', time: 'Tomorrow', icon: 'clock', tint: 'tint-sky c-sky' },
  );
  return out;
}

export const fmtTk = tk;
