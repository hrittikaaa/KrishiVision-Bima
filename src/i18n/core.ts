import { bd, num } from '@/lib/format';
import { WORKSPACES, type Lang, type LangScope } from '@/lib/types';
import { bn as insurer } from './insurer';
import { bn as mfi } from './mfi';
import { bn as names } from './names';
import { bn as officer } from './officer';
import { bn as shared } from './shared';

/**
 * Bangla for the Officer, Insurer, MFI and shared screens. The English text is the key, so source stays readable and a
 * string with no entry simply shows in English. `i18n.test.ts` checks that every literal `t('…')` has an entry here.
 * (The Farmer workspace keeps its own tables in `data/copy.ts`.)
 */
export const BN: Record<string, string> = { ...names, ...shared, ...officer, ...insurer, ...mfi };

export const scopeOf = (path: string): LangScope => {
  const seg = path.split('/')[1] ?? '';
  return (WORKSPACES as string[]).includes(seg) ? (seg as LangScope) : 'site';
};

export type Params = Record<string, string | number>;

/** Translates `key` and fills `{name}` placeholders. Works outside React (store, lib code). */
export function tr(lang: Lang, key: string, params?: Params): string {
  let s = lang === 'bn' ? BN[key] ?? key : key;
  if (params) s = s.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m));
  return s;
}

export type TFn = (key: string, params?: Params) => string;

/** Numbers and money in a language: Bangla digits and ৳ in bn, Tk and Latin digits in en. */
export interface Fmt {
  lang: Lang;
  /** Any number or digit-bearing text (times, counts). */
  d: (x: string | number) => string;
  /** Grouped the Bangladeshi way (2,18,000). */
  n: (x: number) => string;
  money: (x: number) => string;
}
/** `tp` translates each part of a list joined by ", " or " · " ("Shibpur, Fenarbak, Jamalganj", "CLM-B27-0092 · Jashim Uddin"). */
export interface I18n { lang: Lang; t: TFn; tp: (s: string) => string; f: Fmt }

export function makeI18n(lang: Lang): I18n {
  const d = (x: string | number) => (lang === 'bn' ? bd(x) : String(x));
  return {
    lang,
    t: (key, params) => tr(lang, key, params),
    tp: (s) => s.split(/( · |, )/).map((p, i) => (i % 2 ? p : tr(lang, p))).join(''),
    f: { lang, d, n: (x) => d(num(x)), money: (x) => (lang === 'bn' ? `৳${bd(num(x))}` : `Tk ${num(x)}`) },
  };
}


/** English translator, for lib code and tests that run without a component. */
export const EN: I18n = makeI18n('en');
