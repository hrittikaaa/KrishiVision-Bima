'use client';

import { useEffect } from 'react';
import { useLang } from '@/i18n';

/** Mirrors the active workspace language onto <html> so the Bangla font and `lang` attribute follow the toggle. */
export function LangSync() {
  const lang = useLang();
  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dataset.lang = lang;
  }, [lang]);
  return null;
}
