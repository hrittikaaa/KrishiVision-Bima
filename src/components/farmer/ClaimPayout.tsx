'use client';

import { motion } from 'motion/react';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { FARMER_T } from '@/data/copy';
import { APPROVED, BKASH, LOAN } from '@/data/loans';
import { claimCardFor, trackerFor, type TrackState } from '@/lib/farmer';
import { money } from '@/lib/format';
import { EASE } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { useDemo } from '@/store/demo';

const NODE: Record<TrackState, { s: React.CSSProperties; cls: string }> = {
  done: { s: { background: 'var(--leaf-50)', color: 'var(--leaf-t)' }, cls: '' },
  now: { s: { background: 'var(--amber-50)', color: 'var(--amber-t)', boxShadow: '0 0 0 4px rgba(214,154,34,0.15)' }, cls: '' },
  todo: { s: { background: '#EEEEE8', color: 'var(--ink-3)' }, cls: 'faint' },
  rej: { s: { background: 'var(--coral-50)', color: 'var(--coral-t)' }, cls: 'c-coral' },
  skip: { s: { background: '#EEEEE8', color: 'var(--ink-3)' }, cls: 'faint' },
};

export function ClaimPayout() {
  const { stage, lang } = useDemo();
  const ok = useMotionOK();
  const t = FARMER_T[lang];
  const bn = lang === 'bn';
  const bnp = bn ? { lang: 'bn' } : {};
  const card = claimCardFor(stage, lang);
  const steps = trackerFor(stage, lang);
  const pay = stage === 'approved' || stage === 'paid';
  const sent = stage === 'paid';
  return (
    <div className={`mx-auto w-full max-w-[1100px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6 ${bn ? "bn" : ""}`}>
      <PageHeader desktopOnly title={t.claimTitle} kicker={t.season} />
      <div className="col g14 lg:mt-4">
        <h1 className={`h1 lg:hidden ${bn ? 'bn' : ''}`} lang={bn ? 'bn' : undefined} style={{ fontSize: 26 }}>{t.claimTitle}</h1>
        {!card && (
          <Reveal className="card p24 col center g10" >
            <div className="col center g10" style={{ textAlign: 'center' }}>
              <span className="icbox icbox-l tint-leaf c-leaf"><Icon name="shield" size="l" /></span>
              <span className="h3" {...bnp}>{t.noClaim}</span><span className="t-sm muted" {...bnp}>{t.noClaimSub}</span>
            </div>
          </Reveal>
        )}
        {card && (
          <div className="col g14 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
            <div className="col g14">
              <Reveal index={1} className="card p16 col g4"><div style={{ border: `2px solid ${card.border}`, borderRadius: 14, padding: 14 }} className="col g4" role="status"><span className="t-sm muted" {...bnp}>{t.now}</span><span className="h3" style={{ fontSize: 18 }} {...bnp}>{card.plain}</span></div></Reveal>
              <Reveal index={2}>
                <ol className="card p16 col">
                  {steps.map((k, i) => (
                    <li key={i} className="row start g14">
                      <span className="col" style={{ alignItems: 'center', width: 40, alignSelf: 'stretch' }}>
                        <span className="icbox" style={{ ...NODE[k.state].s, width: 40, height: 40, borderRadius: 99 }}><Icon name={k.icon} /></span>
                        <span style={{ background: i === 5 ? 'transparent' : k.state === 'done' ? 'var(--leaf)' : 'var(--line)', flex: 1, width: 3, borderRadius: 3, margin: '4px 0', minHeight: 14 }} />
                      </span>
                      <span className="col g2 grow" style={{ padding: '8px 0 14px' }}>
                        <span className={`t-md w7 ${NODE[k.state].cls}`} {...bnp}>{k.label}</span><span className="t-xs muted" {...bnp}>{k.sub}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </div>
            {pay && (
              <Reveal index={3} className="card p20 col g14">
                <div className="col g4"><span className={`label ${bn ? 'bn' : ''}`} {...bnp}>{t.payTitle}</span><span className="t-sm muted" {...bnp}>{t.payExplain}</span></div>
                <div className="col g10">
                  <div className="row between"><span className="row g8" {...bnp}><span className="icbox icbox-s tint-leaf c-leaf"><Icon name="check-circle" size="s" /></span>{t.approvedAmt}</span><span className="h3 num">{money(APPROVED, lang)}</span></div>
                  <div className="row between"><span className="row g8" {...bnp}><span className="icbox icbox-s tint c-forest"><Icon name="bank" size="s" /></span>{t.loanRepay}</span><span className="h3 num c-coral">− {money(LOAN, lang)}</span></div>
                  <div className="divider" />
                  <div className="row between"><span className="row g8 w7" {...bnp}><span className="icbox icbox-s" style={{ background: '#E2136E', color: '#fff' }}><Icon name="wallet" size="s" /></span>{t.toYou}</span><span className="kpi num c-leaf" style={{ fontSize: 26 }}>{money(BKASH, lang)}</span></div>
                </div>
                <div className="row" style={{ height: 14, borderRadius: 99, overflow: 'hidden' }} role="img" aria-label={`${t.legendLoan} 87.5%, ${t.legendYou} 12.5%`}>
                  <motion.span style={{ width: '87.5%', background: 'var(--forest)', transformOrigin: 'left' }} initial={ok ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: EASE }} />
                  <span style={{ width: '12.5%', background: '#E2136E' }} />
                </div>
                <div className="row between t-xs muted" {...bnp}><span>{t.legendLoan}</span><span>{t.legendYou}</span></div>
                <div className="row between tint r-m" style={{ padding: '12px 14px' }}>
                  <span className="col"><span className="t-xs muted" {...bnp}>{t.bkashTo}</span><span className="w7 mono">bKash · 017••••4721</span></span>
                  <span className={`badge ${sent ? 'b-green' : 'b-amber'}`} {...bnp}><Icon name={sent ? 'check' : 'hourglass'} />{sent ? (bn ? 'পাঠানো হয়েছে' : 'Sent') : bn ? 'প্রক্রিয়াধীন' : 'Processing'}</span>
                </div>
                <span className="t-xs faint" {...bnp}>{t.illustrative}</span>
              </Reveal>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
