import { create } from 'zustand';
import { DISPUTE_ACK, FALLBACK_REPLIES, REPLIES, seedThreads, type ChatMsg, type Party, type Thread } from '@/data/chat';
import { claimInfo } from '@/lib/claimEvents';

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
  /** Opens the thread for a claim, creating it on first use. */
  openClaim: (claimId: string, as: Party) => void;
  back: () => void;
  /** `rank` is how far the claim has got (see stageRank), so the comment sorts after the events before it. */
  send: (as: Party, id: string, text: string, rank: number) => void;
  raiseDispute: (as: Party, id: string, reason: string, rank: number) => void;
  resolveDispute: (as: Party, id: string, rank: number) => void;
  markRead: (as: Party, id: string) => void;
  reset: () => void;
}

const patchThread = (threads: Thread[], id: string, fn: (t: Thread) => Thread) => threads.map((t) => (t.id === id ? fn(t) : t));

/** Per-claim comment threads shared by the Insurer and MFI workspaces. In memory only: no network, replies are simulated. */
export const useChat = create<ChatState>()((set, get) => {
  /** The other side answers once, after a short delay. */
  const simulateReply = (as: Party, id: string, rank: number, fixed?: string) => {
    timers.push(setTimeout(() => {
      const t = get().threads.find((x) => x.id === id);
      if (!t) return;
      const bank = REPLIES[id] ?? FALLBACK_REPLIES;
      const text = fixed ?? bank[t.msgs.filter((m) => m.auto && !m.kind).length % bank.length];
      // If the sender still has this thread open they read the reply as it lands.
      const reading = get().panelOpen && get().activeId === id;
      const msg: ChatMsg = { id: ++seq, from: other(as), text, at: 'Just now', rank, auto: true };
      set((s) => ({ threads: patchThread(s.threads, id, (x) => ({ ...x, typing: null, unread: { ...x.unread, [as]: reading ? 0 : x.unread[as] + 1 }, msgs: [...x.msgs, msg] })) }));
    }, REPLY_AFTER_MS));
  };
  /** Adds a message to a thread and marks it unread for the other side. */
  const push = (id: string, msg: Omit<ChatMsg, 'id' | 'at'>, patch: Partial<Thread> = {}) => {
    const them = other(msg.from);
    set((s) => ({
      threads: patchThread(s.threads, id, (t) => ({ ...t, ...patch, unread: { ...t.unread, [them]: t.unread[them] + 1 }, msgs: [...t.msgs, { ...msg, id: ++seq, at: 'Just now' }] })),
    }));
  };

  return {
    threads: seedThreads(),
    panelOpen: false,
    activeId: null,
    openPanel: () => set({ panelOpen: true }),
    closePanel: () => set({ panelOpen: false, activeId: null }),
    openThread: (id, as) => { set({ panelOpen: true, activeId: id }); get().markRead(as, id); },
    openClaim: (claimId, as) => {
      const info = claimInfo(claimId);
      if (!get().threads.some((t) => t.id === claimId)) {
        if (!info) return;
        const t: Thread = { id: claimId, title: `${claimId} · ${info.farmer}`, sub: info.sub, msgs: [], unread: { insurer: 0, mfi: 0 }, typing: null, dispute: null };
        set((s) => ({ threads: [t, ...s.threads] }));
      }
      get().openThread(claimId, as);
    },
    back: () => set({ activeId: null }),
    markRead: (as, id) => set((s) => ({ threads: patchThread(s.threads, id, (t) => (t.unread[as] ? { ...t, unread: { ...t.unread, [as]: 0 } } : t)) })),
    send: (as, id, raw, rank) => {
      const text = raw.trim();
      if (!text) return;
      push(id, { from: as, text, rank }, { typing: other(as) });
      simulateReply(as, id, rank);
    },
    raiseDispute: (as, id, raw, rank) => {
      const reason = raw.trim();
      const t = get().threads.find((x) => x.id === id);
      if (!reason || !t || t.dispute) return;
      push(id, { from: as, text: reason, rank, kind: 'dispute' }, { dispute: { by: as, reason, at: 'Just now' }, typing: other(as) });
      simulateReply(as, id, rank, DISPUTE_ACK);
    },
    resolveDispute: (as, id, rank) => {
      const t = get().threads.find((x) => x.id === id);
      if (!t?.dispute) return;
      push(id, { from: as, text: 'marked the dispute as resolved', rank, kind: 'resolved' }, { dispute: null });
    },
    reset: () => { timers.forEach(clearTimeout); timers = []; set({ threads: seedThreads(), panelOpen: false, activeId: null }); },
  };
});

/** Unread messages waiting for one side across all threads. */
export const unreadFor = (threads: Thread[], p: Party) => threads.reduce((n, t) => n + t.unread[p], 0);
