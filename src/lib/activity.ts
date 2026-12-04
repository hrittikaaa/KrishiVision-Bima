import type { IconName } from '@/components/ui/Icon';
import { CLAIM_ROWS, rahimRow } from '@/data/claims';
import { PEOPLE, type Party, type Thread } from '@/data/chat';
import { LOAN_REF } from '@/data/loans';
import { messagesFor } from './farmer';
import { alertsFor } from './pages';
import { EN, type I18n } from '@/i18n/core';
import type { Lang, Stage } from './types';

export interface FeedItem { who: string; what: string; time: string; icon: IconName; tint: string; href: string }

const AI_DONE: Stage[] = ['review', 'human', 'approved', 'paid', 'rejected'];

/** Insurer activity feed, newest first (prototype `iActivity`). */
export function insurerActivity(stage: Stage, { t, f }: I18n = EN): FeedItem[] {
  const synced = stage !== 'none' && stage !== 'queued';
  const q = '/insurer/queue/';
  const out: FeedItem[] = [];
  if (stage === 'paid') out.push({ who: t('Haor Unnayan Sangstha'), what: t('settled loan for {id} and released {amt} to bKash', { id: 'CLM-B27-0093', amt: f.money(3750) }), time: t('Just now'), icon: 'repay', tint: 'tint-leaf c-leaf', href: q });
  if (stage === 'approved' || stage === 'paid') out.push({ who: t('Farhana Islam'), what: t('approved {id} · {amt}', { id: 'CLM-B27-0093', amt: f.money(30000) }), time: t('Just now'), icon: 'check', tint: 'tint-leaf c-leaf', href: q });
  if (stage === 'rejected') out.push({ who: t('Farhana Islam'), what: t('rejected {id}', { id: 'CLM-B27-0093' }), time: t('Just now'), icon: 'x-circle', tint: 'tint-coral c-coral', href: q });
  if (stage === 'human') out.push({ who: t('Farhana Islam'), what: t('escalated {id} for human assessment', { id: 'CLM-B27-0093' }), time: t('Just now'), icon: 'user', tint: 'tint-amber c-amber', href: q });
  if (AI_DONE.includes(stage)) out.push({ who: t('Decision engine'), what: t('verified {id} · confidence {c} · recommends approval', { id: 'CLM-B27-0093', c: f.d('0.91') }), time: t('12 Apr, 09:55'), icon: 'cpu', tint: 'tint-sky c-sky', href: q });
  if (synced) out.push({ who: t('Nasrin Akter'), what: t('submitted {id} · flash flood · Jamalganj', { id: 'CLM-B27-0093' }), time: t('12 Apr, 09:48'), icon: 'file-plus', tint: 'tint c-forest', href: q });
  out.push(
    { who: t('Decision engine'), what: t('escalated {id} — photo GPS {m} m outside the plot', { id: 'CLM-B27-0092', m: f.d(380) }), time: t('11 Apr, 17:20'), icon: 'alert', tint: 'tint-amber c-amber', href: q },
    { who: t('Decision engine'), what: t('escalated {id} — cloud cover on optical satellite pass', { id: 'CLM-B27-0090' }), time: t('11 Apr, 15:02'), icon: 'satellite', tint: 'tint-amber c-amber', href: q },
    { who: t('Tanvir Hasan'), what: t('approved {id} · Abdul Kader · Tahirpur', { id: 'CLM-B27-0088' }), time: t('11 Apr, 12:40'), icon: 'check', tint: 'tint-leaf c-leaf', href: q },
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
export function mfiNotes(stage: Stage, { t, f }: I18n = EN): FeedItem[] {
  const synced = stage !== 'none' && stage !== 'queued';
  const out: FeedItem[] = [];
  if (stage === 'paid') out.push({ who: t('Settlement'), what: t('loan {ref} closed via insurance · {amt} to bKash', { ref: LOAN_REF, amt: f.money(3750) }), time: t('Just now'), icon: 'repay', tint: 'tint-leaf c-leaf', href: '/mfi/payouts/' });
  if (stage === 'approved') out.push({ who: t('Sabuj General'), what: t('approved {id} · {amt} ready to settle', { id: 'CLM-B27-0093', amt: f.money(30000) }), time: t('Just now'), icon: 'check', tint: 'tint-leaf c-leaf', href: '/mfi/payouts/' });
  if (stage === 'rejected') out.push({ who: t('Sabuj General'), what: t('rejected {id} · consider rescheduling the loan', { id: 'CLM-B27-0093' }), time: t('Just now'), icon: 'x-circle', tint: 'tint-coral c-coral', href: '/mfi/payouts/' });
  if (stage === 'human') out.push({ who: t('Sabuj General'), what: t('escalated {id} for human assessment', { id: 'CLM-B27-0093' }), time: t('Just now'), icon: 'user', tint: 'tint-amber c-amber', href: '/mfi/payouts/' });
  if (stage === 'verifying' || stage === 'review') out.push({ who: t('Sabuj General'), what: t('{id} is under review', { id: 'CLM-B27-0093' }), time: t('12 Apr, 09:55'), icon: 'cpu', tint: 'tint-sky c-sky', href: '/mfi/payouts/' });
  if (synced) out.push({ who: t('New claim'), what: t('{id} from Fenarbak union · Rahim Uddin', { id: 'CLM-B27-0093' }), time: t('12 Apr, 09:48'), icon: 'file-plus', tint: 'tint-amber c-amber', href: '/mfi/loans/' });
  out.push(
    { who: t('Flood alert'), what: t('flood extent overlaps {p} of the Sunamganj book', { p: f.d('61%') }), time: t('11 Apr, 13:05'), icon: 'waves', tint: 'tint-sky c-sky', href: '/mfi/map/' },
    { who: t('Habibur Rahman'), what: t('loan settled via insurance · {amt}', { amt: f.money(32400) }), time: t('10 Apr'), icon: 'repay', tint: 'tint c-forest', href: '/mfi/payouts/' },
  );
  return out.slice(0, 4);
}

/** Open disputes the other side raised, for the bell. They sit above the stage events until someone resolves them. */
export function disputeNotes(threads: Thread[], ws: Party, { t }: I18n = EN): FeedItem[] {
  return threads
    .filter((th) => th.dispute && th.dispute.by !== ws)
    .map((th) => ({ who: t(PEOPLE[th.dispute!.by].org), what: t('raised a dispute on {id} · {reason}', { id: th.id, reason: t(th.dispute!.reason) }), time: t(th.dispute!.at), icon: 'alert' as const, tint: 'tint-coral c-coral', href: ws === 'mfi' ? '/mfi/payouts/' : '/insurer/queue/' }));
}

/** Field Officer notifications: the same alerts as the Alerts page, in header-popover shape. */
export function officerNotes(stage: Stage, online: boolean, queued: number, i: I18n = EN): FeedItem[] {
  return alertsFor(stage, online, queued, i).slice(0, 4).map((a) => ({ who: a.title, what: a.text, time: a.time, icon: a.icon, tint: a.tint, href: '/officer/alerts/' }));
}

/** Farmer notifications: the latest SMS, call and in-app messages. */
export function farmerNotes(stage: Stage, lang: Lang): FeedItem[] {
  const icon = { sms: 'smartphone-sms', voice: 'phone', app: 'bell' } as const;
  const who = { sms: 'SMS', voice: 'Call', app: 'App' } as const;
  return messagesFor(stage, lang).slice(0, 4).map((m) => ({ who: who[m.channel], what: m.text, time: m.time, icon: icon[m.channel], tint: 'tint-sky c-sky', href: '/farmer/messages/' }));
}
