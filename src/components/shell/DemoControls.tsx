'use client';

import { Icon } from '@/components/ui/Icon';
import { scopeOf, useLang, useT } from '@/i18n';
import { useDemo } from '@/store/demo';
import type { Lang } from '@/lib/types';
import { usePathname } from 'next/navigation';

/** Online/offline demo switch. Shows state as icon + text, never colour alone. */
export function OnlineToggle({ className = '' }: { className?: string }) {
  const t = useT();
  const online = useDemo((s) => s.online);
  const n = useDemo((s) => s.queue.length);
  const toggle = useDemo((s) => s.toggleOnline);
  return (
    <button
      type="button" role="switch" aria-checked={online} onClick={toggle}
      aria-label={online ? t('Online. Switch to simulated offline mode') : t('Offline with {n} items waiting. Switch back online', { n })}
      className={`dchip ${online ? '' : 'on'} ${className}`}
    >
      <Icon name={online ? 'wifi' : 'wifi-off'} size="s" />
      <span>{online ? t('Online') : `${t('Offline')}${n ? ` · ${n}` : ''}`}</span>
    </button>
  );
}

export function ResetButton({ className = '' }: { className?: string }) {
  const t = useT();
  const reset = useDemo((s) => s.reset);
  return (
    <button type="button" onClick={reset} className={`dchip ${className}`} aria-label={t('Reset demo')}>
      <Icon name="reset" size="s" />
      <span>{t('Reset demo')}</span>
    </button>
  );
}

/** `short` shows বা / EN on phones (below sm) so it fits beside other controls. */
export function LangToggle({ tone = 'light', short = false }: { tone?: 'light' | 'dark'; short?: boolean }) {
  const scope = scopeOf(usePathname() ?? '');
  const lang = useLang();
  const setLang = useDemo((s) => s.setLangFor);
  const opt = (l: Lang, label: string, abbr: string, bn?: boolean) => (
    <button type="button" key={l} className={`seg-i ${lang === l ? 'on' : ''} ${bn ? 'bn' : ''}`} aria-pressed={lang === l} onClick={() => setLang(scope, l)} lang={bn ? 'bn' : 'en'}>
      {short ? <><span className="hidden sm:inline">{label}</span><span className="sm:hidden">{abbr}</span></> : label}
    </button>
  );
  return (
    <div className={`seg ${tone === 'dark' ? 'seg-dark' : ''}`} role="group" aria-label="Language">
      {opt('bn', 'বাংলা', 'বা', true)}
      {opt('en', 'English', 'EN')}
    </div>
  );
}
