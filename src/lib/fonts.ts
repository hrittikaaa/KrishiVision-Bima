import localFont from 'next/font/local';

export const fontSans = localFont({
  src: [
    { path: '../fonts/plus-jakarta-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/plus-jakarta-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/plus-jakarta-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/plus-jakarta-sans-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: '../fonts/plus-jakarta-sans-latin-800-normal.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-sans',
  display: 'swap',
});

// Bengali-script subset only; Latin glyphs fall back to Plus Jakarta Sans in the font stack.
export const fontBn = localFont({
  src: [
    { path: '../fonts/noto-sans-bengali-bengali-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/noto-sans-bengali-bengali-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/noto-sans-bengali-bengali-600-normal.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/noto-sans-bengali-bengali-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-bn',
  display: 'swap',
});

export const fontMono = localFont({
  src: [
    { path: '../fonts/jetbrains-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/jetbrains-mono-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-mono',
  display: 'swap',
});
