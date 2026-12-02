'use client';

import { useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { FARMER_T } from '@/data/copy';
import { messagesFor, type Message } from '@/lib/farmer';
import { useDemo } from '@/store/demo';

const HEIGHTS = [8, 14, 20, 12, 24, 18, 10, 22, 16, 26, 12, 8, 18, 24, 14, 20, 10, 16, 22, 12, 18, 8, 14, 20, 10, 16, 12, 8];
const CH: Record<Message['channel'], { cls: string; icon: IconName }> = { sms: { cls: 'b-forest', icon: 'smartphone-sms' }, voice: { cls: 'b-violet', icon: 'phone' }, app: { cls: 'b-sky', icon: 'bell' } };

export function Messages() {
  const { stage, lang, pushToast } = useDemo();
  const [playing, setPlaying] = useState(false);
  const t = FARMER_T[lang];
  const bn = lang === 'bn';
  const bnp = bn ? { lang: 'bn' } : {};
  const list = messagesFor(stage, lang);
  const label = (c: Message['channel']) => (c === 'sms' ? 'SMS' : c === 'voice' ? t.voice : t.inApp);
  return (
    <div className={`mx-auto w-full max-w-[760px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6 ${bn ? "bn" : ""}`}>
      <PageHeader desktopOnly title={t.msgTitle} kicker={t.season} />
      <div className="col g12 lg:mt-4">
        <h1 className={`h1 lg:hidden ${bn ? 'bn' : ''}`} lang={bn ? 'bn' : undefined} style={{ fontSize: 26 }}>{t.msgTitle}</h1>
        <div className="row g6 wrap">
          <span className="badge b-forest"><Icon name="smartphone-sms" />SMS</span>
          <span className="badge b-violet"><Icon name="phone" /><span {...bnp}>{t.voice}</span></span>
          <span className="badge b-sky"><Icon name="bell" /><span {...bnp}>{t.inApp}</span></span>
          <span className="t-xs faint" {...bnp}>{t.channelsNote}</span>
        </div>
        <ul className="col g12">
          {list.map((m, i) => (
            <Reveal as="li" key={`${m.channel}-${m.time}-${i}`} index={i} className="col g6">
              <div className="row between"><span className={`badge ${CH[m.channel].cls}`} {...bnp}><Icon name={CH[m.channel].icon} />{label(m.channel)}</span><span className="t-xs faint" {...bnp}>{m.time}</span></div>
              {m.channel === 'sms' && (
                <div className="bn" lang={bn ? 'bn' : 'en'} style={{ background: '#fff', borderRadius: '6px 20px 20px 20px', padding: '14px 16px', boxShadow: 'var(--sh-1)', fontSize: 16, lineHeight: 1.65, border: '1px solid var(--line)', fontFamily: bn ? undefined : 'var(--font-sans)' }}>
                  <span className="t-xs w7 c-forest" style={{ display: 'block', marginBottom: 4, fontFamily: 'var(--font-sans)' }}>KVBima</span>{m.text}
                </div>
              )}
              {m.channel === 'voice' && (
                <div className="row g12" style={{ background: '#F1EDFA', borderRadius: 20, padding: '12px 14px', border: '1px solid #DED6F3' }}>
                  <button type="button" className="icon-btn" aria-pressed={playing} aria-label={playing ? 'Pause voice message' : 'Play voice message (simulated)'} style={{ background: '#53408F', color: '#fff', borderRadius: 99 }}
                    onClick={() => { setPlaying(!playing); if (!playing) pushToast(bn ? 'ভয়েস বার্তা বাজছে (ডেমো)' : 'Playing voice message (simulated)', 'ok'); }}><Icon name={playing ? 'pause' : 'play'} /></button>
                  <div className="col g6 grow">
                    <div className="row g2" style={{ height: 26, alignItems: 'center' }} aria-hidden>
                      {HEIGHTS.map((h, k) => <span key={k} className={playing && k < 12 ? 'blink' : ''} style={{ height: h, background: playing && k < 12 ? '#53408F' : '#B9ADE0', width: 3, borderRadius: 3, flex: 'none', animationDelay: `${k * 60}ms` }} />)}
                    </div>
                    <span className="t-sm bn" lang={bn ? 'bn' : 'en'}>{m.text}</span>
                  </div>
                </div>
              )}
              {m.channel === 'app' && (
                <div className="row start g12 card" style={{ padding: '12px 14px' }}>
                  <span className="icbox icbox-s tint-sky c-sky"><Icon name="bell" size="s" /></span><span className="t-sm grow" {...bnp}>{m.text}</span>
                </div>
              )}
            </Reveal>
          ))}
        </ul>
      </div>
    </div>
  );
}
