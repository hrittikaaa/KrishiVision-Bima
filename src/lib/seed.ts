import type { IconName } from '@/components/ui/Icon';
import { REG_DEFAULT, type CaptureStage, type RegForm } from '@/data/farmers';
import type { Lang, Stage } from './types';

export interface QueueItem { icon: IconName; t: string; sub: string; size: string }
export type ToastKind = 'ok' | 'warn' | 'ai';
export interface ToastData { m: string; k: ToastKind; id: number }
export type CaptureState = 'live' | 'analyzing' | 'fail' | 'pass';
export type Decision = 'approve' | 'human' | 'reject';

export interface DemoData {
  stage: Stage;
  /** Verification progress 0..5; 5 once verification is complete. */
  vstep: number;
  online: boolean;
  lang: Lang;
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
