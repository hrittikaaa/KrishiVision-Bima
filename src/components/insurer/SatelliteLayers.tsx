'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { SAT_LAYER_LABELS, SAT_LEGEND, SAT_PANES, type SatLayer } from '@/data/ai';
import { AI_LABEL, IMG } from '@/data/images';
import { useI18n } from '@/i18n';
import { useMotionOK } from '@/lib/useMotionOK';

const css = (s: string) => Object.fromEntries(s.split(';').filter(Boolean).map((p) => { const [k, v] = p.split(':'); return [k.trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()), v.trim()]; }));

export function SatelliteLayers() {
  const ok = useMotionOK();
  const { t, f } = useI18n();
  const [layer, setLayer] = useState<SatLayer>('sat');
  const [plot, setPlot] = useState(true);
  return (
    <section className="card p16 col g12" aria-label={t('Satellite cross-check')}>
      <div className="row between wrap g8">
        <div className="col"><h2 className="h3 row g8"><Icon name="satellite" className="c-sky" />{t('Satellite cross-check')}</h2><span className="t-xs faint">{t('Sentinel-1 radar & Sentinel-2 optical · 10 m pixels · simulated imagery')}</span></div>
        <div className="seg seg-wrap max-w-full" role="group" aria-label={t('Satellite layer')}>
          {(Object.keys(SAT_LAYER_LABELS) as SatLayer[]).map((k) => <button key={k} type="button" className={`seg-i ${layer === k ? 'on' : ''}`} aria-pressed={layer === k} onClick={() => setLayer(k)}>{t(SAT_LAYER_LABELS[k])}</button>)}
          <button type="button" className={`seg-i ${plot ? 'on' : ''}`} aria-pressed={plot} onClick={() => setPlot(!plot)}><Icon name="target" size="xs" />{t('Plot boundary')}</button>
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={layer} className="grid2 g10" initial={ok ? { opacity: 0 } : false} animate={{ opacity: 1 }} exit={ok ? { opacity: 0 } : undefined} transition={{ duration: 0.25 }}>
          {SAT_PANES[layer].map((p) => (
            <div key={p.tag} className="col g6">
              <div className="rel ovh" style={{ aspectRatio: '800 / 560', borderRadius: 14, background: '#333' }}>
                <img src={p.img.src} alt={t(p.img.alt)} className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} draggable={false} />
                {p.mask && <img src={IMG.mask.src} alt="" className="absolute inset-0 h-full w-full" style={{ imageRendering: 'pixelated' }} />}
                <svg viewBox="0 0 800 560" className="absolute inset-0 h-full w-full" aria-hidden>
                  {plot && (
                    <>
                      <polygon points="388,267 414,261.5 419.5,288 393.5,293.5" fill="none" stroke="#FFE14D" strokeWidth={3} />
                      <circle cx={404} cy={277.5} r={46} fill="none" stroke="#FFE14D" strokeWidth={2} strokeDasharray="6 6" />
                      <text x={456} y={250} fontSize={17} fontWeight={700} fill="#FFE14D" paintOrder="stroke" stroke="rgba(0,0,0,0.7)" strokeWidth={4} fontFamily="var(--font-bn), var(--font-sans), sans-serif">{t('Insured plot 0417-A')}</text>
                    </>
                  )}
                </svg>
                <span className="glass-dark t-xs w7 abs" style={{ left: 10, top: 10, padding: '5px 9px', borderRadius: 9 }}>{f.d(t(p.tag))}</span>
                <span className="ai-tag ai-tag-c">{t(AI_LABEL)}</span>
              </div>
              <span className="t-xs muted">{f.d(t(p.caption))}</span>
            </div>
          ))}
        </motion.div>
      </AnimatePresence>
      <div className="row between wrap g12">
        <div className="row g12 wrap">{SAT_LEGEND[layer].map((l) => <span key={l.label} className="row g6 t-xs w6"><span className="legend-sw" style={css(l.style)} />{f.d(t(l.label))}</span>)}</div>
        <div className="row g8 wrap"><span className="badge b-sky" style={{ height: 28 }}>{t('NDVI 0.74 → 0.11 (−0.63) · secondary signal')}</span><span className="badge b-sky" style={{ height: 28 }}>{t('Flash flood: 11 Apr 2027')}</span></div>
      </div>
      <div className="row start g10 tint-sky r-m" style={{ padding: '10px 12px' }}>
        <Icon name="info" className="c-sky" />
        <span className="t-xs">{t('Satellite data corroborates area-level flooding around the plot. At 10 m resolution the 0.71-acre plot covers only about 29 pixels, so satellite evidence alone cannot establish damage to this specific field — the geotagged field photos are the primary evidence.')}</span>
      </div>
    </section>
  );
}
