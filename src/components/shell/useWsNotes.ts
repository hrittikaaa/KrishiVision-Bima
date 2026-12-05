'use client';

import { useI18n } from '@/i18n';
import { disputeNotes, farmerNotes, insurerActivity, mfiNotes, officerNotes } from '@/lib/activity';
import type { Workspace } from '@/lib/types';
import { unreadFor, useChat } from '@/store/chat';
import { useDemo } from '@/store/demo';

/** Notification list and chat unread count for a workspace, shared by the desktop header and the phone menu. */
export function useWsNotes(ws: Workspace) {
  const stage = useDemo((s) => s.stage);
  const online = useDemo((s) => s.online);
  const queued = useDemo((s) => s.queue.length);
  const i18n = useI18n();
  const { lang } = i18n;
  const threads = useChat((s) => s.threads);
  const chatWs = ws === 'insurer' || ws === 'mfi' ? ws : null;
  const chatUnread = useChat((s) => (chatWs ? unreadFor(s.threads, chatWs) : 0));
  const stageNotes = ws === 'insurer' ? insurerActivity(stage, i18n).slice(0, 4) : ws === 'mfi' ? mfiNotes(stage, i18n) : ws === 'officer' ? officerNotes(stage, online, queued, i18n) : farmerNotes(stage, lang);
  // Open disputes raised by the other side come first, until someone resolves them.
  const notes = chatWs ? [...disputeNotes(threads, chatWs, i18n), ...stageNotes].slice(0, 4) : stageNotes;
  return { notes, chatWs, chatUnread };
}
