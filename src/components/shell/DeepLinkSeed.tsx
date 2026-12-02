'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { parseDeepLink } from '@/lib/seed';
import { useDemo } from '@/store/demo';

/** Applies ?ws=&page=&stage=&lang=&offline= once on load, then moves to the matching route. */
export function DeepLinkSeed() {
  const sp = useSearchParams();
  const router = useRouter();
  const hydrate = useDemo((s) => s.hydrate);
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    const link = parseDeepLink(sp.toString());
    if (!link.hasParams) return;
    done.current = true;
    hydrate(link.params);
    router.replace(link.route);
  }, [sp, router, hydrate]);
  return null;
}
