'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    // A deep link (?ws=...) is routed by DeepLinkSeed; otherwise start in the Field Officer app.
    if (!window.location.search) router.replace('/officer/');
  }, [router]);
  return <main id="main" className="p-6"><a href="/officer/">Open KrishiVision Bima</a></main>;
}
