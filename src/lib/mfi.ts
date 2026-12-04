import type { IconName } from '@/components/ui/Icon';
import { UNI, UPA } from '@/data/geo';
import type { RegForm } from '@/data/farmers';
import { LOANS, SETTLE_ROWS, TRX_ID, LOAN_REF, OUTSTANDING_NOTE, APPROVED, LOAN, BKASH, type LoanRow, type SettleRow } from '@/data/loans';
import { loanNum } from './officer';
import { EN, type I18n } from '@/i18n/core';
import type { BadgeKind, Stage } from './types';

const synced = (s: Stage) => s !== 'none' && s !== 'queued';
const approvedish = (s: Stage) => s === 'approved' || s === 'paid';

/** Loan-first waterfall: the outstanding loan is cleared before any amount reaches the farmer's bKash. */
export function waterfall(approved: number, outstanding: number): { loan: number; bkash: number } {
  const a = Math.max(0, approved);
  const loan = Math.min(a, Math.max(0, outstanding));
  return { loan, bkash: a - loan };
}

export const unionRadius = (claims: number): number => Math.round(7 + Math.sqrt(claims) * 4.2);

// ---------- map selection ----------
export type Selection = { kind: 'union' | 'upazila'; name: string } | null;
export interface SelectionInfo { kind: 'Union' | 'Upazila'; name: string; parent: string; risk: string; riskCls: BadgeKind; isRahim: boolean; stats: { k: string; v: string }[] }

export function selectionInfo(sel: Selection, stage: Stage, { t, f }: I18n = EN): SelectionInfo | null {
  if (!sel) return null;
  const s = synced(stage) ? 1 : 0;
  const paid = stage === 'paid';
  const stats = (farmers: number, loan: number, claims: number, pay: number) => [
    { k: t('Insured farmers'), v: f.d(farmers.toLocaleString('en-IN')) }, { k: t('Total crop loans'), v: t('Tk {n} L', { n: f.d(loan.toFixed(1)) }) },
    { k: t('Total insured amount'), v: t('Tk {n} L', { n: f.d((loan * 1.6).toFixed(1)) }) }, { k: t('Submitted claims'), v: f.d(claims) },
    { k: t('Approved payouts'), v: t('Tk {n} L', { n: f.d(pay.toFixed(2)) }) }, { k: t('Outstanding exposure'), v: t('Tk {n} L', { n: f.d((loan - pay * 0.85).toFixed(1)) }) },
  ];
  if (sel.kind === 'union') {
    const u = UNI.find((x) => x.name === sel.name);
    if (!u) return null;
    const rahim = u.name === 'Fenarbak';
    const claims = u.claims + (rahim ? s : 0);
    const pay = Math.round(claims * 0.7) * 0.27 + (rahim && paid ? 0.3 : 0);
    return {
      kind: 'Union', name: t(u.name), parent: t('{u} upazila · Sunamganj', { u: t(u.upazila) }), isRahim: rahim,
      risk: u.risk === 'high' ? t('High flood risk') : u.risk === 'medium' ? t('Medium risk') : t('Low risk'), riskCls: u.risk === 'high' ? 'b-red' : u.risk === 'medium' ? 'b-amber' : 'b-gray',
      stats: stats(u.farmers, u.loan, claims, pay),
    };
  }
  const u = UPA.find((x) => x.name === sel.name);
  if (!u) return null;
  const rahim = u.name === 'Jamalganj';
  const claims = u.claims + (rahim ? s : 0);
  const pay = Math.round(u.claims * 0.7) * 0.27 + (rahim && paid ? 0.3 : 0);
  return {
    kind: 'Upazila', name: t(u.name), parent: t('Sunamganj district'), isRahim: rahim,
    risk: u.exp >= 20 ? t('High flood risk') : u.exp >= 8 ? t('Medium risk') : t('Low risk'), riskCls: u.exp >= 20 ? 'b-red' : u.exp >= 8 ? 'b-amber' : 'b-gray',
    stats: stats(u.farmers, u.exp, claims, pay),
  };
}

// ---------- loans ----------
const NONE: LoanRow['claim'] = ['None', 'b-gray'];
const DUE: LoanRow['rep'] = ['Due 30 May 2027', 'b-gray', 'calendar'];

