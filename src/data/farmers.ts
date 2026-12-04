import type { BadgeKind } from '@/lib/types';

export const TL_LABELS = ['Transplanting', 'Tillering', 'Flowering', 'Pre-harvest'] as const;
export const TL_DATES = ['18 Jan 2027', '16 Feb 2027', '22 Mar 2027', '8 Apr 2027'] as const;
export const TL_QUALITY = ['Quality 91', 'Quality 89', 'Quality 93', 'Quality 90'] as const;
export const TL_UPCOMING = ['', '~ mid Feb', '~ late Mar', '~ early Apr'] as const;

export interface RegForm {
  step: number;
  name: string; phone: string; village: string; union: string; upazila: string; district: string; mfi: string; loan: string;
  done: boolean;
}
export const REG_DEFAULT: RegForm = {
  step: 1, name: 'Jahanara Begum', phone: '01711-000431', village: 'Shibpur', union: 'Fenarbak', upazila: 'Jamalganj',
  district: 'Sunamganj', mfi: 'Haor Unnayan Sangstha · Jamalganj', loan: '20000', done: false,
};

export interface OfficerFarmer {
  id: string; ini: string; name: string; place: string; plot: string; status: string; badge: BadgeKind; photos: string;
  /** Only Rahim and new enrolments have a seeded record. */
  seeded: boolean;
  /** Enrolled, but the plot boundary has not been walked yet. */
  plotPending?: boolean;
}
export const OFFICER_FARMERS: OfficerFarmer[] = [
  { id: 'nurul', ini: 'NI', name: 'Nurul Islam', place: 'Shibpur, Fenarbak', plot: 'Plot not registered', status: 'Plot boundary needed', badge: 'b-amber', photos: '0 of 4 photos', seeded: false, plotPending: true },
  { id: 'salma', ini: 'SK', name: 'Salma Khatun', place: 'Balijuri, Tahirpur', plot: 'Plot not registered', status: 'Plot boundary needed', badge: 'b-amber', photos: '0 of 4 photos', seeded: false, plotPending: true },
  { id: 'babul', ini: 'BM', name: 'Babul Mia', place: 'Uttar Beheli, Beheli', plot: 'Plot not registered', status: 'Plot boundary needed', badge: 'b-amber', photos: '0 of 4 photos', seeded: false, plotPending: true },
  { id: 'shafiq', ini: 'SM', name: 'Shafiq Mia', place: 'Uttar Beheli, Beheli', plot: 'PLT-…0402-A', status: 'Flowering photo due', badge: 'b-amber', photos: '2 of 4 photos', seeded: false },
  { id: 'rokeya', ini: 'RB', name: 'Rokeya Begum', place: 'Shibpur, Fenarbak', plot: 'PLT-…0398-A', status: 'On track', badge: 'b-green', photos: '3 of 4 photos', seeded: false },
  { id: 'kamal', ini: 'KH', name: 'Kamal Hossain', place: 'Balijuri, Tahirpur', plot: 'PLT-…0317-B', status: 'On track', badge: 'b-green', photos: '4 of 4 photos', seeded: false },
];

export const OFFICER = { name: 'Nasrin Akter', phone: '01711-000209', device: 'Officer phone NA-07', area: 'Jamalganj · 42 farmers' };
export const PHOTO_META = { gps: 'Inside plot · ±2.8 m', marker: 'KVB 0417 · detected', device: 'Officer phone NA-07', damageCaptured: '12 Apr 2027 · 09:42', damageQuality: '88 / 100' };

export interface Reminder { when: string; cls: string; name: string; stage: string }
export const REMINDERS: Reminder[] = [
  { when: 'Today', cls: 'c-amber', name: 'Shafiq Mia', stage: 'Flowering photo' },
  { when: 'Tomorrow', cls: 'c-sky', name: 'Rokeya Begum', stage: 'Pre-harvest photo' },
];

export const CAMERA_STAGES = [
  { id: 'transplanting', label: 'Transplanting', icon: 'sprout' },
  { id: 'tillering', label: 'Tillering', icon: 'sprout' },
  { id: 'flowering', label: 'Flowering', icon: 'sprout' },
  { id: 'preharvest', label: 'Pre-harvest', icon: 'sprout' },
  { id: 'damage', label: 'Damage', icon: 'waves' },
] as const;
export type CaptureStage = (typeof CAMERA_STAGES)[number]['id'];

export const CLAIM_TYPES = [['Flood', 'waves'], ['Flash flood', 'waves'], ['Hail', 'hail'], ['Storm lodging', 'wind'], ['Visible pest damage', 'bug']] as const;
