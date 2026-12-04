'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { LOGO } from '@/data/images';
import { OFFICER_IMMERSIVE, officerBar } from '@/lib/nav';
import { useI18n, useLang } from '@/i18n';
import { useDemo } from '@/store/demo';
import { FARMER_T } from '@/data/copy';
import { LangToggle } from './DemoControls';

/** Mobile (below lg) top bar for the Officer and Farmer apps. */
export function TopBar({ ws }: { ws: 'officer' | 'farmer' }) {
  const pathname = usePathname();
  const router = useRouter();
  const stage = useDemo((s) => s.stage);
  const regStep = useDemo((s) => s.reg.step);
  const online = useDemo((s) => s.online);
  const n = useDemo((s) => s.queue.length);
  const syncing = useDemo((s) => s.syncing);
  const toggle = useDemo((s) => s.toggleOnline);
  const i18n = useI18n();
  const { t, lang } = i18n;

  if (ws === 'officer' && OFFICER_IMMERSIVE.includes(pathname.endsWith('/') ? pathname : `${pathname}/`)) return null;

  if (ws === 'farmer') {
    const ft = FARMER_T[lang];
    return (
      <Glass as="header" className="sticky top-0 z-30 mx-3 mt-2 lg:hidden" style={{ ['--lg-r' as string]: '18px' }}>
        <div className="flex items-center gap-3 px-3 py-2">
          <img src={LOGO} alt="" width={32} height={32} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="h4">KrishiVision Bima</p>
            <p className={`text-[12px] text-[var(--ink-2)] ${lang === 'bn' ? 'bn' : ''}`} lang={lang === 'bn' ? 'bn' : undefined}>{ft.appSub}</p>
          </div>
          <LangToggle />
        </div>
      </Glass>
    );
  }

  const [sub, title] = officerBar(pathname, stage, regStep, i18n);
  const home = pathname === '/officer/' || pathname === '/officer';
  return (
    <Glass as="header" className="sticky top-0 z-30 mx-3 mt-2 lg:hidden" style={{ ['--lg-r' as string]: '18px' }}>
      <div className="flex items-center gap-2 px-2 py-1.5">
        {home ? (
          <img src={LOGO} alt="" width={36} height={36} className="mx-1" />
        ) : (
          <button type="button" className="icon-btn" aria-label={t('Go back')} onClick={() => router.back()}><Icon name="chev-l" /></button>
        )}
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[12px] font-semibold text-[var(--ink-2)]">{sub}</p>
          <h1 className="h3 truncate">{title}</h1>
        </div>
        <LangToggle short />
        <button
          type="button" role="switch" aria-checked={online} onClick={toggle}
          aria-label={online ? t('Online. Tap to simulate going offline') : t('Offline. Tap to reconnect')}
          className={`badge !h-11 !px-2.5 ${online ? 'b-green' : 'b-amber'}`}
        >
          <Icon name={online ? 'wifi' : 'wifi-off'} />
          <span>{!online ? `${t('Offline')} · ${i18n.f.d(n)}` : syncing ? t('Syncing…') : t('Online')}</span>
        </button>
        <Link href="/officer/sync/" className="sr-only">{t('Sync queue')}</Link>
      </div>
    </Glass>
  );
}