export function loansFor(stage: Stage, reg: RegForm): LoanRow[] {
  const claim: Record<Stage, LoanRow['claim']> = {
    none: NONE, queued: NONE, verifying: ['AI verifying', 'b-sky'], review: ['Insurer review', 'b-sky'], human: ['Human review', 'b-amber'],
    approved: ['Approved', 'b-green'], paid: ['Approved · paid', 'b-green'], rejected: ['Rejected', 'b-red'],
  };
  const rep: Partial<Record<Stage, LoanRow['rep']>> = {
    approved: ['Settlement pending', 'b-amber', 'hourglass'], paid: ['Settled via insurance', 'b-green', 'check'], rejected: ['Due 30 May · reschedule?', 'b-amber', 'calendar'],
  };
  const rows = LOANS.map((l) => (l.id === 'rahim' ? { ...l, claim: claim[stage], rep: rep[stage] ?? DUE } : l));
  if (reg.done) {
    rows.splice(1, 0, { id: 'jah', name: reg.name, place: `${reg.village}, ${reg.union}, ${reg.upazila}`, policy: 'KVB-POL-B27-00431', ref: 'HU-JML-AG-25-1203', loan: loanNum(reg.loan), claim: NONE, rep: ['New · due 31 May 2027', 'b-sky', 'calendar'], fresh: true });
  }
  return rows;
}

export function loanHistory(row: LoanRow, stage: Stage, { t, f }: I18n = EN): { t: string; when: string; dot: string }[] {
  const h: { t: string; when: string; dot: string }[] = [];
  if (row.id === 'rahim') {
    if (synced(stage)) h.push({ t: t('{id} submitted · flash flood', { id: 'CLM-B27-0093' }), when: t('12 Apr 2027, 09:48'), dot: 'var(--sky)' });
    if (['review', 'human', 'approved', 'paid', 'rejected'].includes(stage)) h.push({ t: t('AI verified · confidence {c}', { c: f.d('0.91') }), when: t('12 Apr 2027, 09:55'), dot: 'var(--sky)' });
    if (stage === 'human') h.push({ t: t('Escalated to human assessor'), when: t('13 Apr 2027'), dot: 'var(--amber)' });
    if (approvedish(stage)) h.push({ t: t('Approved by insurer · {amt}', { amt: f.money(30000) }), when: t('14 Apr 2027, 11:06'), dot: 'var(--leaf)' });
    if (stage === 'paid') h.push({ t: t('Loan settled {a} · {b} to bKash', { a: f.money(26250), b: f.money(3750) }), when: t('14 Apr 2027, 11:24'), dot: 'var(--leaf)' });
    if (stage === 'rejected') h.push({ t: t('Claim rejected by insurer'), when: t('14 Apr 2027, 11:06'), dot: 'var(--coral)' });
  }
  return h.length ? h.reverse() : [{ t: row.claim[0] === 'None' ? t('No claims this season') : t('Claim status: {s}', { s: t(row.claim[0]) }), when: t('Boro 2027'), dot: '#CFCFC5' }];
}

// ---------- payouts ----------
export interface PayoutView {
  st: string; stBadge: BadgeKind; stIcon: IconName;
  s1: string; s1Badge: BadgeKind; s2: string; s2Badge: BadgeKind; s3: string; s3Badge: BadgeKind;
  note: string; approved: string; loan: string; bkash: string;
  /** Only the live claim (Rahim) can be settled from this page. */
  canSettle: boolean; paid: boolean;
  subs: [string, string, string];
  /** Share of the payout that clears the loan, in percent (one decimal). */
  loanPct: number;
}
const pct = (part: number, whole: number) => Math.round((part / whole) * 1000) / 10;

