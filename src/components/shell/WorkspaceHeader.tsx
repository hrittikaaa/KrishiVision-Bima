'use client';

import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { LOGO } from '@/data/images';
import { FARMER_T } from '@/data/copy';
import { useI18n } from '@/i18n';
import { EASE_DRAWER, EASE_OUT } from '@/lib/motion';
import { WS_META } from '@/lib/nav';
import { PROFILE } from '@/lib/profile';
import { useMotionOK } from '@/lib/useMotionOK';
import type { Workspace } from '@/lib/types';
import { LangToggle } from './DemoControls';
import { HeaderMenu } from './HeaderMenu';
import { useWsNotes } from './useWsNotes';
import { useChat } from '@/store/chat';
import { useDemo } from '@/store/demo';
import { useUi } from '@/store/ui';

const BRAND = 'KrishiVision Bima';

/** Top bar shared by all four workspaces: org, search (or language), notifications, user. Opaque, so scrolled content never shows through. */
export function WorkspaceHeader({ ws, desktopOnly = false }: { ws: Workspace; desktopOnly?: boolean }) {
  const p = PROFILE[ws];
  const router = useRouter();
  const pathname = usePathname();
  const i18n = useI18n();
  const { t, lang } = i18n;
  const toast = useDemo((s) => s.pushToast);
  const q = useUi((s) => (ws === 'insurer' ? s.q : ws === 'mfi' ? s.loanQ : s.farmerQ));
  const setQ = useUi((s) => (ws === 'insurer' ? s.setQ : ws === 'mfi' ? s.setLoanQ : s.setFarmerQ));
  const { notes, chatWs, chatUnread } = useWsNotes(ws);
  const openChat = useChat((s) => s.openPanel);
  const ok = useMotionOK();
  const [bell, setBell] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const org = ws === 'farmer' ? FARMER_T[lang].appSub : t(p.org);
  const wsLabel = t(WS_META[ws].label);
  const who = (
    <>
      <span className="wnav-av">{p.ini}</span>
      <span className="hidden min-w-0 max-w-[10.5rem] text-left md:max-w-[8.5rem] lg:max-w-[10.5rem] leading-tight sm:block"><span className="block truncate text-[13px] font-bold">{ws === 'farmer' ? p.user : t(p.user)}</span><span className="block truncate text-[11.5px] text-[rgba(255,255,255,0.8)]">{ws === 'farmer' ? p.role : t(p.role)}</span></span>
    </>
  );

  useEffect(() => {
    if (!bell) return;
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setBell(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setBell(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [bell]);

  return (
    <motion.div
      className={`sticky top-0 z-30 px-3 py-2 ${desktopOnly ? 'hidden lg:block' : ''}`}
      style={{ background: 'linear-gradient(var(--bg) 70%, transparent)' }}
      initial={ok ? { opacity: 0, y: -16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE_DRAWER }}
    >
      <Glass variant="forest" as="header" className="lg-solid w-full" style={{ ['--lg-r' as string]: '18px' }}>
        <div className="flex h-[60px] items-center gap-2 px-2 sm:px-3 md:gap-3 md:px-5 lg:px-6">
          <Link href={p.home} className="flex min-h-11 min-w-0 items-center gap-2 sm:gap-2.5" aria-label={t('{title} home', { title: `${BRAND}, ${wsLabel}` })}>
            <img src={LOGO} alt="" width={34} height={34} className="flex-none rounded-[9px] bg-white/90 p-0.5" />
            {/* Phones: the same two lines as the field-officer bar (small brand line over the workspace name). */}
            <span className="min-w-0 leading-tight max-[340px]:hidden sm:hidden">
              <span className="block text-[14px] font-extrabold leading-tight tracking-[-0.01em] text-white">{t('KrishiVision Bima')}</span>
              <span className="block truncate text-[12px] font-semibold text-[rgba(255,255,255,0.72)]">{wsLabel}</span>
            </span>
            <span className="hidden min-w-0 leading-tight sm:block">
              <span className="block truncate text-[14px] font-extrabold">{BRAND}</span>
              <span className="flex min-w-0 items-center gap-1.5 text-[12px] text-[rgba(255,255,255,0.8)]">
                <span className={`min-w-0 flex-none font-bold text-white ${ws === 'farmer' && lang === 'bn' ? 'bn' : ''}`}>{wsLabel}</span>
                <span className={`hidden min-w-0 truncate sm:block md:hidden lg:block ${ws === 'farmer' && lang === 'bn' ? 'bn' : ''}`}><span aria-hidden>· </span>{org}</span>
              </span>
            </span>
          </Link>
          {p.ph && p.target ? (
            <label className="wnav-search ml-2 lg:ml-10 hidden max-w-[460px] flex-1 md:flex">
              <Icon name="search" size="s" />
              <span className="sr-only">{t(p.ph)}</span>
              <input
                type="search" value={q} placeholder={t(p.ph)}
                onChange={(e) => { setQ(e.target.value); if (!pathname.startsWith(p.target!)) router.push(p.target!); }}
              />
            </label>
          ) : null}
          <div className="ml-auto flex items-center gap-1" ref={wrap}>
            <LangToggle tone="dark" short />
            <div className="sm:hidden"><HeaderMenu ws={ws} dark /></div>
            <div className="flex items-center gap-1 max-sm:hidden">
            <div className="relative">
              <button type="button" className="wnav-ib" aria-label={t('Notifications, {n} new', { n: i18n.f.d(notes.length) })} aria-expanded={bell} onClick={() => setBell((b) => !b)}>
                <Icon name="bell" size="l" /><span className="wnav-dot" aria-hidden>{i18n.f.d(notes.length)}</span>
              </button>
              <AnimatePresence>
              {bell && (
                <motion.div
                  className="absolute right-0 top-12 z-50 w-[min(360px,86vw)] origin-top-right rounded-[16px] border border-[var(--line)] bg-white p-2 text-[var(--ink)] shadow-[var(--sh-2)]"
                  initial={ok ? { opacity: 0, y: -8, scale: 0.96 } : { opacity: 0 }}
                  animate={ok ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1 }}
                  exit={ok ? { opacity: 0, y: -4, scale: 0.97, transition: { duration: 0.12, ease: EASE_OUT } } : { opacity: 0 }}
                  transition={{ duration: ok ? 0.2 : 0, ease: EASE_OUT }}
                >
                  <p className="label px-2 pb-1 pt-1">{t('Notifications')}</p>
                  <ul>
                    {notes.map((n, i) => (
                      <li key={i}>
                        <Link href={n.href} onClick={() => setBell(false)} className="flex items-start gap-3 rounded-[12px] p-2 hover:bg-[var(--sage)]">
                          <span className={`icbox icbox-s ${n.tint}`}><Icon name={n.icon} size="s" /></span>
                          <span className="min-w-0 text-[13px] leading-snug"><b>{n.who}</b> {n.what}<span className="block text-[12px] text-[var(--ink-3)]">{n.time}</span></span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
              </AnimatePresence>
            </div>
            <button type="button" className="wnav-ib" aria-label={chatWs ? t('Messages, {n} unread', { n: i18n.f.d(chatUnread) }) : t('Messages')} onClick={() => (chatWs ? openChat() : toast('Demo: in-app messaging is not connected', 'ok'))}>
              <Icon name="msg" size="l" />{chatUnread > 0 && <span className="wnav-dot" aria-hidden>{i18n.f.d(chatUnread)}</span>}
            </button>
            </div>
            <Link href={`/${ws}/profile/`} className="flex items-center gap-2 rounded-[12px] p-1 pr-1 hover:bg-white/10 max-sm:hidden sm:pr-2" aria-label={t('{user}, {role}. Open profile', { user: ws === 'farmer' ? p.user : t(p.user), role: ws === 'farmer' ? p.role : t(p.role) })}>{who}</Link>
          </div>
        </div>
      </Glass>
    </motion.div>
  );
}
