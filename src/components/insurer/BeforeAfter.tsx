'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';
import { Icon } from '@/components/ui/Icon';
import { AI_LABEL, IMG, type Img } from '@/data/images';
import { useI18n } from '@/i18n';
import { useMotionOK } from '@/lib/useMotionOK';

/**
 * Before/after comparison. Pointer-drag (touch: horizontal swipe, vertical scroll still works), arrow keys,
 * and a spring so the divider settles with physics. `value` is 0..100 = share of the image showing the baseline.
 */
export function BeforeAfter({ value, onChange, base, baseLabel }: { value: number; onChange: (v: number) => void; base: Img; baseLabel: string }) {
  const ok = useMotionOK();
  const { t, f } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 260, damping: 26, mass: 0.6 });
  const left = useTransform(ok ? spring : mv, (v) => `${v}%`);
  const clip = useTransform(ok ? spring : mv, (v) => `inset(0 ${100 - v}% 0 0)`);
  useEffect(() => { mv.set(value); }, [value, mv]);

  const fromEvent = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    onChange(Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))));
  };
  const key = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 3;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); onChange(Math.max(0, value - step)); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); onChange(Math.min(100, value + step)); }
    if (e.key === 'Home') onChange(0);
    if (e.key === 'End') onChange(100);
  };

  return (
    <div
      ref={box} role="slider" tabIndex={0} aria-label={t('Before and after comparison position')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-valuetext={t('{p}% baseline', { p: f.d(value) })}
      onKeyDown={key}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); fromEvent(e); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) fromEvent(e); }}
      className="rel ovh select-none rounded-[16px] bg-[#222] outline-offset-2 focus-visible:outline-[3px] focus-visible:outline-[rgba(46,143,184,.7)]"
      style={{ aspectRatio: '4 / 3', touchAction: 'pan-y', cursor: 'ew-resize' }}
    >
      <img src={IMG.flood.src} alt={t('Damage photo, 12 Apr 2027: flooded field with lodged rice')} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
        <img src={base.src} alt={t('Baseline photo: {label}', { label: baseLabel })} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      </motion.div>
      <motion.div className="absolute bottom-0 top-0 w-[3px] bg-white shadow-[0_0_12px_rgba(0,0,0,0.4)]" style={{ left, translateX: '-1.5px' }}>
        <span className="lg absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full" style={{ ['--lg-r' as string]: '999px' }}><Icon name="chev-l" size="s" /><Icon name="chev-r" size="s" /></span>
      </motion.div>
      <span className="glass-dark t-xs w7 abs" style={{ left: 12, top: 12, padding: '6px 10px', borderRadius: 10 }}>{t('BASELINE')} · {baseLabel}</span>
      <span className="t-xs w7 abs" style={{ right: 12, top: 12, padding: '6px 10px', borderRadius: 10, background: 'rgba(177,58,38,0.94)', color: '#fff' }}>{t('DAMAGE · 12 Apr 2027')}</span>
      <span className="glass-dark t-xs w6 abs" style={{ right: 12, bottom: 12, padding: '6px 10px', borderRadius: 10 }}>{t('Marker stick KVB 0417 detected in both')}</span>
      <span className="ai-tag">{t(AI_LABEL)}</span>
    </div>
  );
}
