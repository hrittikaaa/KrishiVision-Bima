'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { PEOPLE } from '@/data/chat';
import { useChat, type Party } from '@/store/chat';

const THEM: Record<Party, Party> = { insurer: 'mfi', mfi: 'insurer' };

/** Slide-over inbox for the Insurer and MFI workspaces. Both read and write the same threads. */
export function MessagesPanel({ ws }: { ws: Party }) {
  const threads = useChat((s) => s.threads);
  const open = useChat((s) => s.panelOpen);
  const activeId = useChat((s) => s.activeId);
  const { closePanel, openThread, back, send, markRead } = useChat.getState();
  const active = threads.find((t) => t.id === activeId) ?? null;
  const them = PEOPLE[THEM[ws]];
  const [draft, setDraft] = useState('');
  const scroller = useRef<HTMLDivElement>(null);

  // Keep the newest message in view, and mark anything that lands while the thread is open as read.
  const count = active?.msgs.length ?? 0;
  const typing = active?.typing ?? null;
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
    if (active && active.unread[ws]) markRead(ws, active.id);
  }, [count, typing, activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    send(ws, active.id, draft);
    setDraft('');
  };

  return (
    <Sheet open={open} onClose={closePanel} title={active ? 'Conversation' : 'Messages'} side="right">
      {!active ? (
        <div className="col g12">
          <p className="t-sm muted">Conversations between {PEOPLE.insurer.org} and {PEOPLE.mfi.org}, about shared claims and loans.</p>
          <div className="card ovh">
            <ul className="tlist">
              {threads.map((t) => {
                const last = t.msgs[t.msgs.length - 1];
                const n = t.unread[ws];
                return (
                  <li key={t.id}>
                    <button type="button" className="row g12 w100" style={{ padding: '14px 14px', textAlign: 'left', minHeight: 64 }} onClick={() => openThread(t.id, ws)}>
                      <span className={`icbox icbox-s ${them.tint}`} style={{ fontWeight: 800 }}>{them.ini}</span>
                      <span className="col grow g2" style={{ minWidth: 0 }}>
                        <span className="row between g8"><span className={`t-sm truncate ${n ? 'w8' : 'w7'}`}>{t.title}</span><span className="t-xs faint none">{last.at}</span></span>
                        <span className="t-xs muted truncate">{last.from === ws ? 'You: ' : ''}{last.text}</span>
                      </span>
                      {n > 0 && <span className="badge b-forest none" aria-label={`${n} unread`}>{n}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <p className="t-xs faint">Demo: threads live in this browser tab and replies are simulated. Nothing is sent anywhere.</p>
        </div>
      ) : (
        <div className="flex flex-col" style={{ height: 'calc(100dvh - 7.5rem)' }}>
          <div className="row g8 bb" style={{ paddingBottom: 10 }}>
            <button type="button" className="icon-btn" aria-label="Back to all conversations" onClick={back}><Icon name="chev-l" /></button>
            <span className="col grow" style={{ minWidth: 0 }}>
              <span className="t-md w7 truncate">{active.title}</span>
              <span className="t-xs muted truncate">{active.sub} · with {them.name}, {them.org}</span>
            </span>
          </div>
          <div ref={scroller} className="col g10 grow" style={{ overflowY: 'auto', padding: '14px 2px' }} role="log" aria-live="polite" aria-label="Messages in this conversation">
            {active.msgs.map((m) => {
              const mine = m.from === ws;
              return (
                <div key={m.id} className="col g2" style={{ alignItems: mine ? 'flex-end' : 'flex-start' }}>
                  <div style={{ maxWidth: '86%', padding: '10px 14px', fontSize: 14, lineHeight: 1.5, borderRadius: mine ? '18px 18px 6px 18px' : '6px 18px 18px 18px', background: mine ? 'var(--forest)' : '#fff', color: mine ? '#fff' : 'var(--ink)', border: mine ? 0 : '1px solid var(--line)', boxShadow: 'var(--sh-1)' }}>{m.text}</div>
                  <span className="t-xs faint">{mine ? 'You' : PEOPLE[m.from].name} · {m.at}</span>
                </div>
              );
            })}
            {typing && (
              <div className="row g4" style={{ alignSelf: 'flex-start', padding: '10px 14px', borderRadius: '6px 18px 18px 18px', background: '#fff', border: '1px solid var(--line)' }} role="status" aria-label={`${them.name} is typing`}>
                {[0, 1, 2].map((k) => <span key={k} className="dot blink" style={{ background: 'var(--ink-3)', animationDelay: `${k * 150}ms` }} />)}
              </div>
            )}
          </div>
          <form className="row g8" onSubmit={submit} style={{ paddingTop: 10, borderTop: '1px solid var(--line)' }}>
            <input className="input grow" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Message ${them.name}`} aria-label={`Message ${them.name}`} autoComplete="off" />
            <button type="submit" className="btn btn-primary" style={{ minHeight: 52 }} disabled={!draft.trim()} aria-label="Send message"><Icon name="send" /></button>
          </form>
        </div>
      )}
    </Sheet>
  );
}
