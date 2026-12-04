'use client';

import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import { useT } from '@/i18n';
import { useDemo } from '@/store/demo';

/** Solid dashboard card (charts, tables and figures stay on opaque surfaces for legibility). */
export function DCard({ title, sub, foot, children, className = '', menu = true, flush = false }: { title: string; sub?: string; foot?: string; children: ReactNode; className?: string; menu?: boolean; flush?: boolean }) {
  const toast = useDemo((s) => s.pushToast);
  const t = useT();
  return (
    <section className={`dcard ${flush ? 'dcard-flush' : ''} ${className}`} aria-label={title}>
      <div className="dcard-h">
        <div className="min-w-0">
          <h3 className="dcard-t">{title}</h3>
          {sub && <p className="dcard-s">{sub}</p>}
        </div>
        {menu && (
          <button type="button" className="kebab" aria-label={t('{title} options', { title })} onClick={() => toast('Demo: card menu (export, pin, full screen) is not connected in the prototype', 'ok')}>
            <Icon name="more-v" size="s" />
          </button>
        )}
      </div>
      {children}
      {foot && <p className="dcard-s">{foot}</p>}
    </section>
  );
}

export function Legend({ rows }: { rows: { label: string; sub?: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2">
      {rows.map((r) => (
        <li key={r.label} className="flex items-center gap-2 text-[12.5px]">
          <span className="legend-sw" style={{ background: r.color }} aria-hidden />
          <span className="font-semibold">{r.label}</span>
          {r.sub && <span className="text-[var(--ink-3)]">{r.sub}</span>}
        </li>
      ))}
    </ul>
  );
}
