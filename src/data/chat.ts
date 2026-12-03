import { tk } from '@/lib/format';
import { APPROVED, INSURER_NAME, LOAN, LOAN_PRINCIPAL, LOAN_REF, LOAN_SERVICE_CHARGE, MFI_NAME } from './loans';

export type Party = 'insurer' | 'mfi';

export interface ChatMsg { id: number; from: Party; text: string; at: string; auto?: boolean }
export interface Thread { id: string; title: string; sub: string; msgs: ChatMsg[]; unread: Record<Party, number>; typing: Party | null }

/** The two people who talk in the demo: the same names the workspace headers show. */
export const PEOPLE: Record<Party, { name: string; role: string; org: string; ini: string; tint: string }> = {
  insurer: { name: 'Farhana Islam', role: 'Claims assessor', org: INSURER_NAME, ini: 'FI', tint: 'tint-sky c-sky' },
  mfi: { name: 'Mahmuda Khatun', role: 'Head of agri-finance', org: MFI_NAME, ini: 'MK', tint: 'tint c-forest' },
};

/** Seed threads, oldest message first. Unread counts match who spoke last. */
export function seedThreads(): Thread[] {
  return [
    {
      id: 'clm-0093', title: 'CLM-B27-0093 · Rahim Uddin', sub: 'Loan settlement', typing: null, unread: { insurer: 0, mfi: 1 },
      msgs: [
        { id: 1, from: 'insurer', at: '12 Apr, 10:20', text: `Claim CLM-B27-0093 is approved for ${tk(APPROVED)}. Before we release the payout, can you confirm the outstanding balance on loan ${LOAN_REF}?` },
        { id: 2, from: 'mfi', at: '12 Apr, 10:41', text: `Confirmed: ${tk(LOAN)} outstanding (principal ${tk(LOAN_PRINCIPAL)} plus ${tk(LOAN_SERVICE_CHARGE)} service charge). Please settle the loan first, then send the remainder to the farmer's bKash.` },
        { id: 3, from: 'insurer', at: '12 Apr, 10:44', text: "Understood. The payout waterfall applies it in that order, and you'll get the settlement receipt." },
      ],
    },
    {
      id: 'clm-0092', title: 'CLM-B27-0092 · Escalated', sub: 'Photo outside the plot boundary', typing: null, unread: { insurer: 1, mfi: 0 },
      msgs: [
        { id: 4, from: 'insurer', at: '11 Apr, 17:30', text: 'The photo GPS for CLM-B27-0092 is about 380 m outside the registered plot. Can your field team confirm the plot location with the farmer?' },
        { id: 5, from: 'mfi', at: '11 Apr, 18:05', text: "Our field officer is visiting tomorrow morning and will resend a corrected pin with a fresh photo." },
      ],
    },
    {
      id: 'flood-book', title: 'Boro 2027 · Flood exposure', sub: 'Sunamganj unions', typing: null, unread: { insurer: 0, mfi: 1 },
      msgs: [
        { id: 6, from: 'mfi', at: '10 Apr, 14:10', text: 'Which Sunamganj unions fall inside the 11–12 Apr flood footprint? We want to flag affected loans early.' },
        { id: 7, from: 'insurer', at: '10 Apr, 15:02', text: "61% of your Sunamganj book sits in the footprint. I'll send the union list with the next assessment batch." },
      ],
    },
  ];
}

/** Simulated replies, used in order per thread. Written so either side can send them. */
export const REPLIES: Record<string, string[]> = {
  'clm-0093': ["Noted. I'll check the claim file and come back to you shortly.", 'Thanks, that matches our records.'],
  'clm-0092': ["Understood. We'll update this thread once we have the corrected location.", 'Thanks. Please keep this thread for the audit trail.'],
  'flood-book': ['Got it. Sharing the list in the next batch.', 'Thanks, that helps us prioritise follow-ups.'],
};
export const FALLBACK_REPLY = 'Thanks, noted.';
