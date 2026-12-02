'use client';

import { Icon } from '@/components/ui/Icon';
import { useDemo } from '@/store/demo';
import type { Lang } from '@/lib/types';

/** Online/offline demo switch. Shows state as icon + text, never colour alone. */
export function OnlineToggle({ className = '' }: { className?: string }) {
  const online = useDemo((s) => s.online);
  const n = useDemo((s) => s.queue.length);
  const toggle = useDemo((s) => s.toggleOnline);
  return (
    <button
      type="button" role="switch" aria-checked={online} onClick={toggle}
      aria-label={online ? 'Online. Switch to simulated offline mode' : `Offline with ${n} items waiting. Switch back online`}
      className={`dchip ${online ? '' : 'on'} ${className}`}
    >
      <Icon name={online ? 'wifi' : 'wifi-off'} size="s" />
      <span>{online ? 'Online' : `Offline${n ? ` · ${n}` : ''}`}</span>
    </button>
  );
}

export function ResetButton({ className = '' }: { className?: string }) {
  const reset = useDemo((s) => s.reset);
  return (
    <button type="button" onClick={reset} className={`dchip ${className}`} aria-label="Reset demo">
      <Icon name="reset" size="s" />
      <span>Reset demo</span>
    </button>
  );
}

export function LangToggle({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const lang = useDemo((s) => s.lang);
  const setLang = useDemo((s) => s.setLang);
  const opt = (l: Lang, label: string, bn?: boolean) => (
    <button type="button" key={l} className={`seg-i ${lang === l ? 'on' : ''} ${bn ? 'bn' : ''}`} aria-pressed={lang === l} onClick={() => setLang(l)} lang={bn ? 'bn' : 'en'}>
      {label}
    </button>
  );
  return (
    <div className={`seg ${tone === 'dark' ? 'seg-dark' : ''}`} role="group" aria-label="Language">
      {opt('bn', 'বাংলা', true)}
      {opt('en', 'English')}
    </div>
  );
}
