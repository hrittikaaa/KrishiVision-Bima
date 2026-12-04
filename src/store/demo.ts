import { create } from 'zustand';
import type { CaptureStage } from '@/data/farmers';
import { useChat } from './chat';
import { seed, type Decision, type DemoData, type SeedParams, type ToastKind } from '@/lib/seed';
import type { Lang, LangScope } from '@/lib/types';
import type { Params } from '@/i18n';

/** Single registry for every pending timer so reset/hydrate can cancel stale runs. */
let timers: ReturnType<typeof setTimeout>[] = [];
const later = (ms: number, fn: () => void) => {
  timers.push(setTimeout(fn, ms));
};
const clearTimers = () => {
  timers.forEach(clearTimeout);
  timers = [];
};
let toastSeq = 0;

export interface DemoActions {
  patch: (p: Partial<DemoData>) => void;
  hydrate: (p: Partial<SeedParams>) => void;
  setLang: (l: Lang) => void;
  /** Sets the language of one workspace (or the landing pages). */
  setLangFor: (scope: LangScope, l: Lang) => void;
  pushToast: (m: string, k?: ToastKind, p?: Params) => void;
  submitClaim: () => void;
  doSync: () => void;
  toggleOnline: () => void;
  /** Opens the camera live on `stage` (or the current one) and remembers the screen to return to. */
  openCapture: (stage: CaptureStage | null, from: string) => void;
  /** Final registration step: enrol the farmer (queued on the phone when offline). */
  enrol: () => void;
  shoot: () => void;
  usePhoto: (label: string) => void;
  walk: () => void;
  /** Advances the plot flow; returns 'capture' once the baseline photo should be taken. */
  plotAction: () => 'capture' | undefined;
  confirmDecision: () => void;
  settle: () => void;
  reset: () => void;
}

