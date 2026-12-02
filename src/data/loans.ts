import type { BadgeKind } from '@/lib/types';
import type { IconName } from '@/components/ui/Icon';

/** Loan-first waterfall for CLM-B27-0093 (illustrative demo figures). */
export const APPROVED = 30000;
export const LOAN = 26250;
export const BKASH = 3750;
export const LOAN_PRINCIPAL = 25000;
export const LOAN_SERVICE_CHARGE = 1250;
export const OUTSTANDING_NOTE = 'Outstanding balance incl. service charge (illustrative): Tk 25,000 principal + Tk 1,250';
export const SUM_INSURED = 40000;
export const PREMIUM = 800;

export interface LoanRow {
  id: string;
  name: string;
  place: string;
  policy: string;
  ref: string;
  loan: number;
  claim: [label: string, badge: BadgeKind];
  rep: [label: string, badge: BadgeKind, icon: IconName];
  /** Enrolled today through the field officer app. */
  fresh?: boolean;
}

const DUE: LoanRow['rep'] = ['Due 30 May 2027', 'b-gray', 'calendar'];
const NONE: LoanRow['claim'] = ['None', 'b-gray'];

/** Static seeded loans. Rahim's claim/repayment cells are derived from the stage; Jahanara is inserted after enrolment. */
export const LOANS: LoanRow[] = [
  { id: 'rahim', name: 'Rahim Uddin', place: 'Shibpur, Fenarbak, Jamalganj', policy: 'KVB-POL-B27-00417', ref: 'HU-JML-AG-25-1184', loan: 25000, claim: NONE, rep: DUE },
  { id: 'hab', name: 'Habibur Rahman', place: 'Beheli, Jamalganj', policy: 'KVB-POL-B27-00398', ref: 'HU-JML-AG-25-1131', loan: 30000, claim: ['Approved · paid', 'b-green'], rep: ['Settled via insurance', 'b-green', 'check'] },
  { id: 'kad', name: 'Abdul Kader', place: 'Tahirpur Sadar, Tahirpur', policy: 'KVB-POL-B27-00362', ref: 'HU-THR-AG-25-0877', loan: 22000, claim: ['Approved', 'b-green'], rep: ['Settlement pending', 'b-amber', 'hourglass'] },
  { id: 'jas', name: 'Jashim Uddin', place: 'Joysree, Dharmapasha', policy: 'KVB-POL-B27-00356', ref: 'HU-DMP-AG-25-0690', loan: 26000, claim: ['Human review', 'b-amber'], rep: DUE },
  { id: 'she', name: 'Shefali Rani Das', place: 'Derai Sadar, Derai', policy: 'KVB-POL-B27-00341', ref: 'HU-DRI-AG-25-0412', loan: 21000, claim: ['AI verified', 'b-sky'], rep: DUE },
  { id: 'sha', name: 'Shafiq Mia', place: 'Beheli, Jamalganj', policy: 'KVB-POL-B27-00402', ref: 'HU-JML-AG-25-1150', loan: 18000, claim: NONE, rep: DUE },
  { id: 'rok', name: 'Rokeya Begum', place: 'Shibpur, Fenarbak, Jamalganj', policy: 'KVB-POL-B27-00398B', ref: 'HU-JML-AG-25-1102', loan: 24000, claim: NONE, rep: DUE },
  { id: 'nur', name: 'Nurjahan Begum', place: 'Shalla Sadar, Shalla', policy: 'KVB-POL-B27-00329', ref: 'HU-SHL-AG-25-0388', loan: 15000, claim: ['Rejected', 'b-red'], rep: DUE },
  { id: 'kam', name: 'Kamal Hossain', place: 'Balijuri, Tahirpur', policy: 'KVB-POL-B27-00317', ref: 'HU-THR-AG-25-0815', loan: 28000, claim: NONE, rep: DUE },
];

export interface SettleRow { id: string; name: string; approved: number; loan: number; bkash: number; status: 'Completed' | 'Processing' | 'Ready to settle'; hl?: boolean }
export const SETTLE_ROWS: SettleRow[] = [
  { id: 'CLM-B27-0088', name: 'Abdul Kader', approved: 26400, loan: 23100, bkash: 3300, status: 'Processing' },
  { id: 'CLM-B27-0087', name: 'Fazlul Haque', approved: 33000, loan: 29700, bkash: 3300, status: 'Completed' },
  { id: 'CLM-B27-0085', name: 'Habibur Rahman', approved: 36000, loan: 32400, bkash: 3600, status: 'Completed' },
];

export const MFI_NAME = 'Haor Unnayan Sangstha';
export const INSURER_NAME = 'Sabuj General Insurance';
export const TRX_ID = 'DEMO-9KD4X2';
export const LOAN_REF = 'HU-JML-AG-25-1184';
