'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/shell/PageHeader';
import { EASE } from '@/lib/motion';
import { useI18n } from '@/i18n';
import { useMotionOK } from '@/lib/useMotionOK';
import { useDemo } from '@/store/demo';

export function SyncQueue() {
  const { online, queue, syncing, lastSync, doSync, toggleOnline } = useDemo();
  const { t, tp, f } = useI18n();
  const ok = useMotionOK();
  const photos = queue.filter((q) => q.icon === 'image').length;
  const hero = online ? 'linear-gradient(150deg,#22573F,#163A2C)' : 'linear-gradient(150deg,#3A4A44,#24302C)';
  const icon = online ? (queue.length ? 'refresh' : 'cloud-up') : 'wifi-off';
  const title = syncing ? t('Syncing…') : online ? (queue.length ? t('Ready to sync') : t('All work is synced')) : t('Working offline');
  const text = online ? (queue.length ? t('Connection restored. Pending items upload now.') : t('Last successful sync at {time} today.', { time: f.d(lastSync) })) : t('Everything you capture is stored on this phone and uploads automatically when the network returns.');
  return (
    <div className="page">
      <PageHeader desktopOnly kicker={t('Offline support')} title={t('Sync queue')} />
      <div className="col g14 lg:mt-4 lg:grid lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="col g14">
          <div className="r-l col g12 in" style={{ background: hero, padding: 20, color: '#fff' }}>
            <div className="row between">
              <span className="icbox icbox-l" style={{ background: 'rgba(255,255,255,0.18)' }}><Icon name={icon} size="l" /></span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}>{online ? t('Online') : t('Offline')}</span>
            </div>
            <h2 className="h2">{title}</h2>
            <p className="t-sm" style={{ opacity: 0.92 }}>{text}</p>
            <div className="grid3 g8">
              <div className="col"><span className="kpi" style={{ fontSize: 22 }}>{f.d(queue.length)}</span><span className="t-xs" style={{ opacity: 0.85 }}>{t('Pending items')}</span></div>
              <div className="col"><span className="kpi" style={{ fontSize: 22 }}>{f.d(photos)}</span><span className="t-xs" style={{ opacity: 0.85 }}>{t('Unsynced photos')}</span></div>
              <div className="col"><span className="kpi" style={{ fontSize: 22 }}>{f.d(lastSync)}</span><span className="t-xs" style={{ opacity: 0.85 }}>{t('Last sync')}</span></div>
            </div>
            <AnimatePresence>
              {syncing && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bar" style={{ background: 'rgba(255,255,255,0.2)' }} role="progressbar" aria-label={t('Sync progress')}>
                  <i style={{ background: '#fff', animationDuration: '1.6s' }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button type="button" className="btn btn-lg btn-primary btn-block" onClick={doSync}><Icon name="refresh" />{t('Retry synchronization')}</button>
          <div className="row between card-s" style={{ padding: '12px 14px', background: '#fff' }}>
            <span className="col"><span className="t-sm w7">{t('Simulate no connectivity')}</span><span className="t-xs faint">{t('Demo control — the app keeps working offline')}</span></span>
            <button type="button" className="seg" onClick={toggleOnline} role="switch" aria-checked={online} aria-label={t('Online or offline simulation')}>
              <span className={`seg-i ${online ? 'on' : ''}`}>{t('Online')}</span><span className={`seg-i ${online ? '' : 'on'}`}>{t('Offline')}</span>
            </button>
          </div>
        </div>
        <div className="col g10">
          <span className="label">{t('Upload queue')}</span>
          {queue.length === 0 && (
            <div className="card p20 col center g8" style={{ textAlign: 'center' }}>
              <span className="icbox tint-leaf c-leaf"><Icon name="check" /></span>
              <span className="t-sm w7">{t('Nothing waiting to upload')}</span>
              <span className="t-xs faint">{t('Photos, claims and plot boundaries appear here while offline.')}</span>
            </div>
          )}
          <AnimatePresence initial={false}>
            {queue.map((q, i) => (
              <motion.div key={`${q.t}-${i}`} layout={ok ? 'position' : false} initial={ok ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} exit={ok ? { opacity: 0, x: 24 } : undefined} transition={{ duration: 0.3, ease: EASE }} className="card-s row g12" style={{ padding: 12, background: '#fff' }}>
                <span className="icbox icbox-s tint-amber c-amber"><Icon name={q.icon} size="s" /></span>
                <span className="col grow"><span className="t-sm w7">{f.d(t(q.t))}</span><span className="t-xs muted">{q.sub.split(' · ').map((part) => (/^(PLT|KVB|CLM|HU)-/.test(part) ? part : f.d(tp(part)))).join(' · ')}</span></span>
                <span className="col" style={{ alignItems: 'flex-end' }}><span className="badge b-amber"><Icon name="hourglass" />{t('Waiting')}</span><span className="t-xs faint">{f.d(q.size)}</span></span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
