import type { IconName } from '@/components/ui/Icon';
import { CLAIM_CARD, MESSAGES, TRACK_LABELS, TRACK_REJECTED_LABEL, TRACK_SUBS, type MsgKey } from '@/data/copy';
import { PREMIUM, SUM_INSURED } from '@/data/loans';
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

export interface Message { channel: 'sms' | 'voice' | 'app'; text: string; time: string }

export function messagesFor(stage: Stage, lang: Lang): Message[] {
  const synced = stage !== 'none' && stage !== 'queued';
  const m = (channel: Message['channel'], key: MsgKey): Message => ({ channel, ...MESSAGES[lang][key] });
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
