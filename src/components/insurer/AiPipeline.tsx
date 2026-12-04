'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { AI_BANGLA, AI_STAGES } from '@/data/ai';
import { stageRunState } from '@/lib/insurer';
import { EASE } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';

const ICON_STYLE = { done: { background: 'var(--leaf-50)', color: 'var(--leaf-t)' }, run: { background: 'var(--sky-50)', color: 'var(--sky-t)' }, wait: { background: '#EEEEE8', color: 'var(--ink-3)' } };

export function AiPipeline() {
  const { stage, vstep } = useDemo();
  const { t, f } = useI18n();
  const ok = useMotionOK();
  const [open, setOpen] = useState<Record<number, boolean>>({ 3: true, 5: true });
  const aiDone = ['review', 'human', 'approved', 'paid', 'rejected'].includes(stage);
  const doneN = stage === 'verifying' ? vstep : aiDone ? 6 : 0;
  const pct = aiDone ? 91 : Math.round((doneN / 6) * 100);

  return (
    <div className="col g10">
      <div className="card p16 col g10" style={{ background: 'linear-gradient(170deg,#F2F9FC,#fff)' }}>
        <div className="row between"><h2 className="h3 row g8"><Icon name="cpu" className="c-sky" />{t('AI verification pipeline')}</h2><span className="badge b-gray">{t('Simulated')}</span></div>
        <div className="row g12">
          <div className="rel flex flex-none items-center justify-center rounded-full" style={{ width: 76, height: 76, background: `conic-gradient(${aiDone ? 'var(--leaf)' : 'var(--sky)'} 0 ${pct}%, #E3ECE3 ${pct}% 100%)` }} role="img" aria-label={t('Overall confidence {v}', { v: aiDone ? f.d('0.91') : t('{p}% complete', { p: f.d(pct) }) })}>
            <span className="kpi flex items-center justify-center rounded-full bg-white" style={{ width: 60, height: 60 }}><span style={{ fontSize: 20 }}>{aiDone ? f.d('0.91') : `${f.d(pct)}%`}</span></span>
          </div>
          <div className="col g2"><span className="t-xs muted">{t('Overall confidence')}</span><span className="t-md w7">{aiDone ? t('High · recommends approval') : t('Verification in progress')}</span><span className="t-xs faint" aria-live="polite">{t('{n} of 6 stages complete', { n: f.d(doneN) })}</span></div>
        </div>
      </div>

      {AI_STAGES.map((a, i) => {
        const n = i + 1;
        const state = stageRunState(n, stage, vstep);
        const isOpen = !!open[n];
        const label = state === 'done' ? f.d(t(a.result.label)) : state === 'run' ? t('Running') : t('Queued');
        const badge = state === 'done' ? a.result.badge : state === 'run' ? 'b-sky' : 'b-gray';
        return (
          <div key={a.title} className="card ovh" style={{ borderColor: state === 'run' ? '#9CCFE3' : 'var(--line)' }}>
            <button type="button" className="row g10 w100" onClick={() => setOpen({ ...open, [n]: !isOpen })} aria-expanded={isOpen} aria-controls={`ai-stage-${n}`} style={{ padding: '12px 14px', textAlign: 'left', minHeight: 56 }}>
              <span className="icbox icbox-s" style={ICON_STYLE[state]}><Icon name={state === 'run' ? 'refresh' : a.icon} size="s" className={state === 'run' ? 'spin' : ''} /></span>
              <span className="col grow"><span className="t-sm w7">{f.d(n)}. {t(a.title)}</span><span className="t-xs faint">{t(a.sub)}</span></span>
              <span className={`badge ${badge}`}>{label}</span>
              <Icon name={isOpen ? 'chev-u' : 'chev-d'} size="s" className="faint" />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div id={`ai-stage-${n}`} initial={ok ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={ok ? { opacity: 0 } : undefined} transition={{ duration: 0.25, ease: EASE }} className="col g8" style={{ padding: '0 14px 14px' }}>
                  {state !== 'done' ? (
                    <div className="col g4 tint r-s" style={{ padding: '8px 10px' }}><span className="row g6 t-xs w6 faint"><Icon name="hourglass" size="xs" />{state === 'run' ? t('Analysing…') : t('Waiting for the previous stage')}</span></div>
                  ) : a.bangla ? (
                    <>
                      <p className="bn r-m" lang="bn" style={{ padding: 12, background: '#fff', border: '1px solid var(--line)', fontSize: 15, margin: 0 }}>{AI_BANGLA.bn}</p>
                      {f.lang === 'en' && <p className="t-xs muted" style={{ padding: '0 2px', margin: 0 }}>{AI_BANGLA.en}</p>}
                    </>
                  ) : a.checks.map((c, ci) => (
                    <motion.div key={c.label} initial={ok ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE, delay: ci * 0.12 }} className="col g4 tint r-s" style={{ padding: '8px 10px' }}>
                      <div className="row between g8">
                        <span className="row g6 t-xs w6"><Icon name={c.warn ? 'info' : 'check-circle'} size="xs" className={c.warn ? 'c-amber' : 'c-leaf'} />{f.d(t(c.label))}</span>
                        <span className={`t-xs w7 num ${c.warn ? 'c-amber' : 'c-leaf'}`}>{f.d(t(c.val))}</span>
                      </div>
                      {c.bar != null && <span className="bar bar-s" role="presentation"><i style={{ width: `${c.bar}%`, background: c.bar >= 85 ? 'var(--leaf)' : 'var(--sky)', animationDelay: `${ci * 0.12}s` }} /></span>}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
