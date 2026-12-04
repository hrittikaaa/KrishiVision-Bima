import type { IconName } from '@/components/ui/Icon';
import { CLAIM_CARD, MESSAGES, TRACK_LABELS, TRACK_REJECTED_LABEL, TRACK_SUBS, type MsgKey } from '@/data/copy';
import { APPROVED, BKASH, LOAN, LOAN_PRINCIPAL, PREMIUM, SUM_INSURED } from '@/data/loans';
import { bd, money } from './format';
import type { BadgeKind, Lang, Stage } from './types';

export type TrackState = 'done' | 'now' | 'todo' | 'rej' | 'skip';
const ACTIVE: Partial<Record<Stage, number>> = { queued: 0, verifying: 1, review: 2, human: 2, approved: 4, paid: 6, rejected: 3 };

export function trackerFor(stage: Stage, lang: Lang): { label: string; sub: string; state: TrackState; icon: IconName }[] {
  const active = ACTIVE[stage];
  if (active === undefined) return [];
  const subs = TRACK_SUBS[lang];
  const icons: Record<TrackState, IconName> = { done: 'check', now: 'hourglass', todo: 'clock', rej: 'x', skip: 'minus' };
  return TRACK_LABELS[lang].map((label, i) => {
    let state: TrackState = i < active ? 'done' : i === active ? 'now' : 'todo';
    if (stage === 'rejected' && i === 3) state = 'rej';
    if (stage === 'rejected' && i > 3) state = 'skip';
    return {
      label: state === 'rej' ? TRACK_REJECTED_LABEL[lang] : label,
      sub: state === 'todo' || state === 'skip' ? '' : subs[`${i}:${stage}`] ?? subs[String(i)] ?? '',
      state, icon: icons[state],
    };
  });
}

export type MsgTone = 'good' | 'bad' | 'wait' | 'info';
export interface Message { channel: 'sms' | 'voice' | 'app'; text: string; time: string; tone: MsgTone }
const MSG_TONE: Record<MsgKey, MsgTone> = { paid: 'good', voice: 'good', approved: 'good', rejected: 'bad', human: 'wait', received: 'wait', queuedApp: 'wait', preharvest: 'info', policy: 'info' };

export function messagesFor(stage: Stage, lang: Lang): Message[] {
  const synced = stage !== 'none' && stage !== 'queued';
  const m = (channel: Message['channel'], key: MsgKey): Message => ({ channel, ...MESSAGES[lang][key], tone: MSG_TONE[key] });
  const out: Message[] = [];
  if (stage === 'paid') out.push(m('sms', 'paid'));
  if (stage === 'approved' || stage === 'paid') out.push(m('voice', 'voice'), m('sms', 'approved'));
  if (stage === 'rejected') out.push(m('sms', 'rejected'));
  if (stage === 'human') out.push(m('sms', 'human'));
  if (synced) out.push(m('sms', 'received'));
  if (stage === 'queued') out.push(m('app', 'queuedApp'));
  out.push(m('app', 'preharvest'), m('sms', 'policy'));
  return out;
}

export function claimCardFor(stage: Stage, lang: Lang) {
  if (stage === 'none') return null;
  const c = CLAIM_CARD[lang][stage];
  const icons: Partial<Record<Stage, IconName>> = { approved: 'check-circle', paid: 'wallet', rejected: 'x-circle', queued: 'wifi-off' };
  const border = ({ approved: 'var(--leaf)', paid: 'var(--leaf)', rejected: '#F0BFB3' } as Partial<Record<Stage, string>>)[stage] ?? '#EBCB85';
  const tone: BadgeKind = stage === 'approved' || stage === 'paid' ? 'b-green' : stage === 'rejected' ? 'b-red' : 'b-amber';
  return {
    ...c, border, icon: icons[stage] ?? ('hourglass' as IconName), tone,
    segs: [0, 1, 2, 3, 4, 5].map((i): TrackState => (stage === 'rejected' && i === 3 ? 'rej' : i < (ACTIVE[stage] ?? 0) ? 'done' : i === ACTIVE[stage] ? 'now' : 'todo')),
    plain: `${c.title} — ${c.sub}`,
  };
}

