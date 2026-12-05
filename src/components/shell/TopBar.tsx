'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { LOGO } from '@/data/images';
import { OFFICER_IMMERSIVE, officerBar } from '@/lib/nav';
import { useI18n, useLang } from '@/i18n';
import { useDemo } from '@/store/demo';
import { LangToggle } from './DemoControls';
import { HeaderMenu } from './HeaderMenu';

/** Mobile (below lg) top bar for the Officer and Farmer apps. */
export function TopBar({ ws }: { ws: 'officer' | 'farmer' }) {
  const pathname = usePathname();
  const router = useRouter();
  const stage = useDemo((s) => s.stage);
  const regStep = useDemo((s) => s.reg.step);
  const i18n = useI18n();
  const { t, lang } = i18n;

  if (ws === 'officer' && OFFICER_IMMERSIVE.includes(pathname.endsWith('/') ? pathname : `${pathname}/`)) return null;

  if (ws === 'farmer') {
    return (
      <Glass as="header" className="sticky top-0 z-30 mx-3 mt-2 lg:hidden" style={{ ['--lg-r' as string]: '18px' }}>
        <div className="flex items-center gap-1.5 px-2 py-2 sm:gap-2 sm:px-3">
          <img src={LOGO} alt="" width={32} height={32} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className={`text-[14px] font-extrabold leading-tight tracking-[-0.01em] ${lang === 'bn' ? 'bn' : ''}`} lang={lang === 'bn' ? 'bn' : undefined}>{t('KrishiVision Bima')}</p>
            <p className={`truncate text-[12px] font-semibold text-[var(--ink-2)] ${lang === 'bn' ? 'bn' : ''}`} lang={lang === 'bn' ? 'bn' : undefined}>{t('Farmer')}</p>
          </div>
          <LangToggle short />
          <HeaderMenu ws="farmer" />
        </div>
      </Glass>
    );
  }

  const [sub, title] = officerBar(pathname, stage, regStep, i18n);
  const home = pathname === '/officer/' || pathname === '/officer';
  return (
    <Glass as="header" className="sticky top-0 z-30 mx-3 mt-2 lg:hidden" style={{ ['--lg-r' as string]: '18px' }}>
      <div className="flex items-center gap-1 px-1.5 py-1.5">
        {home ? (
          <img src={LOGO} alt="" width={36} height={36} className="mx-1" />
        ) : (
          <button type="button" className="icon-btn" aria-label={t('Go back')} onClick={() => router.back()}><Icon name="chev-l" /></button>
        )}
        <div className="min-w-0 flex-1 leading-tight">
          {sub === t('KrishiVision Bima') ? (
            <>
              <p className="text-[14px] font-extrabold leading-tight tracking-[-0.01em]">{sub}</p>
              <h1 className="truncate text-[12px] font-semibold text-[var(--ink-2)]">{title}</h1>
            </>
          ) : (
            <>
              <p className="truncate text-[12px] font-semibold text-[var(--ink-2)]">{sub}</p>
              <h1 className="h3 line-clamp-2 !leading-tight">{title}</h1>
            </>
          )}
        </div>
        <LangToggle short />
        <HeaderMenu ws="officer" />
        <Link href="/officer/sync/" className="sr-only">{t('Sync queue')}</Link>
      </div>
    </Glass>
  );
}
