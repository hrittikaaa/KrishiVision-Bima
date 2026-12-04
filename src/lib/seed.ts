import type { IconName } from '@/components/ui/Icon';
import { REG_DEFAULT, type CaptureStage, type RegForm } from '@/data/farmers';
import { STAGES, WORKSPACES, type Lang, type LangScope, type Stage, type Workspace } from './types';

/** Each workspace starts in the language its users read: farmers in Bangla, everyone else in English. */
export const DEFAULT_LANGS: Record<LangScope, Lang> = { farmer: 'bn', officer: 'en', insurer: 'en', mfi: 'en', site: 'en' };

export interface QueueItem { icon: IconName; t: string; sub: string; size: string }
export type ToastKind = 'ok' | 'warn' | 'ai';
/** `m` is an English message that doubles as its translation key; `p` fills its `{placeholders}`. */
export interface ToastData { m: string; k: ToastKind; id: number; p?: Record<string, string | number> }
export type CaptureState = 'live' | 'analyzing' | 'fail' | 'pass';
export type Decision = 'approve' | 'human' | 'reject';

export interface DemoData {
  stage: Stage;
  /** Verification progress 0..5; 5 once verification is complete. */
  vstep: number;
  online: boolean;
  /** Farmer workspace language (bn by default). */
  lang: Lang;
  /** Language of the other scopes; the farmer's own lives in `lang`. */
  langs: Record<LangScope, Lang>;
  toast: ToastData | null;
  reg: RegForm;
  plot: { pts: number; stick: boolean; saved: boolean; mode: 'sat' | 'map'; walking: boolean };
  cap: { stage: CaptureStage; st: CaptureState; blur: boolean; ghost: boolean; from: string };
  cf: { type: string; date: string; photos: number; desc: string };
  queue: QueueItem[];
  lastSync: string;
  syncing: boolean;
  paying: boolean;
  dlg: Decision | null;
  reason: string;
  note: string;
  decided: string;
}

export interface SeedParams {
  stage: Stage;
  vstep: number;
  offline: boolean;
  lang: Lang;
  regStep: number;
  regDone: boolean;
  pts: number;
  stick: boolean;
  photos: number;
  shot: CaptureState;
  from: string;
}

export function seed(p: Partial<SeedParams> = {}): DemoData {
  const stage = p.stage ?? 'none';
  const offline = p.offline === true;
  const queue: QueueItem[] = [];
  if (stage === 'queued') {
    queue.push(
      { icon: 'file-plus', t: 'Damage claim (draft)', sub: 'Rahim Uddin · flash flood · 09:48', size: '6 KB' },
      { icon: 'image', t: 'Damage photo 1 of 2', sub: 'PLT-SUN-JML-0417-A · 09:42', size: '2.4 MB' },
      { icon: 'image', t: 'Damage photo 2 of 2', sub: 'PLT-SUN-JML-0417-A · 09:44', size: '2.3 MB' },
    );
  }
  if (offline) {
    queue.push(
      { icon: 'map', t: 'Plot boundary', sub: 'Shafiq Mia · 4 corners + marker stick', size: '14 KB' },
      { icon: 'image', t: 'Flowering photo', sub: 'Rokeya Begum · PLT-SUN-JML-0398-A', size: '2.1 MB' },
    );
  }
  return {
    stage,
    vstep: stage === 'none' || stage === 'queued' || stage === 'verifying' ? Number(p.vstep) || 0 : 5,
    online: !offline,
    lang: p.lang ?? 'bn',
    langs: p.lang ? { farmer: p.lang, officer: p.lang, insurer: p.lang, mfi: p.lang, site: p.lang } : { ...DEFAULT_LANGS },
    toast: null,
    reg: { ...REG_DEFAULT, step: Number(p.regStep) || 1, done: p.regDone === true },
    plot: { pts: Number(p.pts) || 0, stick: p.stick === true, saved: false, mode: 'sat', walking: false },
    cap: { stage: 'damage', st: p.shot ?? 'live', blur: !p.shot, ghost: true, from: p.from ?? 'home' },
    cf: {
      type: 'Flash flood',
      date: '2027-04-11',
      photos: stage === 'none' ? Number(p.photos) || 0 : 2,
      desc: 'Flash flood on 11 Apr submerged the field about two weeks before harvest. Most plants are lodged under muddy water.',
    },
    queue,
    lastSync: offline ? '07:58' : '09:12',
    syncing: false,
    paying: false,
    dlg: null,
    reason: '',
    note: '',
    decided: '',
  };
}

// ---------- deep links: ?ws=insurer&page=detail&stage=review ----------
const PAGE_ROUTES: Record<Workspace, Record<string, string>> = {
  officer: { home: '/officer/', farmers: '/officer/farmers/', register: '/officer/register/', plot: '/officer/plot/', capture: '/officer/capture/', timeline: '/officer/timeline/', claim: '/officer/claim/', sync: '/officer/sync/' },
  farmer: { home: '/farmer/', policy: '/farmer/policy/', claim: '/farmer/claim/', messages: '/farmer/messages/' },
  insurer: { overview: '/insurer/', queue: '/insurer/queue/', detail: '/insurer/claims/CLM-B27-0093/' },
  mfi: { overview: '/mfi/', map: '/mfi/map/', loans: '/mfi/loans/', payouts: '/mfi/payouts/', risk: '/mfi/risk/' },
};
const WS_HOME: Record<Workspace, string> = { officer: '/officer/', farmer: '/farmer/', insurer: '/insurer/', mfi: '/mfi/' };
const KNOWN_KEYS = ['ws', 'page', 'stage', 'lang', 'offline', 'vstep', 'regStep', 'regDone', 'pts', 'stick', 'photos', 'shot', 'from'];

export interface DeepLink { route: string; params: Partial<SeedParams>; hasParams: boolean }

export function parseDeepLink(search: string): DeepLink {
  const q = new URLSearchParams(search);
  const hasParams = KNOWN_KEYS.some((k) => q.has(k));
  const wsRaw = q.get('ws');
  const ws: Workspace = (WORKSPACES as string[]).includes(wsRaw ?? '') ? (wsRaw as Workspace) : 'officer';
  const route = PAGE_ROUTES[ws][q.get('page') ?? ''] ?? WS_HOME[ws];

  const params: Partial<SeedParams> = {};
  const stage = q.get('stage');
  if ((STAGES as string[]).includes(stage ?? '')) params.stage = stage as Stage;
  const lang = q.get('lang');
  if (lang === 'bn' || lang === 'en') params.lang = lang;
  if (q.get('offline') === 'true') params.offline = true;
  for (const k of ['vstep', 'regStep', 'pts', 'photos'] as const) {
    const v = q.get(k);
    if (v !== null && v !== '' && !Number.isNaN(Number(v))) params[k] = Number(v);
  }
  if (q.get('regDone') === 'true') params.regDone = true;
  if (q.get('stick') === 'true') params.stick = true;
  const shot = q.get('shot');
  if (shot === 'live' || shot === 'fail' || shot === 'pass' || shot === 'analyzing') params.shot = shot;
  const from = q.get('from');
  if (from) params.from = from;
  return { route, params, hasParams };
}
