import { OFFICER } from '@/data/farmers';
import { INSURER_NAME, MFI_NAME } from '@/data/loans';
import type { Workspace } from './types';

export interface Profile { title: string; org: string; ph?: string; user: string; role: string; ini: string; home: string; target?: string }

/** Who is signed in to each workspace, shown in the header and on the profile pages. */
export const PROFILE: Record<Workspace, Profile> = {
  insurer: { title: 'Claims Management', org: `${INSURER_NAME} (demo)`, ph: 'Search claim ID, farmer or upazila', user: 'Farhana Islam', role: 'Claims assessor', ini: 'FI', home: '/insurer/', target: '/insurer/queue/' },
  mfi: { title: 'Portfolio Management', org: `${MFI_NAME} (demo)`, ph: 'Search farmer, policy or loan reference', user: 'Mahmuda Khatun', role: 'Head of agri-finance', ini: 'MK', home: '/mfi/', target: '/mfi/loans/' },
  officer: { title: 'Field Officer', org: OFFICER.area, ph: 'Search farmers, plots, villages', user: OFFICER.name, role: 'Field officer', ini: 'NA', home: '/officer/', target: '/officer/farmers/' },
  farmer: { title: 'KrishiVision Bima', org: 'Crop insurance', user: 'Rahim Uddin', role: 'Policy KVB-POL-B27-00417', ini: 'RU', home: '/farmer/' },
};

/** Extra details for the Insurer and MFI profile pages. All fictional. */
export const ACCOUNT: Record<'insurer' | 'mfi', { email: string; phone: string; office: string; since: string; access: string; alerts: { id: string; label: string; on: boolean }[] }> = {
  insurer: {
    email: 'farhana.islam@sabuj-insurance.example', phone: '01700-000001 (demo)', office: 'Dhaka head office', since: 'January 2025',
    access: 'Review, approve, reject and escalate claims',
    alerts: [{ id: 'queue', label: 'New claim reaches the review queue', on: true }, { id: 'esc', label: 'A claim is escalated by the decision engine', on: true }, { id: 'msg', label: 'The MFI replies in Messages', on: true }, { id: 'digest', label: 'Daily summary of decisions', on: false }],
  },
  mfi: {
    email: 'mahmuda.khatun@haor-unnayan.example', phone: '01700-000002 (demo)', office: 'Sylhet regional office', since: 'March 2024',
    access: 'View insured loans, settle loans from payouts, export reports',
    alerts: [{ id: 'enrol', label: 'A field officer enrols a new farmer', on: true }, { id: 'pay', label: 'A claim payout is ready to settle', on: true }, { id: 'msg', label: 'The insurer replies in Messages', on: true }, { id: 'digest', label: 'Weekly exposure summary', on: false }],
  },
};
