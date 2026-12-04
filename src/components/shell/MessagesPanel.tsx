'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { PEOPLE } from '@/data/chat';
import { CLAIM_IDS, claimInfo, claimRank, timeline } from '@/lib/claimEvents';
import { useI18n } from '@/i18n';
import { useChat, type Party } from '@/store/chat';
import { useDemo } from '@/store/demo';

const THEM: Record<Party, Party> = { insurer: 'mfi', mfi: 'insurer' };

/** Slide-over for the Insurer and MFI workspaces: one thread per claim, with the claim's events and comments in a single timeline. */
export function MessagesPanel({ ws }: { ws: Party }) {
  const threads = useChat((s) => s.threads);
  const open = useChat((s) => s.panelOpen);
  const activeId = useChat((s) => s.activeId);
  const stage = useDemo((s) => s.stage);
  const i18n = useI18n();
  const { t, tp, f } = i18n;
  const { closePanel, openThread, openClaim, back, send, raiseDispute, resolveDispute, markRead } = useChat.getState();
  const active = threads.find((th) => th.id === activeId) ?? null;
  const them = PEOPLE[THEM[ws]];
  const [draft, setDraft] = useState('');
  const [raising, setRaising] = useState(false);
  const [reason, setReason] = useState('');
  const scroller = useRef<HTMLDivElement>(null);
  const items = active ? timeline(active.id, stage, active.msgs, i18n) : [];
  const rank = active ? claimRank(active.id, stage) : 0;
  const name = (p: Party) => (p === ws ? t('You') : t(PEOPLE[p].name));
  const themName = t(them.name);

  // Keep the newest entry in view, and mark anything that lands while the thread is open as read.
  const count = items.length;
  const typing = active?.typing ?? null;
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
    if (active && active.unread[ws]) markRead(ws, active.id);
  }, [count, typing, activeId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setRaising(false); setReason(''); setDraft(''); }, [activeId]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !draft.trim()) return;
    send(ws, active.id, draft, rank);
    setDraft('');
  };
  const submitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!active || !reason.trim()) return;
    raiseDispute(ws, active.id, reason, rank);
    setRaising(false);
    setReason('');
  };
  const unthreaded = CLAIM_IDS.filter((id) => !threads.some((th) => th.id === id));

  return (
    <Sheet open={open} onClose={closePanel} title={active ? t('Claim thread') : t('Messages')} side="right">
      {!active ? (
        <div className="col g12">
          <p className="t-sm muted">{t('One thread per claim, shared by {a} and {b}. Claim events appear in the thread; use it for questions and disputes.', { a: t(PEOPLE.insurer.org), b: t(PEOPLE.mfi.org) })}</p>
          <div className="card ovh">
            <ul className="tlist">
              {threads.map((th) => {
                const last = th.msgs[th.msgs.length - 1];
                const n = th.unread[ws];
                return (
                  <li key={th.id}>
                    <button type="button" className="row g12 w100" style={{ padding: '14px 14px', textAlign: 'left', minHeight: 64 }} onClick={() => openThread(th.id, ws)}>
                      <span className={`icbox icbox-s ${them.tint}`} style={{ fontWeight: 800 }}>{them.ini}</span>
                      <span className="col grow g2" style={{ minWidth: 0 }}>
                        <span className="row between g8"><span className={`t-sm truncate ${n ? 'w8' : 'w7'}`}>{tp(th.title)}</span><span className="t-xs faint none">{last ? t(last.at) : ''}</span></span>
                        <span className="t-xs muted truncate">{last ? `${last.from === ws ? `${t('You')}: ` : ''}${last.kind === 'dispute' ? `${t('Dispute')}: ` : ''}${t(last.text)}` : t('No comments yet')}</span>
                      </span>
                      {th.dispute && <span className="badge b-red none">{t('Disputed')}</span>}
                      {n > 0 && <span className="badge b-forest none" aria-label={t('{n} unread', { n: f.d(n) })}>{f.d(n)}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          {unthreaded.length > 0 && (
            <label className="col g4">
              <span className="t-xs w7 muted">{t('Discuss another claim')}</span>
              <select className="input" value="" onChange={(e) => e.target.value && openClaim(e.target.value, ws)} aria-label={t('Discuss another claim')}>
                <option value="">{t('Choose a claim…')}</option>
                {unthreaded.map((id) => <option key={id} value={id}>{id} · {t(claimInfo(id)?.farmer ?? '')}</option>)}
              </select>
            </label>
          )}
          <p className="t-xs faint">{t('Demo: threads live in this browser tab and replies are simulated. Nothing is sent anywhere.')}</p>
        </div>
      ) : (
        <div className="flex flex-col" style={{ height: 'calc(100dvh - 7.5rem)' }}>
          <div className="row g8 bb" style={{ paddingBottom: 10 }}>
            <button type="button" className="icon-btn" aria-label={t('Back to all claim threads')} onClick={back}><Icon name="chev-l" /></button>
            <span className="col grow" style={{ minWidth: 0 }}>
              <span className="t-md w7 truncate">{tp(active.title)}</span>
              <span className="t-xs muted truncate">{tp(active.sub)}</span>
            </span>
            {!active.dispute && !raising && <button type="button" className="btn btn-outline btn-sm none" onClick={() => setRaising(true)}><Icon name="alert" size="s" />{t('Raise dispute')}</button>}
          </div>

          {active.dispute && (
            <div className="row start g10" style={{ marginTop: 10, padding: '10px 12px', borderRadius: 14, background: 'var(--coral-50)', border: '1px solid #F1C8C0' }} role="status">
              <Icon name="alert" className="c-coral" />
              <span className="col grow g2" style={{ minWidth: 0 }}>
                <span className="t-sm w7 c-coral">{t('Dispute open · raised by {name}', { name: name(active.dispute.by) })}</span>
                <span className="t-xs" style={{ overflowWrap: 'anywhere' }}>{t(active.dispute.reason)}</span>
              </span>
              <button type="button" className="btn btn-outline btn-sm none" onClick={() => resolveDispute(ws, active.id, rank)}><Icon name="check" size="s" />{t('Mark resolved')}</button>
            </div>
          )}
          {raising && (
            <form className="col g8" onSubmit={submitDispute} style={{ marginTop: 10, padding: 12, borderRadius: 14, background: 'var(--coral-50)', border: '1px solid #F1C8C0' }}>
              <label className="t-sm w7" htmlFor="dispute-reason">{t('What is the dispute about?')}</label>
              <input id="dispute-reason" className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('e.g. The approved amount does not match our record')} autoComplete="off" autoFocus />
              <span className="row g8"><button type="submit" className="btn btn-primary btn-sm" disabled={!reason.trim()}>{t('Raise dispute')}</button><button type="button" className="btn btn-ghost btn-sm" onClick={() => { setRaising(false); setReason(''); }}>{t('Cancel')}</button></span>
            </form>
          )}

          <div ref={scroller} className="col g10 grow" style={{ overflowY: 'auto', padding: '14px 2px' }} role="log" aria-live="polite" aria-label={t('Events and comments on this claim')}>
            {items.length === 0 && <p className="t-sm muted" style={{ margin: 'auto', textAlign: 'center' }}>{t('Nothing on this claim yet. Events appear here as it moves, and either side can comment.')}</p>}
            {items.map((it) => {
              if (it.kind === 'event') {
                const ev = it.ev;
                return (
                  <div key={`ev-${ev.key}`} className="row start g10">
                    <span className={`icbox icbox-s ${ev.tint}`} style={{ width: 28, height: 28 }}><Icon name={ev.icon} size="xs" /></span>
                    <span className="t-xs grow" style={{ paddingTop: 5 }}><b>{ev.who}</b> {ev.what}<span className="faint"> · {ev.time}</span></span>
                  </div>
                );
              }
              const m = it.msg;
              if (m.kind) {
                const dispute = m.kind === 'dispute';
                return (
                  <div key={m.id} className="row start g10">
                    <span className={`icbox icbox-s ${dispute ? 'tint-coral c-coral' : 'tint-leaf c-leaf'}`} style={{ width: 28, height: 28 }}><Icon name={dispute ? 'alert' : 'check'} size="xs" /></span>
                    <span className="t-xs grow" style={{ paddingTop: 5, overflowWrap: 'anywhere' }}><b>{name(m.from)}</b> {dispute ? t('raised a dispute: {text}', { text: t(m.text) }) : t(m.text)}<span className="faint"> · {t(m.at)}</span></span>
                  </div>
                );
              }
              const mine = m.from === ws;
              return (
                <div key={m.id} className="col g2" style={{ alignItems: mine ? 'flex-end' : 'flex-start' }}>
                  <div style={{ maxWidth: '86%', padding: '10px 14px', fontSize: 14, lineHeight: 1.5, borderRadius: mine ? '18px 18px 6px 18px' : '6px 18px 18px 18px', background: mine ? 'var(--forest)' : '#fff', color: mine ? '#fff' : 'var(--ink)', border: mine ? 0 : '1px solid var(--line)', boxShadow: 'var(--sh-1)' }}>{t(m.text)}</div>
                  <span className="t-xs faint">{name(m.from)} · {t(m.at)}</span>
                </div>
              );
            })}
            {typing && (
              <div className="row g4" style={{ alignSelf: 'flex-start', padding: '10px 14px', borderRadius: '6px 18px 18px 18px', background: '#fff', border: '1px solid var(--line)' }} role="status" aria-label={t('{name} is typing', { name: themName })}>
                {[0, 1, 2].map((k) => <span key={k} className="dot blink" style={{ background: 'var(--ink-3)', animationDelay: `${k * 150}ms` }} />)}
              </div>
            )}
          </div>
          <form className="row g8" onSubmit={submit} style={{ paddingTop: 10, borderTop: '1px solid var(--line)' }}>
            <input className="input grow" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t('Comment for {name}', { name: themName })} aria-label={t('Comment for {name}', { name: themName })} autoComplete="off" />
            <button type="submit" className="btn btn-primary" style={{ minHeight: 52 }} disabled={!draft.trim()} aria-label={t('Send comment')}><Icon name="send" /></button>
          </form>
        </div>
      )}
    </Sheet>
  );
}
