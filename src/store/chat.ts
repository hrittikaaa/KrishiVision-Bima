import { create } from 'zustand';
import { FALLBACK_REPLY, REPLIES, seedThreads, type Party, type Thread } from '@/data/chat';

export type { Party } from '@/data/chat';

const other = (p: Party): Party => (p === 'insurer' ? 'mfi' : 'insurer');
const REPLY_AFTER_MS = 1600;
let seq = 100;
let timers: ReturnType<typeof setTimeout>[] = [];

interface ChatState {
  threads: Thread[];
  panelOpen: boolean;
  activeId: string | null;
  openPanel: () => void;
  closePanel: () => void;
  openThread: (id: string, as: Party) => void;
  back: () => void;
  send: (as: Party, id: string, text: string) => void;
  markRead: (as: Party, id: string) => void;
  reset: () => void;
}

const patchThread = (threads: Thread[], id: string, fn: (t: Thread) => Thread) => threads.map((t) => (t.id === id ? fn(t) : t));

/** Messages shared by the Insurer and MFI workspaces. In memory only: no network, replies are simulated. */
export const useChat = create<ChatState>()((set, get) => ({
  threads: seedThreads(),
  panelOpen: false,
  activeId: null,
  openPanel: () => set({ panelOpen: true }),
  closePanel: () => set({ panelOpen: false, activeId: null }),
  openThread: (id, as) => { set({ panelOpen: true, activeId: id }); get().markRead(as, id); },
  back: () => set({ activeId: null }),
  markRead: (as, id) => set((s) => ({ threads: patchThread(s.threads, id, (t) => (t.unread[as] ? { ...t, unread: { ...t.unread, [as]: 0 } } : t)) })),
  send: (as, id, raw) => {
    const text = raw.trim();
    if (!text) return;
    const them = other(as);
    set((s) => ({
      threads: patchThread(s.threads, id, (t) => ({ ...t, typing: them, unread: { ...t.unread, [them]: t.unread[them] + 1 }, msgs: [...t.msgs, { id: ++seq, from: as, text, at: 'Just now' }] })),
    }));
    timers.push(setTimeout(() => {
      const t = get().threads.find((x) => x.id === id);
      if (!t) return;
      const bank = REPLIES[id] ?? [FALLBACK_REPLY];
      const reply = bank[t.msgs.filter((m) => m.auto).length % bank.length];
      // If the sender still has this thread open they read the reply as it lands.
      const reading = get().panelOpen && get().activeId === id;
      set((s) => ({
        threads: patchThread(s.threads, id, (x) => ({ ...x, typing: null, unread: { ...x.unread, [as]: reading ? 0 : x.unread[as] + 1 }, msgs: [...x.msgs, { id: ++seq, from: them, text: reply, at: 'Just now', auto: true }] })),
      }));
    }, REPLY_AFTER_MS));
  },
  reset: () => { timers.forEach(clearTimeout); timers = []; set({ threads: seedThreads(), panelOpen: false, activeId: null }); },
}));

/** Unread messages waiting for one side across all threads. */
export const unreadFor = (threads: Thread[], p: Party) => threads.reduce((n, t) => n + t.unread[p], 0);
