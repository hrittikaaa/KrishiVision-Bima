import { INSURER_NAME, MFI_NAME } from './loans';

export type Party = 'insurer' | 'mfi';

/** A comment, or a dispute line ('dispute' carries the reason, 'resolved' closes it). `rank` is how far the claim had got when it was written. */
export interface ChatMsg { id: number; from: Party; text: string; at: string; rank: number; auto?: boolean; kind?: 'dispute' | 'resolved' }
export interface Dispute { by: Party; reason: string; at: string }
/** One thread per claim; the thread id is the claim id. */
export interface Thread { id: string; title: string; sub: string; msgs: ChatMsg[]; unread: Record<Party, number>; typing: Party | null; dispute: Dispute | null }

/** The two people who talk in the demo: the same names the workspace headers show. */
export const PEOPLE: Record<Party, { name: string; role: string; org: string; ini: string; tint: string }> = {
  insurer: { name: 'Farhana Islam', role: 'Claims assessor', org: INSURER_NAME, ini: 'FI', tint: 'tint-sky c-sky' },
  mfi: { name: 'Mahmuda Khatun', role: 'Head of agri-finance', org: MFI_NAME, ini: 'MK', tint: 'tint c-forest' },
};

const DISPUTE_REASON = 'The approved amount does not match the sum insured on our loan record.';

/** Seed threads, oldest message first. Both belong to claims that already exist in the queue. */
export function seedThreads(): Thread[] {
  return [
    {
      id: 'CLM-B27-0092', title: 'CLM-B27-0092 · Jashim Uddin', sub: 'Pest damage · Dharmapasha, Sunamganj', typing: null, dispute: null, unread: { insurer: 1, mfi: 0 },
      msgs: [
        { id: 1, from: 'insurer', rank: 0, at: '11 Apr, 17:30', text: 'The photo GPS for CLM-B27-0092 is about 380 m outside the registered plot. Can your field team confirm the plot location with the farmer?' },
        { id: 2, from: 'mfi', rank: 0, at: '11 Apr, 18:05', text: 'Our field officer is visiting tomorrow morning and will resend a corrected pin with a fresh photo.' },
      ],
    },
    {
      id: 'CLM-B27-0088', title: 'CLM-B27-0088 · Abdul Kader', sub: 'Flash flood · Tahirpur, Sunamganj', typing: null, unread: { insurer: 0, mfi: 1 },
      dispute: { by: 'mfi', reason: DISPUTE_REASON, at: '11 Apr, 10:55' },
      msgs: [
        { id: 3, from: 'mfi', rank: 0, at: '11 Apr, 10:55', kind: 'dispute', text: DISPUTE_REASON },
        { id: 4, from: 'insurer', rank: 0, at: '11 Apr, 11:20', text: "Thanks. I'm checking the policy schedule against the approved amount and will confirm here." },
      ],
    },
  ];
}

/** Simulated replies, used in order per claim. Written so either side can send them. */
export const REPLIES: Record<string, string[]> = {
  'CLM-B27-0093': ["Noted. I'll check the claim file and come back to you shortly.", 'Thanks, that matches our records.'],
  'CLM-B27-0092': ["Understood. We'll update this thread once we have the corrected location.", 'Thanks. Please keep this thread for the audit trail.'],
};
export const FALLBACK_REPLIES = ["Noted. I'll check and come back to you shortly.", 'Thanks, that helps.'];
export const DISPUTE_ACK = 'Acknowledged. We are looking into this and will update the thread.';
