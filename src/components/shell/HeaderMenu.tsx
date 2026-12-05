'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/components/ui/Icon';
import { useI18n } from '@/i18n';
import { PROFILE } from '@/lib/profile';
import type { Workspace } from '@/lib/types';
import { useChat } from '@/store/chat';
import { useDemo } from '@/store/demo';
import { useWsNotes } from './useWsNotes';

/**
 * One "more" button that holds the profile (avatar), messages, notifications (collapsed until asked for) and,
 * for the field officer, the online switch, so a phone header has room for its title. `dark` matches the forest workspace header.
 */
export function HeaderMenu({ ws, dark = false }: { ws: Workspace; dark?: boolean }) {
  const { t, f, lang } = useI18n();
  const { notes, chatWs, chatUnread } = useWsNotes(ws);
  const openChat = useChat((s) => s.openPanel);
  const toast = useDemo((s) => s.pushToast);
  const online = useDemo((s) => s.online);
  const queued = useDemo((s) => s.queue.length);
  const toggleOnline = useDemo((s) => s.toggleOnline);
  const [open, setOpen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const p = PROFILE[ws];
  const box = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  /** Where the popover hangs on phones: just under the bar, inside the screen, whatever the button's own x is. */
  const [top, setTop] = useState(72);
  const bn = ws === 'farmer' && lang === 'bn';
  const bnp = bn ? { lang: 'bn' } : {};
  const away = notes.length + chatUnread;
  const offline = ws === 'officer' && !online;

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => { const el = e.target as Node; if (!box.current?.contains(el) && !pop.current?.contains(el)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', outside); document.removeEventListener('keydown', esc); };
  }, [open]);

  const messages = () => {
    setOpen(false);
    if (chatWs) openChat();
    else toast(ws === 'farmer' ? (bn ? 'বার্তা দেখতে নিচের “বার্তা” ট্যাব ব্যবহার করুন' : 'Use the Messages tab below to read your messages') : 'Demo: in-app messaging is not connected', 'ok');
  };

  return (
    <div className="relative flex-none" ref={box}>
      <button
        type="button" aria-haspopup="menu" aria-expanded={open} onClick={(e) => { setTop(Math.round(e.currentTarget.getBoundingClientRect().bottom) + 8); setShowNotes(false); setOpen((o) => !o); }}
        aria-label={t('Notifications, {n} new', { n: f.d(away) })}
        className={dark ? 'wnav-ib' : 'icon-btn relative'}
      >
        <Icon name="more-v" size="l" />
        {away > 0
          ? <span className="wnav-dot" aria-hidden>{f.d(away)}</span>
          : offline && <span className="wnav-dot" style={{ background: 'var(--amber)', minWidth: 10, height: 10, padding: 0, top: 8, right: 8 }} aria-hidden />}
      </button>
      {/* Portalled: the glass header would otherwise become the containing block for position:fixed. */}
      {open && createPortal(
        <div ref={pop} role="menu" style={{ top }} className="fixed inset-x-3 z-50 rounded-[16px] sm:left-auto sm:w-[340px] border border-[var(--line)] bg-white p-2 text-[var(--ink)] shadow-[var(--sh-2)]">
          <Link href={`/${ws}/profile/`} role="menuitem" onClick={() => setOpen(false)} className="flex min-h-11 w-full items-center gap-3 rounded-[12px] p-2 text-left hover:bg-[var(--sage)]" aria-label={t('{user}, {role}. Open profile', { user: ws === 'farmer' ? p.user : t(p.user), role: ws === 'farmer' ? p.role : t(p.role) })}>
            <span className="wnav-av flex-none">{p.ini}</span>
            <span className="min-w-0 leading-tight"><span className="block truncate text-[14px] font-bold">{ws === 'farmer' ? p.user : t(p.user)}</span><span className="block truncate text-[12px] text-[var(--ink-3)]" {...bnp}>{bn ? 'আমার প্রোফাইল দেখুন' : ws === 'farmer' ? 'View my profile' : t(p.role)}</span></span>
            <Icon name="chev-r" size="s" className="ml-auto flex-none faint" />
          </Link>
          <div className="my-1 h-px bg-[var(--line)]" aria-hidden />
          {ws === 'officer' && (
            <button type="button" role="menuitemcheckbox" aria-checked={online} aria-label={online ? t('Online. Tap to simulate going offline') : t('Offline. Tap to reconnect')} onClick={toggleOnline} className="flex min-h-11 w-full items-center gap-3 rounded-[12px] p-2 text-left hover:bg-[var(--sage)]">
              <span className={`icbox icbox-s ${online ? 'tint-leaf c-leaf' : 'tint-amber c-amber'}`}><Icon name={online ? 'wifi' : 'wifi-off'} size="s" /></span>
              <span className="min-w-0 text-[13px] font-bold">{online ? t('Online') : `${t('Offline')} · ${f.d(queued)}`}</span>
            </button>
          )}
          <button type="button" role="menuitem" onClick={messages} className="flex min-h-11 w-full items-center gap-3 rounded-[12px] p-2 text-left hover:bg-[var(--sage)]">
            <span className="icbox icbox-s tint-sky c-sky"><Icon name="msg" size="s" /></span>
            <span className="min-w-0 text-[13px] font-bold" {...bnp}>{ws === 'farmer' && bn ? 'বার্তা' : t('Messages')}{chatUnread > 0 && <span className="ml-2 badge b-green">{f.d(chatUnread)}</span>}</span>
          </button>
          <button type="button" aria-expanded={showNotes} onClick={() => setShowNotes((v) => !v)} className="flex min-h-11 w-full items-center gap-3 rounded-[12px] p-2 text-left hover:bg-[var(--sage)]">
            <span className="icbox icbox-s tint-amber c-amber"><Icon name="bell" size="s" /></span>
            <span className="min-w-0 text-[13px] font-bold" {...bnp}>{ws === 'farmer' && bn ? 'নোটিফিকেশন' : t('Notifications')}<span className="ml-2 badge b-amber">{f.d(notes.length)}</span></span>
            <span className="ml-auto flex-none faint" style={{ display: 'inline-flex', transform: showNotes ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }} aria-hidden><Icon name="chev-d" size="s" /></span>
          </button>
          {showNotes && <ul>
            {notes.map((n, i) => (
              <li key={i}>
                <Link href={n.href} role="menuitem" onClick={() => setOpen(false)} className="flex items-start gap-3 rounded-[12px] p-2 hover:bg-[var(--sage)]">
                  <span className={`icbox icbox-s ${n.tint}`}><Icon name={n.icon} size="s" /></span>
                  <span className="min-w-0 text-[13px] leading-snug" {...bnp}><b>{n.who}</b> {n.what}<span className="block text-[12px] text-[var(--ink-3)]">{n.time}</span></span>
                </Link>
              </li>
            ))}
          </ul>}
        </div>,
        document.body,
      )}
    </div>
  );
}
