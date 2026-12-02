import type { ReactNode } from 'react';
import { WorkspaceShell } from '@/components/shell/WorkspaceShell';

export default function Layout({ children }: { children: ReactNode }) {
  return <WorkspaceShell ws="officer">{children}</WorkspaceShell>;
}
