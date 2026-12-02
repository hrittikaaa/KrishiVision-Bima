'use client';

import { AnimatePresence, motion } from 'motion/react';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/shell/PageHeader';
import { EASE } from '@/lib/motion';
import { useMotionOK } from '@/lib/useMotionOK';
import { useDemo } from '@/store/demo';

export function SyncQueue() {
  const { online, queue, syncing, lastSync, doSync, toggleOnline } = useDemo();
  const ok = useMotionOK();
  const photos = queue.filter((q) => q.icon === 'image').length;
  const hero = online ? 'linear-gradient(150deg,#22573F,#163A2C)' : 'linear-gradient(150deg,#3A4A44,#24302C)';
  const icon = online ? (queue.length ? 'refresh' : 'cloud-up') : 'wifi-off';
  const title = syncing ? 'Syncing…' : online ? (queue.length ? 'Ready to sync' : 'All work is synced') : 'Working offline';
  const text = online ? (queue.length ? 'Connection restored. Pending items upload now.' : `Last successful sync at ${lastSync} today.`) : 'Everything you capture is stored on this phone and uploads automatically when the network returns.';
  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6">
      <PageHeader desktopOnly kicker="Offline support" title="Sync queue" />
      <div className="col g14 lg:mt-4 lg:grid lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="col g14">
          <div className="r-l col g12 in" style={{ background: hero, padding: 20, color: '#fff' }}>
            <div className="row between">
              <span className="icbox icbox-l" style={{ background: 'rgba(255,255,255,0.18)' }}><Icon name={icon} size="l" /></span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}>{online ? 'Online' : 'Offline'}</span>
            </div>
            <h2 className="h2">{title}</h2>
            <p className="t-sm" style={{ opacity: 0.92 }}>{text}</p>
            <div className="grid3 g8">
              <div className="col"><span className="kpi" style={{ fontSize: 22 }}>{queue.length}</span><span className="t-xs" style={{ opacity: 0.85 }}>Pending items</span></div>
              <div className="col"><span className="kpi" style={{ fontSize: 22 }}>{photos}</span><span className="t-xs" style={{ opacity: 0.85 }}>Unsynced photos</span></div>
              <div className="col"><span className="kpi" style={{ fontSize: 22 }}>{lastSync}</span><span className="t-xs" style={{ opacity: 0.85 }}>Last sync</span></div>
            </div>
            <AnimatePresence>
              {syncing && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bar" style={{ background: 'rgba(255,255,255,0.2)' }} role="progressbar" aria-label="Sync progress">
                  <i style={{ background: '#fff', animationDuration: '1.6s' }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button type="button" className="btn btn-lg btn-primary btn-block" onClick={doSync}><Icon name="refresh" />Retry synchronization</button>
          <div className="row between card-s" style={{ padding: '12px 14px', background: '#fff' }}>
            <span className="col"><span className="t-sm w7">Simulate no connectivity</span><span className="t-xs faint">Demo control — the app keeps working offline</span></span>
            <button type="button" className="seg" onClick={toggleOnline} role="switch" aria-checked={online} aria-label="Online or offline simulation">
              <span className={`seg-i ${online ? 'on' : ''}`}>Online</span><span className={`seg-i ${online ? '' : 'on'}`}>Offline</span>
            </button>
          </div>
        </div>
        <div className="col g10">
          <span className="label">Upload queue</span>
          {queue.length === 0 && (
            <div className="card p20 col center g8" style={{ textAlign: 'center' }}>
              <span className="icbox tint-leaf c-leaf"><Icon name="check" /></span>
              <span className="t-sm w7">Nothing waiting to upload</span>
              <span className="t-xs faint">Photos, claims and plot boundaries appear here while offline.</span>
            </div>
          )}
          <AnimatePresence initial={false}>
            {queue.map((q, i) => (
              <motion.div key={`${q.t}-${i}`} layout={ok ? 'position' : false} initial={ok ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} exit={ok ? { opacity: 0, x: 24 } : undefined} transition={{ duration: 0.3, ease: EASE }} className="card-s row g12" style={{ padding: 12, background: '#fff' }}>
                <span className="icbox icbox-s tint-amber c-amber"><Icon name={q.icon} size="s" /></span>
                <span className="col grow"><span className="t-sm w7">{q.t}</span><span className="t-xs muted">{q.sub}</span></span>
                <span className="col" style={{ alignItems: 'flex-end' }}><span className="badge b-amber"><Icon name="hourglass" />Waiting</span><span className="t-xs faint">{q.size}</span></span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