export function policyRows(lang: Lang): { icon: IconName; k: string; v: string }[] {
  const bn = lang === 'bn';
  return [
    { icon: 'file-text', k: bn ? 'পলিসি নম্বর' : 'Policy number', v: 'KVB-POL-B27-00417' },
    { icon: 'sprout', k: bn ? 'ফসল' : 'Coverage', v: bn ? 'বোরো ধান · ২০২৭' : 'Boro rice · 2027' },
    { icon: 'bank', k: bn ? 'বীমাকৃত কৃষিঋণ' : 'Insured crop loan', v: money(25000, lang) },
    { icon: 'wallet', k: bn ? 'প্রিমিয়াম (ঋণের মধ্যে)' : 'Premium (in the loan)', v: money(PREMIUM, lang) },
    { icon: 'shield', k: bn ? 'বীমার পরিমাণ' : 'Sum insured', v: money(SUM_INSURED, lang) },
    { icon: 'calendar', k: bn ? 'বীমার মেয়াদ' : 'Policy period', v: bn ? '১ জানু – ৩১ মে ২০২৭' : '1 Jan – 31 May 2027' },
    { icon: 'map', k: bn ? 'জমি' : 'Insured field', v: bn ? `${bd('0.71')} একর, শিবপুর` : '0.71 acre, Shibpur' },
  ];
}

export interface NextStep { icon: IconName; tone: MsgTone; title: string; text: string; /** Phrase in `text` to highlight. */ hl?: string }

/** What the farmer has to do now. For most stages the honest answer is "nothing", and saying so is the point. */
export function nextStepFor(stage: Stage, lang: Lang): NextStep {
  const bn = lang === 'bn';
  const tk = money(BKASH, lang);
  const steps: Record<Stage, NextStep> = bn ? {
    none: { icon: 'shield', tone: 'info', title: 'এখন কিছু করার নেই', text: 'আপনার ফসল বীমার আওতায়। ক্ষতি হলে ৭২ ঘণ্টার মধ্যে মাঠকর্মীকে জানান।', hl: '৭২ ঘণ্টার মধ্যে' },
    queued: { icon: 'wifi-off', tone: 'wait', title: 'নেটওয়ার্কের কাছে থাকুন', text: 'মাঠকর্মী ক্ষতির ছবি ফোনে রেখেছেন। নেটওয়ার্ক পেলেই তা পাঠানো হবে।' },
    verifying: { icon: 'scan', tone: 'wait', title: 'আপনার ছবি পরীক্ষা হচ্ছে', text: 'কয়েক মিনিট লাগবে। আপনাকে কিছু করতে হবে না।' },
    review: { icon: 'hourglass', tone: 'wait', title: 'বীমা কোম্পানি সিদ্ধান্ত নিচ্ছে', text: 'সাধারণত ২–৩ দিনে সিদ্ধান্ত আসে। এসএমএসে জানানো হবে।', hl: '২–৩ দিনে' },
    human: { icon: 'user', tone: 'wait', title: 'একজন বিশেষজ্ঞ আপনার দাবি দেখছেন', text: 'মাঠকর্মী আবার আপনার জমিতে আসতে পারেন। ফোন চালু রাখুন।' },
    approved: { icon: 'check-circle', tone: 'good', title: 'আপনার দাবি অনুমোদিত', text: 'আপনাকে কিছু করতে হবে না। আগে আপনার কৃষিঋণ শোধ হবে, বাকি টাকা বিকাশে যাবে।' },
    paid: { icon: 'wallet', tone: 'good', title: 'আর কিছু করার নেই', text: `আপনার ঋণ শোধ হয়েছে এবং ${tk} বিকাশে গেছে।` },
    rejected: { icon: 'x-circle', tone: 'bad', title: 'মাঠকর্মীর সাথে কথা বলুন', text: 'তিনি কারণ বুঝিয়ে বলবেন। ঋণ পুনঃতফসিল হতে পারে।' },
  } : {
    none: { icon: 'shield', tone: 'info', title: 'Nothing to do right now', text: 'Your crop is covered. If it is damaged, tell your field officer within 72 hours.', hl: 'within 72 hours' },
    queued: { icon: 'wifi-off', tone: 'wait', title: 'Stay near a network', text: 'Your officer saved the damage photos on their phone. They are sent as soon as there is a signal.' },
    verifying: { icon: 'scan', tone: 'wait', title: 'Your photos are being checked', text: 'This takes a few minutes. You do not need to do anything.' },
    review: { icon: 'hourglass', tone: 'wait', title: 'The insurer is deciding', text: 'A decision usually comes in 2–3 days. You will get an SMS.', hl: '2–3 days' },
    human: { icon: 'user', tone: 'wait', title: 'A specialist is looking at your claim', text: 'Your field officer may visit your field again. Keep your phone on.' },
    approved: { icon: 'check-circle', tone: 'good', title: 'Your claim is approved', text: 'You do not need to do anything. Your crop loan is repaid first and the rest goes to your bKash.' },
    paid: { icon: 'wallet', tone: 'good', title: 'Nothing more to do', text: `Your loan is settled and ${tk} is in your bKash.` },
    rejected: { icon: 'x-circle', tone: 'bad', title: 'Talk to your field officer', text: 'They can explain the reason. The loan may be rescheduled.' },
  };
  return steps[stage];
}

