import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { DemoLauncher } from '@/components/shell/DemoLauncher';
import { AppLayoutGroup } from '@/components/shell/AppLayoutGroup';
import { DeepLinkSeed } from '@/components/shell/DeepLinkSeed';
import { LangSync } from '@/components/shell/LangSync';
import { Toast } from '@/components/ui/Toast';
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
      <body className="kv kv-bg min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">Skip to content</a>
        <Suspense fallback={null}><DeepLinkSeed /></Suspense>
        <LangSync />
        <AppLayoutGroup>{children}</AppLayoutGroup>
        <DemoLauncher />
        <Toast />
      </body>
    </html>
  );
}
