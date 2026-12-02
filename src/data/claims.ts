import type { IconName } from '@/components/ui/Icon';
import type { BadgeKind, Stage } from '@/lib/types';

export type ClaimStatus = 'ai' | 'human' | 'pending' | 'approved' | 'rejected';
export type Severity = 'Severe' | 'Moderate' | 'Low' | '—';

export interface ClaimRow {
  id: string;
  farmer: string;
  upazila: string;
  district: string;
  type: string;
  /** Day of April 2027 the claim was filed. */
  day: number;
  conf: number | null;
  sev: Severity;
  st: ClaimStatus;
  rahim?: boolean;
}

export const STATUS_META: Record<ClaimStatus, { label: string; badge: BadgeKind; icon: IconName }> = {
  ai: { label: 'AI Verified', badge: 'b-sky', icon: 'cpu' },
  human: { label: 'Human Review Required', badge: 'b-amber', icon: 'user' },
  pending: { label: 'Pending', badge: 'b-gray', icon: 'hourglass' },
  approved: { label: 'Approved', badge: 'b-green', icon: 'check' },
  rejected: { label: 'Rejected', badge: 'b-red', icon: 'x-circle' },
};

export const TYPE_ICON: Record<string, IconName> = {
  'Flash flood': 'waves', Flood: 'waves', Hail: 'hail', 'Storm lodging': 'wind', 'Pest damage': 'bug',
};

export const CLAIM_ROWS: ClaimRow[] = [
  { id: 'CLM-B27-0092', farmer: 'Jashim Uddin', upazila: 'Dharmapasha', district: 'Sunamganj', type: 'Pest damage', day: 11, conf: 0.41, sev: 'Low', st: 'human' },
  { id: 'CLM-B27-0091', farmer: 'Rina Akter', upazila: 'Itna', district: 'Kishoreganj', type: 'Storm lodging', day: 11, conf: null, sev: 'Moderate', st: 'pending' },
  { id: 'CLM-B27-0090', farmer: 'Mokhles Mia', upazila: 'Khaliajuri', district: 'Netrokona', type: 'Flash flood', day: 11, conf: 0.62, sev: 'Severe', st: 'human' },
  { id: 'CLM-B27-0089', farmer: 'Shefali Rani Das', upazila: 'Derai', district: 'Sunamganj', type: 'Hail', day: 10, conf: 0.88, sev: 'Moderate', st: 'ai' },
  { id: 'CLM-B27-0088', farmer: 'Abdul Kader', upazila: 'Tahirpur', district: 'Sunamganj', type: 'Flash flood', day: 10, conf: 0.94, sev: 'Severe', st: 'approved' },
  { id: 'CLM-B27-0087', farmer: 'Fazlul Haque', upazila: 'Mohanganj', district: 'Netrokona', type: 'Flood', day: 9, conf: 0.97, sev: 'Severe', st: 'approved' },
  { id: 'CLM-B27-0086', farmer: 'Nurjahan Begum', upazila: 'Shalla', district: 'Sunamganj', type: 'Storm lodging', day: 9, conf: 0.33, sev: 'Low', st: 'rejected' },
  { id: 'CLM-B27-0085', farmer: 'Habibur Rahman', upazila: 'Jamalganj', district: 'Sunamganj', type: 'Flash flood', day: 8, conf: 0.92, sev: 'Severe', st: 'approved' },
  { id: 'CLM-B27-0084', farmer: 'Asma Khatun', upazila: 'Mithamoin', district: 'Kishoreganj', type: 'Hail', day: 8, conf: 0.85, sev: 'Moderate', st: 'ai' },
];

export const RAHIM_ID = 'CLM-B27-0093';

/** Rahim's claim row as the insurer sees it, or null while the claim has not reached the insurer (none / queued). */
export function rahimRow(stage: Stage): ClaimRow | null {
  if (stage === 'none' || stage === 'queued') return null;
  const st: ClaimStatus = ({ verifying: 'pending', review: 'ai', human: 'human', approved: 'approved', paid: 'approved', rejected: 'rejected' } as const)[stage];
  return {
    id: RAHIM_ID, farmer: 'Rahim Uddin', upazila: 'Jamalganj', district: 'Sunamganj', type: 'Flash flood', day: 12,
    conf: stage === 'verifying' ? null : 0.91, sev: stage === 'verifying' ? '—' : 'Severe', st, rahim: true,
  };
}

export const confMeta = (c: number): { label: 'High' | 'Medium' | 'Low'; cls: string; color: string } =>
  c >= 0.85 ? { label: 'High', cls: 'c-leaf', color: 'var(--leaf)' }
    : c >= 0.7 ? { label: 'Medium', cls: 'c-sky', color: 'var(--sky)' }
      : { label: 'Low', cls: 'c-amber', color: 'var(--amber)' };
