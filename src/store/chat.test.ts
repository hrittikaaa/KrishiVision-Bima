import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unreadFor, useChat } from './chat';

const thread = (id: string) => useChat.getState().threads.find((t) => t.id === id)!;

describe('chat store', () => {
  beforeEach(() => { vi.useFakeTimers(); useChat.getState().reset(); });
  afterEach(() => { useChat.getState().reset(); vi.useRealTimers(); });

  it('starts with unread messages on both sides', () => {
    const { threads } = useChat.getState();
    expect(unreadFor(threads, 'insurer')).toBe(1);
    expect(unreadFor(threads, 'mfi')).toBe(2);
  });

  it('opening a thread clears only that side\'s unread count', () => {
    useChat.getState().openThread('clm-0093', 'mfi');
    expect(thread('clm-0093').unread.mfi).toBe(0);
    expect(unreadFor(useChat.getState().threads, 'mfi')).toBe(1);
    expect(unreadFor(useChat.getState().threads, 'insurer')).toBe(1);
  });

  it('a sent message shows on both sides and is unread for the receiver', () => {
    useChat.getState().send('insurer', 'clm-0093', '  Please confirm  ');
    const t = thread('clm-0093');
    expect(t.msgs.at(-1)).toMatchObject({ from: 'insurer', text: 'Please confirm' });
    expect(t.unread.mfi).toBe(2);
    expect(t.typing).toBe('mfi');
  });

  it('ignores empty messages', () => {
    const before = thread('clm-0093').msgs.length;
    useChat.getState().send('mfi', 'clm-0093', '   ');
    expect(thread('clm-0093').msgs.length).toBe(before);
  });

  it('adds a simulated reply from the other side after a delay', () => {
    useChat.getState().send('mfi', 'clm-0092', 'Pin resent');
    expect(thread('clm-0092').msgs.at(-1)?.from).toBe('mfi');
    vi.advanceTimersByTime(1700);
    const t = thread('clm-0092');
    expect(t.msgs.at(-1)).toMatchObject({ from: 'insurer', auto: true });
    expect(t.typing).toBeNull();
    expect(t.unread.mfi).toBe(1);
  });

  it('does not count the reply as unread when the sender has the thread open', () => {
    useChat.getState().openThread('clm-0092', 'mfi');
    useChat.getState().send('mfi', 'clm-0092', 'Pin resent');
    vi.advanceTimersByTime(1700);
    expect(thread('clm-0092').unread.mfi).toBe(0);
  });

  it('reset restores the seed and cancels pending replies', () => {
    useChat.getState().send('mfi', 'clm-0092', 'Pin resent');
    useChat.getState().reset();
    vi.advanceTimersByTime(5000);
    expect(thread('clm-0092').msgs.some((m) => m.auto)).toBe(false);
    expect(useChat.getState().panelOpen).toBe(false);
  });
});
