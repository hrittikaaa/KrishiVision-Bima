'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { LOGO } from '@/data/images';
import { FARMER_T } from '@/data/copy';
import { OFFICER } from '@/data/farmers';
import { INSURER_NAME, MFI_NAME } from '@/data/loans';
import { farmerNotes, insurerActivity, mfiNotes, officerNotes } from '@/lib/activity';
import type { Workspace } from '@/lib/types';
import { LangToggle } from './DemoControls';
import { useDemo } from '@/store/demo';
import { useUi } from '@/store/ui';

interface Profile { title: string; org: string; ph?: string; user: string; role: string; ini: string; home: string; target?: string }
const PROFILE: Record<Workspace, Profile> = {
  insurer: { title: 'Claims Management', org: `${INSURER_NAME} (demo)`, ph: 'Search claim ID, farmer or upazila', user: 'Farhana Islam', role: 'Claims assessor', ini: 'FI', home: '/insurer/', target: '/insurer/queue/' },
  mfi: { title: 'Portfolio Management', org: `${MFI_NAME} (demo)`, ph: 'Search farmer, policy or loan reference', user: 'Mahmuda Khatun', role: 'Head of agri-finance', ini: 'MK', home: '/mfi/', target: '/mfi/loans/' },
  officer: { title: 'Field Officer', org: OFFICER.area, ph: 'Search farmers, plots, villages', user: OFFICER.name, role: 'Field officer', ini: 'NA', home: '/officer/', target: '/officer/farmers/' },
  farmer: { title: 'KrishiVision Bima', org: 'Crop insurance', user: 'Rahim Uddin', role: 'Policy KVB-POL-B27-00417', ini: 'RU', home: '/farmer/' },
};

/** Top bar shared by all four workspaces: org, search (or language), notifications, user. Opaque, so scrolled content never shows through. */
export function WorkspaceHeader({ ws, desktopOnly = false }: { ws: Workspace; desktopOnly?: boolean }) {
  const p = PROFILE[ws];
  const router = useRouter();
  const pathname = usePathname();
  const stage = useDemo((s) => s.stage);
  const online = useDemo((s) => s.online);
  const queued = useDemo((s) => s.queue.length);
  const lang = useDemo((s) => s.lang);
  const toast = useDemo((s) => s.pushToast);
  const q = useUi((s) => (ws === 'insurer' ? s.q : ws === 'mfi' ? s.loanQ : s.farmerQ));
  const setQ = useUi((s) => (ws === 'insurer' ? s.setQ : ws === 'mfi' ? s.setLoanQ : s.setFarmerQ));
  const [bell, setBell] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const notes = ws === 'insurer' ? insurerActivity(stage).slice(0, 4) : ws === 'mfi' ? mfiNotes(stage) : ws === 'officer' ? officerNotes(stage, online, queued) : farmerNotes(stage, lang);
  const org = ws === 'farmer' ? FARMER_T[lang].appSub : p.org;

  useEffect(() => {
    if (!bell) return;
    const away = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setBell(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setBell(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [bell]);

  return (
    <div
      className={`sticky top-14 z-30 px-3 pb-3 pt-3 md:px-5 lg:px-6 ${desktopOnly ? 'hidden lg:block' : ''}`}
      style={{ background: 'linear-gradient(var(--bg) 70%, transparent)' }}
    >
      <Glass variant="forest" as="header" className="lg-solid mx-auto max-w-[1600px]" style={{ ['--lg-r' as string]: '18px' }}>
        <div className="flex min-h-[60px] items-center gap-2 px-3 py-2 md:gap-3 md:px-4">
          <Link href={p.home} className="flex min-h-11 min-w-0 items-center gap-2.5" aria-label={`${p.title} home`}>
            <img src={LOGO} alt="" width={34} height={34} className="flex-none rounded-[9px] bg-white/90 p-0.5" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[14px] font-extrabold">{p.title}</span>
              <span className={`hidden truncate text-[12px] text-[rgba(255,255,255,0.8)] sm:block ${ws === 'farmer' && lang === 'bn' ? 'bn' : ''}`}>{org}</span>
            </span>
          </Link>
          {p.ph && p.target ? (
            <label className="wnav-search ml-2 hidden max-w-[460px] flex-1 md:flex">
              <Icon name="search" size="s" />
              <span className="sr-only">{p.ph}</span>
              <input
                type="search" value={q} placeholder={p.ph}
                onChange={(e) => { setQ(e.target.value); if (!pathname.startsWith(p.target!)) router.push(p.target!); }}
              />
            </label>
          ) : (
            <div className="ml-2 hidden md:block"><LangToggle tone="dark" /></div>
          )}
          <div className="ml-auto flex items-center gap-1" ref={wrap}>
            <div className="relative">
              <button type="button" className="wnav-ib" aria-label={`Notifications, ${notes.length} new`} aria-expanded={bell} onClick={() => setBell((b) => !b)}>
                <Icon name="bell" size="l" /><span className="wnav-dot" aria-hidden>{notes.length}</span>
              </button>
              {bell && (
                <div className="absolute right-0 top-12 z-50 w-[min(360px,86vw)] rounded-[16px] border border-[var(--line)] bg-white p-2 text-[var(--ink)] shadow-[var(--sh-2)]">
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
                </div>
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
    </div>
  );
}
