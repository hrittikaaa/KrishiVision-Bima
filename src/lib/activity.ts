import type { IconName } from '@/components/ui/Icon';
import { CLAIM_ROWS, rahimRow } from '@/data/claims';
import { PEOPLE, type Party, type Thread } from '@/data/chat';
import { LOAN_REF } from '@/data/loans';
import { messagesFor } from './farmer';
import { alertsFor } from './pages';
import type { Lang, Stage } from './types';

export interface FeedItem { who: string; what: string; time: string; icon: IconName; tint: string; href: string }

const AI_DONE: Stage[] = ['review', 'human', 'approved', 'paid', 'rejected'];

/** Insurer activity feed, newest first (prototype `iActivity`). */
export function insurerActivity(stage: Stage): FeedItem[] {
  const synced = stage !== 'none' && stage !== 'queued';
  const q = '/insurer/queue/';
  const out: FeedItem[] = [];
  if (stage === 'paid') out.push({ who: 'Haor Unnayan Sangstha', what: 'settled loan for CLM-B27-0093 and released Tk 3,750 to bKash', time: 'Just now', icon: 'repay', tint: 'tint-leaf c-leaf', href: q });
  if (stage === 'approved' || stage === 'paid') out.push({ who: 'Farhana Islam', what: 'approved CLM-B27-0093 · Tk 30,000', time: 'Just now', icon: 'check', tint: 'tint-leaf c-leaf', href: q });
  if (stage === 'rejected') out.push({ who: 'Farhana Islam', what: 'rejected CLM-B27-0093', time: 'Just now', icon: 'x-circle', tint: 'tint-coral c-coral', href: q });
  if (stage === 'human') out.push({ who: 'Farhana Islam', what: 'escalated CLM-B27-0093 for human assessment', time: 'Just now', icon: 'user', tint: 'tint-amber c-amber', href: q });
  if (AI_DONE.includes(stage)) out.push({ who: 'Decision engine', what: 'verified CLM-B27-0093 · confidence 0.91 · recommends approval', time: '12 Apr, 09:55', icon: 'cpu', tint: 'tint-sky c-sky', href: q });
  if (synced) out.push({ who: 'Nasrin Akter', what: 'submitted CLM-B27-0093 · flash flood · Jamalganj', time: '12 Apr, 09:48', icon: 'file-plus', tint: 'tint c-forest', href: q });
  out.push(
    { who: 'Decision engine', what: 'escalated CLM-B27-0092 — photo GPS 380 m outside the plot', time: '11 Apr, 17:20', icon: 'alert', tint: 'tint-amber c-amber', href: q },
    { who: 'Decision engine', what: 'escalated CLM-B27-0090 — cloud cover on optical satellite pass', time: '11 Apr, 15:02', icon: 'satellite', tint: 'tint-amber c-amber', href: q },
    { who: 'Tanvir Hasan', what: 'approved CLM-B27-0088 · Abdul Kader · Tahirpur', time: '11 Apr, 12:40', icon: 'check', tint: 'tint-leaf c-leaf', href: q },
  );
  return out.slice(0, 6);
}

/** Claims in the insurer queue that still need a decision (AI verified, human review, pending). */
export function awaitingCount(stage: Stage): number {
  const open = (s: string) => s === 'ai' || s === 'human' || s === 'pending';
  const r = rahimRow(stage);
  return CLAIM_ROWS.filter((x) => open(x.st)).length + (r && open(r.st) ? 1 : 0);
}

/** MFI head-office notifications (prototype `mNotes`). */
export function mfiNotes(stage: Stage): FeedItem[] {
  const synced = stage !== 'none' && stage !== 'queued';
  const out: FeedItem[] = [];
  if (stage === 'paid') out.push({ who: 'Settlement', what: `loan ${LOAN_REF} closed via insurance · Tk 3,750 to bKash`, time: 'Just now', icon: 'repay', tint: 'tint-leaf c-leaf', href: '/mfi/payouts/' });
  if (stage === 'approved') out.push({ who: 'Sabuj General', what: 'approved CLM-B27-0093 · Tk 30,000 ready to settle', time: 'Just now', icon: 'check', tint: 'tint-leaf c-leaf', href: '/mfi/payouts/' });
  if (stage === 'rejected') out.push({ who: 'Sabuj General', what: 'rejected CLM-B27-0093 · consider rescheduling the loan', time: 'Just now', icon: 'x-circle', tint: 'tint-coral c-coral', href: '/mfi/payouts/' });
  if (stage === 'human') out.push({ who: 'Sabuj General', what: 'escalated CLM-B27-0093 for human assessment', time: 'Just now', icon: 'user', tint: 'tint-amber c-amber', href: '/mfi/payouts/' });
  if (stage === 'verifying' || stage === 'review') out.push({ who: 'Sabuj General', what: 'CLM-B27-0093 is under review', time: '12 Apr, 09:55', icon: 'cpu', tint: 'tint-sky c-sky', href: '/mfi/payouts/' });
  if (synced) out.push({ who: 'New claim', what: 'CLM-B27-0093 from Fenarbak union · Rahim Uddin', time: '12 Apr, 09:48', icon: 'file-plus', tint: 'tint-amber c-amber', href: '/mfi/loans/' });
  out.push(
    { who: 'Flood alert', what: 'flood extent overlaps 61% of the Sunamganj book', time: '11 Apr, 13:05', icon: 'waves', tint: 'tint-sky c-sky', href: '/mfi/map/' },
    { who: 'Habibur Rahman', what: 'loan settled via insurance · Tk 32,400', time: '10 Apr', icon: 'repay', tint: 'tint c-forest', href: '/mfi/payouts/' },
  );
  return out.slice(0, 4);
}

/** Open disputes the other side raised, for the bell. They sit above the stage events until someone resolves them. */
export function disputeNotes(threads: Thread[], ws: Party): FeedItem[] {
  return threads
    .filter((t) => t.dispute && t.dispute.by !== ws)
    .map((t) => ({ who: PEOPLE[t.dispute!.by].org, what: `raised a dispute on ${t.id} · ${t.dispute!.reason}`, time: t.dispute!.at, icon: 'alert' as const, tint: 'tint-coral c-coral', href: ws === 'mfi' ? '/mfi/payouts/' : '/insurer/queue/' }));
}

/** Field Officer notifications: the same alerts as the Alerts page, in header-popover shape. */
export function officerNotes(stage: Stage, online: boolean, queued: number): FeedItem[] {
  return alertsFor(stage, online, queued).slice(0, 4).map((a) => ({ who: a.title, what: a.text, time: a.time, icon: a.icon, tint: a.tint, href: '/officer/alerts/' }));
}

/** Farmer notifications: the latest SMS, call and in-app messages. */
export function farmerNotes(stage: Stage, lang: Lang): FeedItem[] {
  const icon = { sms: 'smartphone-sms', voice: 'phone', app: 'bell' } as const;
  const who = { sms: 'SMS', voice: 'Call', app: 'App' } as const;
  return messagesFor(stage, lang).slice(0, 4).map((m) => ({ who: who[m.channel], what: m.text, time: m.time, icon: icon[m.channel], tint: 'tint-sky c-sky', href: '/farmer/messages/' }));
}