export const useDemo = create<DemoData & DemoActions>()((set, get) => {
  const toast = (m: string, k: ToastKind = 'ok', p?: Params) => {
    const id = ++toastSeq;
    set({ toast: { m, k, id, p } });
    later(3600, () => set((s) => (s.toast && s.toast.id === id ? { toast: null } : s)));
  };

  /** Runs the remaining verification steps from `from` (0..4) to completion on the 1300 ms cadence. */
  const scheduleVerify = (from: number) => {
    for (let i = from + 1; i <= 4; i++) {
      later(1300 * (i - from), () => set((s) => (s.stage === 'verifying' ? { vstep: i } : s)));
    }
    later(1300 * (5 - from), () => {
      if (get().stage !== 'verifying') return;
      set({ stage: 'review', vstep: 5 });
      toast('AI verification complete — CLM-B27-0093 is ready for insurer review', 'ai');
    });
  };
  const runVerify = () => {
    set({ stage: 'verifying', vstep: 0 });
    scheduleVerify(0);
  };

  return {
    ...seed({}),

    patch: (p) => set(p),

    hydrate: (p) => {
      clearTimers();
      const data = seed(p);
      set(data);
      if (data.stage === 'verifying') scheduleVerify(data.vstep);
    },

    setLang: (lang) => set({ lang }),
    setLangFor: (scope, l) => set((s) => (scope === 'farmer' ? { lang: l } : { langs: { ...s.langs, [scope]: l } })),
    pushToast: toast,

    submitClaim: () => {
      const s = get();
      if (s.cf.photos < 1) return toast('Add at least one damage photo first', 'warn');
      if (!s.online) {
        set({
          stage: 'queued',
          queue: [...s.queue, { icon: 'file-plus', t: 'Damage claim (draft)', sub: `Rahim Uddin · ${s.cf.type.toLowerCase()} · just now`, size: '6 KB' }],
        });
        return toast('Saved on this phone. It will be sent when you are connected.', 'warn');
      }
      runVerify();
      toast('Claim submitted — AI verification in progress', 'ok');
    },

    doSync: () => {
      const s = get();
      if (!s.online) return toast('Still offline — your work is safe on this phone', 'warn');
      if (s.syncing) return;
      set({ syncing: true });
      later(1600, () => {
        const wasQueued = get().stage === 'queued';
        const n = get().queue.length;
        set({ syncing: false, queue: [], lastSync: '09:51' });
        if (n) toast('{n} items synced to the server', 'ok', { n });
        else toast('Everything is already synced', 'ok');
        if (wasQueued) later(400, runVerify);
      });
    },

    toggleOnline: () => {
      const on = !get().online;
      set({ online: on });
      if (on) {
        toast('Back online — syncing automatically', 'ok');
        if (get().queue.length) later(600, () => get().doSync());
      } else {
        toast('Offline mode (simulated). Keep working — nothing is lost.', 'warn');
      }
    },

    openCapture: (stage, from) => set((s) => ({ cap: { ...s.cap, stage: stage ?? s.cap.stage, st: 'live', from } })),

    enrol: () => {
      const s = get();
      const patch: Partial<DemoData> = { reg: { ...s.reg, done: true }, plot: { pts: 0, stick: false, saved: false, mode: 'sat', walking: false } };
      if (!s.online) patch.queue = [...s.queue, { icon: 'user-plus', t: 'Farmer enrolment', sub: `${s.reg.name} · KVB-POL-B27-00431`, size: '3 KB' }];
      set(patch);
      toast('{name} enrolled · policy bundled with the crop loan', 'ok', { name: s.reg.name });
    },

    shoot: () => {
      if (get().cap.st !== 'live') return;
      set((s) => ({ cap: { ...s.cap, st: 'analyzing' } }));
      later(1400, () => {
        const c = get().cap;
        if (c.st !== 'analyzing') return;
        set({ cap: { ...c, st: c.blur ? 'fail' : 'pass' } });
      });
    },

    usePhoto: (label) => {
      const s = get();
      const patch: Partial<DemoData> = { cap: { ...s.cap, st: 'live' } };
      if (s.cap.stage === 'damage') patch.cf = { ...s.cf, photos: Math.min(2, s.cf.photos + 1) };
      if (!s.online) patch.queue = [...s.queue, { icon: 'image', t: `${label} photo`, sub: 'Rahim Uddin · PLT-SUN-JML-0417-A · just now', size: '2.4 MB' }];
      set(patch);
      if (s.online) toast('{label} photo saved and uploaded', 'ok', { label });
      else toast('Photo saved on phone — uploads when online', 'warn');
    },

    walk: () => {
      const s = get();
      if (s.plot.walking || s.plot.pts >= 4) return;
      set({ plot: { ...s.plot, walking: true } });
      const start = s.plot.pts;
      for (let i = start + 1; i <= 4; i++) later((i - start) * 800, () => set((x) => ({ plot: { ...x.plot, pts: i } })));
      later((4 - start) * 800 + 100, () => set((x) => ({ plot: { ...x.plot, walking: false } })));
      toast('Walking the bund — corners are recorded from GPS (simulated)', 'ok');
    },

    plotAction: () => {
      const s = get();
      if (s.plot.pts < 4) {
        set({ plot: { ...s.plot, pts: s.plot.pts + 1 } });
        return undefined;
      }
      if (!s.plot.stick) {
        set({ plot: { ...s.plot, stick: true } });
        toast('Marker stick fixed 3 m inside the south bund', 'ok');
        return undefined;
      }
      if (!s.plot.saved) {
        const patch: Partial<DemoData> = { plot: { ...s.plot, saved: true } };
        if (!s.online) patch.queue = [...s.queue, { icon: 'map', t: 'Plot boundary', sub: `${s.reg.name} · PLT-SUN-JML-0431-A`, size: '12 KB' }];
        set(patch);
        toast(s.online ? 'Plot PLT-SUN-JML-0431-A registered · 0.71 acre' : 'Plot saved offline — will sync later', s.online ? 'ok' : 'warn');
        return undefined;
      }
      return 'capture';
    },

    confirmDecision: () => {
      const s = get();
      const k = s.dlg as Decision | null;
      if (!k) return;
      if ((k === 'reject' || k === 'human') && !s.reason) return toast('Choose a reason first', 'warn');
      const next = { approve: 'approved', human: 'human', reject: 'rejected' } as const;
      set({ stage: next[k], dlg: null, decided: s.reason });
      const msgs = {
        approve: 'Claim approved — the MFI has been notified to settle the loan',
        human: 'Escalated to a human assessor — field re-visit requested',
        reject: 'Claim rejected — the farmer will be told why, in Bangla',
      };
      toast(msgs[k], k === 'approve' ? 'ok' : 'warn');
    },

    settle: () => {
      const s = get();
      if (s.stage !== 'approved' || s.paying) return;
      set({ paying: true });
      later(1800, () => {
        set({ paying: false, stage: 'paid' });
        toast('Tk 26,250 applied to the loan · Tk 3,750 sent to bKash · SMS sent to Rahim', 'ok');
      });
    },

    reset: () => {
      clearTimers();
      useChat.getState().reset();
      set({ ...seed({}), lang: get().lang, langs: get().langs });
      toast("Demo reset — Rahim's claim has not been filed yet", 'ok');
    },
  };
});
