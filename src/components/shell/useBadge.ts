'use client';

import { awaitingCount } from '@/lib/activity';
import type { NavItem } from '@/lib/nav';
import { useDemo } from '@/store/demo';

/** Count shown on a nav item (sync queue length, claims awaiting decision, payouts ready). */
export function useBadge(kind: NavItem['badge']): number {
  const queue = useDemo((s) => s.queue.length);
  const stage = useDemo((s) => s.stage);
  if (kind === 'queue') return queue;
  if (kind === 'awaiting') return awaitingCount(stage);
  if (kind === 'payouts') return stage === 'approved' ? 1 : 0;
  return 0;
}

export function useNavDisabled(item: NavItem): boolean {
  const stage = useDemo((s) => s.stage);
  return !!item.needsSync && (stage === 'none' || stage === 'queued');
}
