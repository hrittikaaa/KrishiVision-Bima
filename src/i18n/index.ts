'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import type { Lang } from '@/lib/types';
import { useDemo } from '@/store/demo';
import { makeI18n, scopeOf, type Fmt, type I18n, type TFn } from './core';

export * from './core';

/** Language of the workspace the current URL belongs to. */
export function useLang(): Lang {
  const scope = scopeOf(usePathname() ?? '');
  const farmer = useDemo((s) => s.lang);
  const other = useDemo((s) => s.langs[scope]);
  return scope === 'farmer' ? farmer : other;
}

/** Translator and number formatter for the current workspace language. Stable between renders until the language changes. */
export function useI18n(): I18n {
  const lang = useLang();
  return useMemo(() => makeI18n(lang), [lang]);
}
export const useT = (): TFn => useI18n().t;
export const useFmt = (): Fmt => useI18n().f;
