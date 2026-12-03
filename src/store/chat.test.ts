import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unreadFor, useChat } from './chat';

const thread = (id: string) => useChat.getState().threads.find((t) => t.id === id)!;
const A = 'CLM-B27-0092';
const D = 'CLM-B27-0088';

describe('chat store', () => {
  beforeEach(() => { vi.useFakeTimers(); useChat.getState().reset(); });
  afterEach(() => { useChat.getState().reset(); vi.useRealTimers(); });

  it('starts with one thread per claim and unread messages on both sides', () => {
    const { threads } = useChat.getState();
    expect(threads.map((t) => t.id)).toEqual([A, D]);
    expect(unreadFor(threads, 'insurer')).toBe(1);
    expect(unreadFor(threads, 'mfi')).toBe(1);
  });

  it("opening a thread clears only that side's unread count", () => {
    useChat.getState().openThread(D, 'mfi');
    expect(thread(D).unread.mfi).toBe(0);
    expect(unreadFor(useChat.getState().threads, 'insurer')).toBe(1);
  });

  it('a sent message shows on both sides and is unread for the receiver', () => {
    useChat.getState().send('insurer', A, '  Please confirm  ', 0);
    const t = thread(A);
    expect(t.msgs.at(-1)).toMatchObject({ from: 'insurer', text: 'Please confirm', rank: 0 });
    expect(t.unread.mfi).toBe(1);
    expect(t.typing).toBe('mfi');
  });

  it('ignores empty messages', () => {
    const before = thread(A).msgs.length;
    useChat.getState().send('mfi', A, '   ', 0);
    expect(thread(A).msgs.length).toBe(before);
  });

  it('adds a simulated reply from the other side after a delay', () => {
    useChat.getState().send('mfi', A, 'Pin resent', 0);
    expect(thread(A).msgs.at(-1)?.from).toBe('mfi');
    vi.advanceTimersByTime(1700);
    const t = thread(A);
    expect(t.msgs.at(-1)).toMatchObject({ from: 'insurer', auto: true });
    expect(t.typing).toBeNull();
    expect(t.unread.mfi).toBe(1);
  });

  it('does not count the reply as unread when the sender has the thread open', () => {
    useChat.getState().openThread(A, 'mfi');
    useChat.getState().send('mfi', A, 'Pin resent', 0);
    vi.advanceTimersByTime(1700);
    expect(thread(A).unread.mfi).toBe(0);
  });

  it('reset restores the seed and cancels pending replies', () => {
    useChat.getState().send('mfi', A, 'Pin resent', 0);
    useChat.getState().reset();
    vi.advanceTimersByTime(5000);
    expect(thread(A).msgs.some((m) => m.auto)).toBe(false);
    expect(useChat.getState().panelOpen).toBe(false);
  });
});

describe('claim threads', () => {
  beforeEach(() => { vi.useFakeTimers(); useChat.getState().reset(); });
  afterEach(() => { useChat.getState().reset(); vi.useRealTimers(); });

  it('creates a thread on first open for any known claim and opens it', () => {
    useChat.getState().openClaim('CLM-B27-0093', 'mfi');
    const t = thread('CLM-B27-0093');
    expect(t.title).toBe('CLM-B27-0093 · Rahim Uddin');
    expect(t.msgs).toEqual([]);
    expect(useChat.getState()).toMatchObject({ panelOpen: true, activeId: 'CLM-B27-0093' });
  });

  it('reuses an existing thread instead of duplicating it', () => {
    useChat.getState().openClaim(A, 'insurer');
    expect(useChat.getState().threads.filter((t) => t.id === A)).toHaveLength(1);
    expect(thread(A).unread.insurer).toBe(0);
  });

  it('does not create a thread for an unknown claim', () => {
    useChat.getState().openClaim('CLM-X', 'mfi');
    expect(useChat.getState().threads.some((t) => t.id === 'CLM-X')).toBe(false);
    expect(useChat.getState().activeId).toBeNull();
  });
});

describe('disputes', () => {
  beforeEach(() => { vi.useFakeTimers(); useChat.getState().reset(); useChat.getState().openClaim('CLM-B27-0093', 'mfi'); });
  afterEach(() => { useChat.getState().reset(); vi.useRealTimers(); });
  const id = 'CLM-B27-0093';

  it('raising a dispute flags the thread, logs it and notifies the other side', () => {
    useChat.getState().raiseDispute('mfi', id, '  Amount is wrong ', 4);
    const t = thread(id);
    expect(t.dispute).toMatchObject({ by: 'mfi', reason: 'Amount is wrong' });
    expect(t.msgs.at(-1)).toMatchObject({ kind: 'dispute', from: 'mfi', rank: 4 });
    expect(t.unread.insurer).toBe(1);
  });

  it('the other side acknowledges after a delay', () => {
    useChat.getState().raiseDispute('mfi', id, 'Amount is wrong', 4);
    vi.advanceTimersByTime(1700);
    expect(thread(id).msgs.at(-1)).toMatchObject({ from: 'insurer', auto: true, text: expect.stringContaining('Acknowledged') });
  });

  it('needs a reason and allows only one open dispute at a time', () => {
    useChat.getState().raiseDispute('mfi', id, '   ', 4);
    expect(thread(id).dispute).toBeNull();
    useChat.getState().raiseDispute('mfi', id, 'First', 4);
    useChat.getState().raiseDispute('insurer', id, 'Second', 4);
    expect(thread(id).dispute?.reason).toBe('First');
    expect(thread(id).msgs.filter((m) => m.kind === 'dispute')).toHaveLength(1);
  });

  it('either side can resolve it, which is logged and clears the flag', () => {
    useChat.getState().raiseDispute('mfi', id, 'Amount is wrong', 4);
    useChat.getState().resolveDispute('insurer', id, 4);
    const t = thread(id);
    expect(t.dispute).toBeNull();
    expect(t.msgs.at(-1)).toMatchObject({ kind: 'resolved', from: 'insurer' });
  });

  it('resolving does nothing when no dispute is open', () => {
    const before = thread(id).msgs.length;
    useChat.getState().resolveDispute('insurer', id, 4);
    expect(thread(id).msgs.length).toBe(before);
  });

  it('seeds one open dispute raised by the MFI', () => {
    useChat.getState().reset();
    expect(thread('CLM-B27-0088').dispute?.by).toBe('mfi');
  });
});