export function payoutView(stage: Stage, { t, f }: I18n = EN): PayoutView {
  const W: Record<Stage, [string, BadgeKind, IconName, string, BadgeKind, string, BadgeKind, string, BadgeKind, string]> = {
    none: ['No claim filed', 'b-gray', 'info', 'Not filed', 'b-gray', 'Not due', 'b-gray', 'No payout', 'b-gray', "When a claim is approved, the payout settles the outstanding loan first. The remainder is sent to the farmer's bKash."],
    queued: ['No claim received', 'b-gray', 'info', 'Not received', 'b-gray', 'Not due', 'b-gray', 'No payout', 'b-gray', "The claim is still on the field officer's phone and has not reached the insurer."],
    verifying: ['Awaiting insurer decision', 'b-sky', 'hourglass', 'AI verifying', 'b-sky', 'Waiting', 'b-gray', 'Waiting', 'b-gray', 'Amounts shown are what an approval at the severe band would produce.'],
    review: ['Awaiting insurer decision', 'b-sky', 'hourglass', 'Awaiting decision', 'b-sky', 'Waiting', 'b-gray', 'Waiting', 'b-gray', 'Amounts shown are what an approval at the severe band would produce.'],
    human: ['With human assessor', 'b-amber', 'user', 'Human review', 'b-amber', 'Waiting', 'b-gray', 'Waiting', 'b-gray', 'The insurer escalated the claim. Nothing is settled until a reviewer decides.'],
    approved: ['Approved · settlement pending', 'b-amber', 'hourglass', 'Approved 14 Apr, 11:06', 'b-green', 'Ready to settle', 'b-amber', 'Released after settlement', 'b-gray', 'Insurer approved {amt}. Settle the loan to release the remainder to the farmer.'],
    paid: ['Completed', 'b-green', 'check-circle', 'Approved 14 Apr, 11:06', 'b-green', 'Settled 14 Apr, 11:24', 'b-green', 'Sent · TrxID {id}', 'b-green', 'Loan {ref} is closed. Rahim was notified by Bangla SMS and voice call.'],
    rejected: ['Claim rejected', 'b-red', 'x-circle', 'Rejected 14 Apr', 'b-red', 'Loan still due 30 May', 'b-amber', 'No payout', 'b-gray', "No payout. Consider rescheduling the loan under the MFI's disaster policy."],
  };
  const [st, stBadge, stIcon, s1, s1Badge, s2, s2Badge, s3, s3Badge, note] = W[stage];
  const wf = waterfall(APPROVED, LOAN);
  const P = { id: TRX_ID, ref: LOAN_REF, amt: f.money(30000) };
  return {
    st: t(st), stBadge, stIcon, s1: t(s1), s1Badge, s2: t(s2), s2Badge, s3: t(s3, P), s3Badge, note: t(note, P), approved: f.money(APPROVED), loan: f.money(wf.loan), bkash: f.money(wf.bkash), canSettle: stage === 'approved', paid: stage === 'paid',
    subs: [t('Severe band (70–80% loss) × 75% of {amt} sum insured', { amt: f.money(40000) }), t('Outstanding balance incl. service charge (illustrative): {a} principal + {b}', { a: f.money(25000), b: f.money(1250) }), t('bKash wallet 017••••4721 (verified at enrolment)')], loanPct: pct(wf.loan, APPROVED),
  };
}

/** Detail view for a seeded settlement row. Uses only the row's own amounts and status. */
export function settlementView(r: SettleRow, { t, f }: I18n = EN): PayoutView {
  const done = r.status === 'Completed';
  return {
    st: t(r.status), stBadge: done ? 'b-green' : 'b-amber', stIcon: done ? 'check-circle' : 'hourglass',
    s1: t('Approved'), s1Badge: 'b-green',
    s2: done ? t('Loan settled') : t('Settling'), s2Badge: done ? 'b-green' : 'b-amber',
    s3: done ? t('Sent to bKash') : t('Released after settlement'), s3Badge: done ? 'b-green' : 'b-gray',
    note: done ? t("The loan was settled first and the remainder was sent to the farmer's bKash.") : t('Settlement is in progress. The remainder is released once the loan is cleared.'),
    approved: f.money(r.approved), loan: f.money(r.loan), bkash: f.money(r.bkash), canSettle: false, paid: done,
    subs: [t('Approved by the insurer'), t('Applied to the outstanding loan'), t("Remainder to the farmer's bKash")], loanPct: pct(r.loan, r.approved),
  };
}

