import type { Lang } from './types';

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export const num = (n: number): string => Number(n).toLocaleString('en-IN');
export const tk = (n: number): string => `Tk ${num(n)}`;
export const bd = (s: string | number): string => String(s).replace(/[0-9]/g, (c) => BN_DIGITS[Number(c)]);
export const money = (n: number, lang: Lang): string => (lang === 'bn' ? `৳${bd(num(n))}` : tk(n));
