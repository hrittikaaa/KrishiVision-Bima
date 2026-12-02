import type { Metadata, Viewport } from 'next';
import { fontBn, fontMono, fontSans } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'KrishiVision Bima',
  description: 'Picture-based crop insurance bundled with MFI crop loans. Static Round 1 mockup with demo data.',
};

export const viewport: Viewport = { themeColor: '#1F4D3A', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fontSans.variable} ${fontBn.variable} ${fontMono.variable}`}>
      <body className="kv">{children}</body>
    </html>
  );
}
