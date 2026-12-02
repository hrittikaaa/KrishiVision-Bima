'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { LOGO } from '@/data/images';
import { INSURER_NAME, MFI_NAME } from '@/data/loans';
import { insurerActivity, mfiNotes } from '@/lib/activity';
import { useDemo } from '@/store/demo';
import { useUi } from '@/store/ui';

const PROFILE = {
  insurer: { title: 'Claims Management', org: `${INSURER_NAME} (demo)`, ph: 'Search claim ID, farmer or upazila', user: 'Farhana Islam', role: 'Claims assessor', ini: 'FI', home: '/insurer/' },
  mfi: { title: 'Portfolio Management', org: `${MFI_NAME} (demo)`, ph: 'Search farmer, policy or loan reference', user: 'Mahmuda Khatun', role: 'Head of agri-finance', ini: 'MK', home: '/mfi/' },
} as const;

/** Top bar for the Insurer and MFI workspaces: org, search, notifications, user. */
export function WorkspaceHeader({ ws }: { ws: 'insurer' | 'mfi' }) {
  const p = PROFILE[ws];
  const router = useRouter();
  const pathname = usePathname();
  const stage = useDemo((s) => s.stage);
  const toast = useDemo((s) => s.pushToast);
  const q = useUi((s) => (ws === 'insurer' ? s.q : s.loanQ));
  const setQ = useUi((s) => (ws === 'insurer' ? s.setQ : s.setLoanQ));
  const [bell, setBell] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const notes = ws === 'insurer' ? insurerActivity(stage).slice(0, 4) : mfiNotes(stage);
  const target = ws === 'insurer' ? '/insurer/queue/' : '/mfi/loans/';

  useEffect(() => {
    if (!bell) return;
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setBell(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setBell(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [bell]);

  return (
    <Glass variant="forest" as="header" className="sticky top-14 z-30 mx-2 mt-2 md:mx-3" style={{ ['--lg-r' as string]: '18px' }}>
      <div className="flex min-h-[60px] items-center gap-2 px-3 py-2 md:gap-3 md:px-4">
        <Link href={p.home} className="flex min-h-11 min-w-0 items-center gap-2.5" aria-label={`${p.title} home`}>
          <img src={LOGO} alt="" width={34} height={34} className="flex-none rounded-[9px] bg-white/90 p-0.5" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[14px] font-extrabold">{p.title}</span>
            <span className="hidden truncate text-[12px] text-[rgba(255,255,255,0.8)] sm:block">{p.org}</span>
          </span>
        </Link>
        <label className="wnav-search ml-2 hidden max-w-[460px] flex-1 md:flex">
          <Icon name="search" size="s" />
          <span className="sr-only">{p.ph}</span>
          <input
            type="search" value={q} placeholder={p.ph}
            onChange={(e) => { setQ(e.target.value); if (!pathname.startsWith(target)) router.push(target); }}
          />
        </label>
        <div className="ml-auto flex items-center gap-1" ref={wrap}>
          <div className="relative">
            <button type="button" className="wnav-ib" aria-label={`Notifications, ${notes.length} new`} aria-expanded={bell} onClick={() => setBell((b) => !b)}>
              <Icon name="bell" size="l" /><span className="wnav-dot" aria-hidden>{notes.length}</span>
            </button>
            {bell && (
              <Glass className="absolute right-0 top-12 z-50 w-[min(360px,86vw)] p-2" style={{ ['--lg-r' as string]: '16px' }}>
                <p className="label px-2 pb-1 pt-1">Notifications</p>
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
              </Glass>
            )}
          </div>
          <button type="button" className="wnav-ib hidden sm:inline-flex" aria-label="Messages" onClick={() => toast('Demo: in-app messaging is not connected', 'ok')}><Icon name="msg" size="l" /></button>
          <button type="button" className="flex items-center gap-2 rounded-[12px] p-1 pr-2 hover:bg-white/10" onClick={() => toast('Demo: this prototype has a single organisation per workspace', 'ok')} aria-label={`${p.user}, ${p.role}`}>
            <span className="wnav-av">{p.ini}</span>
            <span className="hidden text-left leading-tight xl:block"><span className="block text-[13px] font-bold">{p.user}</span><span className="block text-[11.5px] text-[rgba(255,255,255,0.8)]">{p.role}</span></span>
          </button>
        </div>
      </div>
    </Glass>
  );
}
