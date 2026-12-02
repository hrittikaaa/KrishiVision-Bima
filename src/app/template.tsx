'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';

/**
 * Route transition: fade + 12 px slide in, 300 ms, brand ease. Re-mounts on every navigation.
 * (Exit animation is not possible here: the App Router unmounts the old page synchronously.)
 */
export default function Template({ children }: { children: ReactNode }) {
  const ok = useMotionOK();
  if (!ok) return <>{children}</>;
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
      {children}
    </motion.div>
  );
}
