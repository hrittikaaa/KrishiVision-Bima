import type { IconName } from '@/components/ui/Icon';
import type { Stage, Workspace } from './types';

export interface NavItem {
  href: string;
  label: string;
  /** Bangla label (Farmer workspace). */
  labelBn?: string;
  icon: IconName;
  fab?: boolean;
  badge?: 'queue' | 'awaiting' | 'payouts';
  /** Disabled until the claim has reached the insurer. */
  needsSync?: boolean;
  /** Path prefix that marks this item active (defaults to href). */
  match?: string;
}

export const WS_META: Record<Workspace, { label: string; icon: IconName; device: 'Mobile' | 'Desktop'; home: string }> = {
  officer: { label: 'Field Officer', icon: 'camera', device: 'Mobile', home: '/officer/' },
  farmer: { label: 'Farmer', icon: 'user', device: 'Mobile', home: '/farmer/' },
  insurer: { label: 'Insurer', icon: 'shield', device: 'Desktop', home: '/insurer/' },
  mfi: { label: 'MFI', icon: 'bank', device: 'Desktop', home: '/mfi/' },
};

export const BOTTOM_NAV: Record<Workspace, NavItem[]> = {
  officer: [
    { href: '/officer/', label: 'Home', icon: 'home' },
    { href: '/officer/farmers/', label: 'Farmers', icon: 'users' },
    { href: '/officer/capture/', label: 'Capture', icon: 'camera', fab: true },
    { href: '/officer/claim/', label: 'Claims', icon: 'file-plus' },
    { href: '/officer/sync/', label: 'Sync', icon: 'cloud-up', badge: 'queue' },
  ],
  farmer: [
    { href: '/farmer/', label: 'Home', labelBn: 'হোম', icon: 'home' },
    { href: '/farmer/policy/', label: 'Policy', labelBn: 'বীমা', icon: 'shield' },
    { href: '/farmer/claim/', label: 'Claim', labelBn: 'দাবি', icon: 'wallet' },
    { href: '/farmer/messages/', label: 'Messages', labelBn: 'বার্তা', icon: 'msg' },
  ],
  insurer: [
    { href: '/insurer/', label: 'Overview', icon: 'grid' },
    { href: '/insurer/queue/', label: 'Queue', icon: 'list', badge: 'awaiting' },
    { href: '/insurer/claims/CLM-B27-0093/', label: 'Review', icon: 'file-text', needsSync: true, match: '/insurer/claims/' },
  ],
  mfi: [
    { href: '/mfi/', label: 'Overview', icon: 'grid' },
    { href: '/mfi/map/', label: 'Map', icon: 'map' },
    { href: '/mfi/loans/', label: 'Loans', icon: 'users' },
    { href: '/mfi/payouts/', label: 'Payouts', icon: 'repay', badge: 'payouts' },
    { href: '/mfi/risk/', label: 'Risk', icon: 'trend' },
  ],
};

export const RAIL_NAV: Record<Workspace, NavItem[]> = {
  officer: [
    { href: '/officer/', label: 'Home', icon: 'home' },
    { href: '/officer/farmers/', label: 'My farmers', icon: 'users' },
    { href: '/officer/register/', label: 'Register farmer', icon: 'user-plus' },
    { href: '/officer/plot/', label: 'Plot map', icon: 'map' },
    { href: '/officer/capture/', label: 'Camera', icon: 'camera' },
    { href: '/officer/timeline/', label: 'Timeline', icon: 'timeline' },
    { href: '/officer/claim/', label: 'Damage claim', icon: 'file-plus' },
    { href: '/officer/sync/', label: 'Sync', icon: 'cloud-up', badge: 'queue' },
    { href: '/officer/alerts/', label: 'Alerts', icon: 'bell' },
    { href: '/officer/profile/', label: 'Profile', icon: 'user' },
  ],
  farmer: [
    { href: '/farmer/', label: 'Home', labelBn: 'হোম', icon: 'home' },
    { href: '/farmer/policy/', label: 'Policy', labelBn: 'বীমা', icon: 'shield' },
    { href: '/farmer/claim/', label: 'Claim & payout', labelBn: 'দাবি ও টাকা', icon: 'wallet' },
    { href: '/farmer/messages/', label: 'Messages', labelBn: 'বার্তা', icon: 'msg' },
    { href: '/farmer/photos/', label: 'Crop photos', labelBn: 'ফসলের ছবি', icon: 'image' },
    { href: '/farmer/help/', label: 'Help', labelBn: 'সাহায্য', icon: 'info' },
  ],
  insurer: [
    { href: '/insurer/', label: 'Overview', icon: 'grid' },
    { href: '/insurer/queue/', label: 'Claims queue', icon: 'list', badge: 'awaiting' },
    { href: '/insurer/claims/CLM-B27-0093/', label: 'Claim review · 0093', icon: 'file-text', needsSync: true, match: '/insurer/claims/' },
    { href: '/insurer/policies/', label: 'Policies', icon: 'shield' },
    { href: '/insurer/assessments/', label: 'Assessments', icon: 'user' },
    { href: '/insurer/reports/', label: 'Reports', icon: 'bar' },
  ],
  mfi: [
    { href: '/mfi/', label: 'Overview', icon: 'grid' },
    { href: '/mfi/map/', label: 'Portfolio map', icon: 'map' },
    { href: '/mfi/loans/', label: 'Insured loans', icon: 'users' },
    { href: '/mfi/payouts/', label: 'Payouts & recovery', icon: 'repay', badge: 'payouts' },
    { href: '/mfi/risk/', label: 'Risk analytics', icon: 'trend' },
    { href: '/mfi/enrolments/', label: 'New enrolments', icon: 'user-plus' },
    { href: '/mfi/reports/', label: 'Reports', icon: 'bar' },
  ],
};

const norm = (p: string) => (p.endsWith('/') ? p : `${p}/`);

export function isActive(pathname: string, item: NavItem, ws: Workspace): boolean {
  const path = norm(pathname);
  if (item.href === WS_META[ws].home) return path === item.href;
  return path.startsWith(item.match ?? item.href);
}

export function workspaceOf(pathname: string): Workspace | null {
  const seg = pathname.split('/')[1];
  return seg === 'officer' || seg === 'farmer' || seg === 'insurer' || seg === 'mfi' ? seg : null;
}

/** Mobile top-bar [subtitle, title] for the officer app, by route (prototype `bar`). */
export function officerBar(pathname: string, stage: Stage, regStep: number): [string, string] {
  const p = norm(pathname);
  if (p === '/officer/farmers/') return ['Jamalganj · 42 farmers', 'My farmers'];
  if (p.startsWith('/officer/register/')) return [`Step ${Math.min(3, regStep)} of 3`, 'Register farmer'];
  if (p === '/officer/timeline/') return ['Crop photo record', 'Growth timeline'];
  if (p === '/officer/claim/') return ['Boro 2027', stage === 'none' ? 'File damage claim' : 'Claim status'];
  if (p === '/officer/sync/') return ['Offline support', 'Sync queue'];
  return ['KrishiVision Bima · Field', 'Field Officer'];
}

/** Routes where the officer app is full-bleed (no top bar / bottom nav on phones). */
export const OFFICER_IMMERSIVE = ['/officer/plot/', '/officer/capture/'];
