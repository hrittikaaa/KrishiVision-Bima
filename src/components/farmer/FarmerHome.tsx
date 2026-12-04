'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { Marked } from '@/components/ui/Marked';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { FARMER_T } from '@/data/copy';
import { claimCardFor, coverFor, moneyFor, nextStepFor } from '@/lib/farmer';
import { money } from '@/lib/format';
import { useDemo } from '@/store/demo';

const SEG = { done: 'var(--leaf)', now: 'var(--amber)', todo: '#E3E0D6', rej: 'var(--coral)', skip: '#E3E0D6' } as const;
const ICON_TONE = { 'b-green': { background: 'var(--leaf-50)', color: 'var(--leaf-t)' }, 'b-red': { background: 'var(--coral-50)', color: 'var(--coral-t)' }, 'b-amber': { background: 'var(--amber-50)', color: 'var(--amber-t)' } } as const;

export function FarmerHome() {
  const { stage, lang, pushToast } = useDemo();
  const t = FARMER_T[lang];
  const bn = lang === 'bn';
  const bnp = bn ? { lang: 'bn' } : {};
  const card = claimCardFor(stage, lang);
  const next = nextStepFor(stage, lang);
  const cover = coverFor(lang);
  const cash = moneyFor(stage, lang);
  const loanSettled = stage === 'paid';
  const [tipOpen, setTipOpen] = useState(false);
  return (
    <div className={`page ${bn ? "bn" : ""}`}>
      <PageHeader desktopOnly kicker={t.appSub} title={t.name} sub={t.hello} />
      <div className="col g14 lg:mt-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <div className="col g14 lg:sticky lg:top-6">
          <Reveal className="col g2 lg:hidden">
            <span className={`t-sm muted ${bn ? 'bn' : ''}`} lang={bn ? 'bn' : undefined}>{t.hello}</span>
            <span className={`h1 ${bn ? 'bn' : ''}`} lang={bn ? 'bn' : undefined} style={{ fontSize: 28 }}>{t.name}</span>
          </Reveal>
          <Reveal index={1} className="hero-forest r-xl col g14 rel ovh">
            <div className="col g14" style={{ padding: 20, color: '#fff' }}>
              <div className="row between">
                <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', height: 28 }}><Icon name="shield" /><span {...bnp}>{t.policyActive}</span></span>
                <span className="t-xs" style={{ opacity: 0.9 }} {...bnp}>{t.season}</span>
              </div>
              <div className="row g14">
                <span className="icbox icbox-l" style={{ background: 'rgba(255,255,255,0.16)', width: 56, height: 56, borderRadius: 18 }}><Icon name="sprout" size="xl" /></span>
                <div className="col"><span className="h2" style={{ fontSize: 22 }} {...bnp}>{t.insuredTitle}</span><span className="t-sm" style={{ opacity: 0.9 }} {...bnp}>{t.insuredSub}</span></div>
              </div>
              <div className="grid2 g10">
                <div className="col r-m" style={{ background: 'rgba(255,255,255,0.12)', padding: '10px 12px' }}><span className="t-xs" style={{ opacity: 0.9 }} {...bnp}>{t.sumInsured}</span><span className="h3 num">{money(40000, lang)}</span></div>
                <div className="col r-m" style={{ background: 'rgba(255,255,255,0.12)', padding: '10px 12px' }}><span className="t-xs" style={{ opacity: 0.9 }} {...bnp}>{t.field}</span><span className="h3 num" {...bnp}>{t.fieldVal}</span></div>
              </div>
              <span className="row g6 t-xs" style={{ opacity: 0.9 }} {...bnp}><Icon name="bank" size="xs" />{t.mfiLine}</span>
            </div>
          </Reveal>
        </div>

        <div className="col g14">
          {card && (
            <Reveal index={2}>
              <Link href="/farmer/claim/" className="card col g12 hov" style={{ padding: 18, textAlign: 'left', border: `2px solid ${card.border}` }}>
                <div className="row between w100"><span className={`label ${bn ? 'bn' : ''}`} {...bnp}>{t.myClaim}</span><span className={`badge ${card.badge}`} {...bnp}>{card.status}</span></div>
                <div className="row g12 w100">
                  <span className="icbox icbox-l" style={ICON_TONE[card.tone as keyof typeof ICON_TONE] ?? ICON_TONE['b-amber']}><Icon name={card.icon} size="l" /></span>
                  <span className="col grow"><span className="h3" style={{ fontSize: 18 }} {...bnp}>{card.title}</span><span className="t-sm muted" {...bnp}>{card.sub}</span></span>
                </div>
                <div className="row g4 w100" aria-hidden>{card.segs.map((s, i) => <span key={i} style={{ background: SEG[s], flex: 1, height: 6, borderRadius: 9 }} />)}</div>
                <span className="row g6 t-sm w7 c-forest" {...bnp}>{t.seeDetails}<Icon name="arrow-r" size="s" /></span>
              </Link>
            </Reveal>
          )}
          <Reveal index={3}>
            <div className="next-card" data-tone={next.tone}>
              <div className="row start g12">
                <span className="icbox next-ic"><Icon name={next.icon} /></span>
                <div className="col g4 grow"><h2 className="h3" style={{ fontSize: 16 }} {...bnp}>{next.title}</h2><p className="t-md" style={{ lineHeight: 1.6, color: 'var(--ink-2)' }} {...bnp}>{next.hl ? <Marked text={next.text} hl={next.hl} /> : next.text}</p></div>
              </div>
            </div>
          </Reveal>
          <Reveal index={4} className="grid2 g10">
            <button type="button" className="card col g8 hov" style={{ padding: 16, textAlign: 'left' }} onClick={() => pushToast(bn ? 'ডেমো: কল করা হয়নি — নাসরিন আক্তার, ০১৭১১-০০০২০৯' : 'Demo: no call placed — Nasrin Akter, 01711-000209', 'ok')}>
              <span className="icbox tint-leaf c-leaf"><Icon name="phone" /></span><span className="t-md w7" {...bnp}>{t.callOfficer}</span><span className="t-xs muted" {...bnp}>{t.officerName}</span>
            </button>
            <Link href="/farmer/messages/" className="card col g8 hov" style={{ padding: 16, textAlign: 'left' }}>
              <span className="icbox tint-sky c-sky"><Icon name="volume" /></span><span className="t-md w7" {...bnp}>{t.listen}</span><span className="t-xs muted" {...bnp}>{t.listenSub}</span>
            </Link>
          </Reveal>
        </div>

        <div className="grid gap-3.5 md:grid-cols-2 lg:col-span-2 lg:gap-6">
          <Reveal index={5} className="card col g14" >
            <div className="col g14 grow" style={{ padding: 18 }}>
              <div className="col g2"><h2 className="h3" style={{ fontSize: 16 }} {...bnp}>{bn ? 'আপনার বীমার মেয়াদ' : 'Your cover'}</h2><span className="h2 num" style={{ fontSize: 22 }} {...bnp}>{cover.headline}</span><span className="t-sm muted" {...bnp}>{cover.ends}</span></div>
              <div className="col g6">
                <div className="cover-track">
                  <i style={{ width: `${cover.pct}%` }} />
                  <button type="button" className="cover-dot" style={{ left: `${cover.pct}%` }} data-open={tipOpen} data-edge={cover.pct < 15 ? 'start' : cover.pct > 85 ? 'end' : undefined}
                    aria-label={`${cover.tip.date}. ${cover.tip.used}`} onClick={() => setTipOpen((o) => !o)} onBlur={() => setTipOpen(false)}>
                    <span className="cover-tip" aria-hidden {...bnp}><strong>{cover.tip.date}</strong><span>{cover.tip.used}</span></span>
                  </button>
                </div>
                <div className="cover-months" aria-hidden>{cover.months.map((m) => <span key={m.label} style={{ flexGrow: m.days }} {...bnp}>{m.label}</span>)}</div>
              </div>
              <span className="row g8 t-sm w7 c-forest" style={{ marginTop: 'auto' }} {...bnp}><Icon name={loanSettled ? 'check-circle' : 'calendar'} size="s" />{loanSettled ? (bn ? 'বীমার টাকায় ঋণ শোধ হয়েছে' : 'Loan settled from the payout') : cover.due}</span>
            </div>
          </Reveal>
          <Reveal index={6} className="card">
            <div className="col g12" style={{ padding: 18 }}>
              <div className="row start g12">
                <span className="icbox tint-leaf c-leaf"><Icon name={cash.settled ? 'repay' : 'check-circle'} /></span>
                <div className="col g2 grow"><h2 className="h3" style={{ fontSize: 16 }} {...bnp}>{cash.headline}</h2><span className="t-sm muted" {...bnp}>{cash.sub}</span></div>
              </div>
              <dl className="money-rows">
                {cash.rows.map((r) => <div key={r.k}><dt {...bnp}>{r.k}</dt><dd className="num" {...bnp}>{r.v}</dd></div>)}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