/** The demo has no real clock; this is "today" for the cover timeline, matching the demo messages. */
export const DEMO_TODAY = '2027-04-14';
const COVER = { start: '2027-01-01', end: '2027-05-31', due: '30 May 2027' } as const;
const MONTH_DAYS = [31, 28, 31, 30, 31] as const;
const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const MONTH_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'] as const;
const DAY = 86_400_000;
const utc = (d: string) => Date.parse(`${d}T00:00:00Z`);

export function coverFor(lang: Lang, today = DEMO_TODAY) {
  const bn = lang === 'bn';
  const total = (utc(COVER.end) - utc(COVER.start)) / DAY;
  const gone = Math.min(total, Math.max(0, (utc(today) - utc(COVER.start)) / DAY));
  const daysLeft = Math.round(total - gone);
  const d = (s: string) => (bn ? bd(s) : s);
  const months = bn ? ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
  const t = new Date(utc(today));
  const dateText = bn ? `${bd(t.getUTCDate())} ${MONTH_BN[t.getUTCMonth()]} ${bd(t.getUTCFullYear())}` : `${t.getUTCDate()} ${MONTH_EN[t.getUTCMonth()]} ${t.getUTCFullYear()}`;
  const used = Math.round(gone);
  return {
    daysLeft, pct: (gone / total) * 100,
    /** Shown when the farmer points at the marker on the bar. */
    tip: { date: bn ? `আজ · ${dateText}` : `Today · ${dateText}`, used: bn ? `${bd(total)} দিনের ${bd(used)} দিন গেছে` : `${used} of ${total} days used` },
    headline: bn ? `${bd(daysLeft)} দিন বাকি` : `${daysLeft} days left`,
    ends: bn ? `মেয়াদ শেষ ${bd('31')} মে ${bd('2027')}` : 'Cover ends 31 May 2027',
    due: bn ? `ঋণ পরিশোধের শেষ দিন ${d(COVER.due).replace('May', 'মে')}` : `Loan due ${COVER.due}`,
    months: months.map((label, i) => ({ label, days: MONTH_DAYS[i] })),
  };
}

export interface MoneyView { headline: string; sub: string; settled: boolean; rows: { k: string; v: string }[] }

/** The farmer's money in plain terms: nothing extra to pay until a claim pays out, then who gets what. */
export function moneyFor(stage: Stage, lang: Lang): MoneyView {
  const bn = lang === 'bn';
  if (stage === 'approved' || stage === 'paid') {
    return {
      settled: true,
      headline: stage === 'paid' ? (bn ? 'বীমার টাকা ভাগ হয়েছে' : 'Your payout has been shared') : (bn ? 'বীমার টাকা ভাগ হবে' : 'Your payout will be shared'),
      sub: bn ? 'আগে ঋণ, তারপর আপনি।' : 'Loan first, then you.',
      rows: [
        { k: bn ? 'অনুমোদিত বীমার টাকা' : 'Approved payout', v: money(APPROVED, lang) },
        { k: bn ? 'আপনার কৃষিঋণ শোধ' : 'Repays your crop loan', v: money(LOAN, lang) },
        { k: bn ? 'আপনার বিকাশে' : 'To your bKash', v: money(BKASH, lang) },
      ],
    };
  }
  return {
    settled: false,
    headline: bn ? 'আলাদা কোনো টাকা দিতে হবে না' : 'No extra payment needed',
    sub: bn ? 'প্রিমিয়াম আপনার ঋণের সাথে যুক্ত।' : 'Your premium is already inside your crop loan.',
    rows: [
      { k: bn ? 'বীমার পরিমাণ' : 'Sum insured', v: money(SUM_INSURED, lang) },
      { k: bn ? 'কৃষিঋণ' : 'Crop loan', v: money(LOAN_PRINCIPAL, lang) },
      { k: bn ? 'প্রিমিয়াম (ঋণের মধ্যে)' : 'Premium (in the loan)', v: money(PREMIUM, lang) },
    ],
  };
}