export interface QueueItem { id: string; name: string; amount: number; status: string; badge: BadgeKind; live: boolean }
/** Settlement queue: the live claim (Rahim, driven by the demo stage) first, then the seeded settlements. */
export function payoutQueue(stage: Stage): QueueItem[] {
  const w = payoutView(stage);
  return [
    { id: 'CLM-B27-0093', name: 'Rahim Uddin', amount: APPROVED, status: w.st, badge: w.stBadge, live: true },
    ...SETTLE_ROWS.map((r): QueueItem => ({ id: r.id, name: r.name, amount: r.approved, status: r.status, badge: r.status === 'Completed' ? 'b-green' : 'b-amber', live: false })),
  ];
}

export function settleRowsFor(stage: Stage): (SettleRow & { rahim?: boolean })[] {
  const rows: (SettleRow & { rahim?: boolean })[] = [...SETTLE_ROWS];
  if (approvedish(stage)) rows.unshift({ id: 'CLM-B27-0093', name: 'Rahim Uddin', approved: APPROVED, loan: LOAN, bkash: BKASH, status: stage === 'paid' ? 'Completed' : 'Ready to settle', hl: true, rahim: true });
  return rows;
}

// ---------- overview KPIs ----------
export interface MfiKpi { label: string; v: number | string; sub: string; subCls: string; icon: IconName; tint: string; series: number[]; color: string; highlight?: boolean; href?: string; hrefLabel?: string }

export function mfiKpis(stage: Stage, regDone: boolean, { t, f }: I18n = EN): MfiKpi[] {
  const s = synced(stage) ? 1 : 0;
  const ap = approvedish(stage) ? 1 : 0;
  const reg = regDone ? 1 : 0;
  const paid = stage === 'paid';
  return [
    { label: t('Total insured farmers'), href: '/mfi/loans/', hrefLabel: t('Open insured loans'), v: 2180 + reg, sub: regDone ? t('+{n} enrolled today', { n: f.d(1) }) : t('Sunamganj {n}', { n: f.n(1240) }), subCls: regDone ? 'c-leaf' : 'faint', icon: 'users', tint: 'tint c-forest', series: [1960, 2010, 2075, 2120, 2160, 2180 + reg], color: '#1F4D3A' },
    { label: t('Active crop loans'), href: '/mfi/loans/', hrefLabel: t('Open insured loans'), v: 'Tk 3.12 crore', sub: t('{n} loans', { n: f.n(2180) }), subCls: 'faint', icon: 'bank', tint: 'tint-sky c-sky', series: [2.6, 2.75, 2.88, 2.97, 3.06, 3.12], color: '#2E8FB8' },
    { label: t('Total insured portfolio'), href: '/mfi/map/', hrefLabel: t('Open portfolio map'), v: 'Tk 4.99 crore', sub: t('Sum insured'), subCls: 'faint', icon: 'shield', tint: 'tint-leaf c-leaf', series: [4.1, 4.4, 4.6, 4.75, 4.9, 4.99], color: '#3E9B57' },
    { label: t('Claims submitted'), href: '/mfi/loans/', hrefLabel: t('Open insured loans'), v: 130 + s, sub: s ? t('+{n} · Rahim Uddin', { n: f.d(1) }) : t('Boro 2027'), subCls: s ? 'c-amber' : 'faint', icon: 'file-plus', tint: 'tint-amber c-amber', series: [2, 4, 7, 12, 61, 130 + s], color: '#D69A22' },
    { label: t('Claims approved'), href: '/mfi/payouts/', hrefLabel: t('Open payouts & recovery'), v: 97 + ap, sub: ap ? t('+{n} today', { n: f.d(1) }) : t('{p} approval rate', { p: f.d('75%') }), subCls: ap ? 'c-leaf' : 'faint', icon: 'check-circle', tint: 'tint-leaf c-leaf', series: [1, 3, 5, 9, 44, 97 + ap], color: '#3E9B57' },
    { label: t('Loans recovered via insurance'), href: '/mfi/payouts/', hrefLabel: t('Open payouts & recovery'), v: paid ? 'Tk 24.9 lakh' : 'Tk 24.6 lakh', sub: paid ? t('+{amt} today', { amt: f.money(26250) }) : t('Applied to loans'), subCls: paid ? 'c-leaf' : 'faint', icon: 'repay', tint: 'tint c-forest', series: [0.4, 0.9, 1.5, 3.8, 7.2, paid ? 24.86 : 24.6], color: '#1F4D3A', highlight: paid },
  ];
}
