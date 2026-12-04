'use client';

import { useEffect, useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { FARMER_T } from '@/data/copy';
import { messagesFor, type Message, type MsgTone } from '@/lib/farmer';
import { useDemo } from '@/store/demo';

type Channel = Message['channel'];
type Filter = 'all' | Channel;

const HEIGHTS = [8, 14, 20, 12, 24, 18, 10, 22, 16, 26, 12, 8, 18, 24, 14, 20, 10, 16, 22, 12, 18, 8, 14, 20, 10, 16, 12, 8];
const CH: Record<Channel, { cls: string; icon: IconName }> = { sms: { cls: 'b-forest', icon: 'smartphone-sms' }, voice: { cls: 'b-violet', icon: 'phone' }, app: { cls: 'b-sky', icon: 'bell' } };
const TONE_ICON: Record<MsgTone, IconName> = { good: 'check-circle', bad: 'x-circle', wait: 'hourglass', info: 'info' };
/** Demo playback length; the real call is longer. */
const PLAY_MS = 9000;

function VoicePlayer({ text, note, bn, playing, progress, label, onToggle }: { text: string; note?: string; bn: boolean; playing: boolean; progress: number; label: string; onToggle: () => void }) {
  const lit = Math.round(progress * HEIGHTS.length);
  return (
    <div className="voice">
      <div className="voice-main">
        <button type="button" className="voice-play" aria-pressed={playing} aria-label={playing ? 'Pause voice message' : 'Play voice message (simulated)'} onClick={onToggle}>
          <Icon name={playing ? 'pause' : 'play'} size="l" />
        </button>
        <div className="col g6 grow">
          <div className="voice-bars" aria-hidden>{HEIGHTS.map((h, k) => <i key={k} className={k < lit ? 'on' : ''} style={{ height: h }} />)}</div>
          <span className="t-xs w7" style={{ color: 'var(--violet)' }} lang={bn ? 'bn' : undefined}>{label}</span>
        </div>
      </div>
      {note ? <p className="voice-note" lang={bn ? 'bn' : 'en'}>{note}</p> : <span className="sr-only" lang={bn ? 'bn' : 'en'}>{text}</span>}
    </div>
  );
}

export function Messages() {
  const { stage, lang, pushToast } = useDemo();
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const t = FARMER_T[lang];
  const bn = lang === 'bn';
  const bnp = bn ? { lang: 'bn' } : {};
  const all = messagesFor(stage, lang);
  const channels = (['sms', 'voice', 'app'] as const).filter((c) => all.some((m) => m.channel === c));
  const list = filter === 'all' ? all : all.filter((m) => m.channel === filter);
  const [latest, ...earlier] = list;
  const label = (c: Channel) => (c === 'sms' ? 'SMS' : c === 'voice' ? t.voice : t.inApp);
  const chipLabel = (f: Filter) => (f === 'all' ? (bn ? 'সব' : 'All') : label(f));

  useEffect(() => {
    if (!playing) return;
    const start = Date.now() - progress * PLAY_MS;
    const id = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / PLAY_MS);
      setProgress(p);
      if (p >= 1) { setPlaying(false); window.clearInterval(id); }
    }, 120);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- progress is read once to resume from where a pause left off
  }, [playing]);

  const toggle = (id: string) => {
    if (active === id && playing) { setPlaying(false); return; }
    if (active !== id || progress >= 1) setProgress(0);
    setActive(id);
    setPlaying(true);
    pushToast(bn ? 'ভয়েস বার্তা বাজছে (ডেমো)' : 'Playing voice message (simulated)', 'ok');
  };
  const player = (m: Message, id: string, note = false) => <VoicePlayer text={m.text} note={note ? m.text : undefined} bn={bn} playing={active === id && playing} progress={active === id ? progress : 0} label={t.listen} onToggle={() => toggle(id)} />;
  const idOf = (m: Message, i: number) => `${m.channel}-${m.time}-${i}`;

  return (
    <div className={`page [--pw:760px] ${bn ? 'bn' : ''}`}>
      <PageHeader desktopOnly title={t.msgTitle} kicker={t.season} />
      <div className="col g14 lg:mt-4">
        <h1 className={`h1 lg:hidden ${bn ? 'bn' : ''}`} lang={bn ? 'bn' : undefined} style={{ fontSize: 26 }}>{t.msgTitle}</h1>

        <div className="col g6">
          <div className="msg-chips" role="group" aria-label={t.msgTitle}>
            {(['all', ...channels] as Filter[]).map((f) => (
              <button key={f} type="button" className={`chip ${filter === f ? 'on' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)} {...bnp}>
                {f !== 'all' && <Icon name={CH[f].icon} size="s" />}{chipLabel(f)}
              </button>
            ))}
          </div>
          <p className="t-xs faint" {...bnp}>{t.channelsNote}</p>
        </div>

        {latest && (
          <Reveal key={`hero-${idOf(latest, 0)}`}>
            <div className={`msg-hero ${latest.tone === 'good' ? 'hero-forest' : ''}`} data-tone={latest.tone}>
              <div className="row between g8">
                <span className={`badge ${latest.tone === 'good' ? 'badge-glass' : CH[latest.channel].cls}`} {...bnp}><Icon name={CH[latest.channel].icon} />{label(latest.channel)}</span>
                <span className="t-xs" style={{ opacity: latest.tone === 'good' ? 0.9 : 1, color: latest.tone === 'good' ? undefined : 'var(--ink-2)' }} {...bnp}>{latest.time}</span>
              </div>
              <div className="row start g12">
                <span className="icbox icbox-l" style={latest.tone === 'good' ? { background: 'rgba(255,255,255,.16)' } : { background: '#fff' }}><Icon name={TONE_ICON[latest.tone]} size="l" /></span>
                <p className="msg-hero-text grow" lang={bn ? 'bn' : 'en'}>{latest.text}</p>
              </div>
              {latest.channel === 'voice' && player(latest, idOf(latest, 0))}
            </div>
          </Reveal>
        )}

        {earlier.length > 0 && (
          <ul className="msg-tl">
            {earlier.map((m, i) => {
              const id = idOf(m, i + 1);
              return (
                <Reveal as="li" key={id} index={i + 1} className="msg-item">
                  <span className="msg-dot" data-tone={m.tone}><Icon name={TONE_ICON[m.tone]} size="s" /></span>
                  <div className="msg-item-head">
                    <span className={`badge ${CH[m.channel].cls}`} {...bnp}><Icon name={CH[m.channel].icon} />{label(m.channel)}</span>
                    <span className="t-xs faint" {...bnp}>{m.time}</span>
                  </div>
                  {m.channel === 'sms' && (
                    <div className="sms-bubble" lang={bn ? 'bn' : 'en'}>
                      <span className="sms-from"><i><Icon name="shield" size="xs" /></i>KVBima</span>{m.text}
                    </div>
                  )}
                  {m.channel === 'voice' && player(m, id, true)}
                  {m.channel === 'app' && <div className="msg-note" lang={bn ? 'bn' : 'en'}>{m.text}</div>}
                </Reveal>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
