'use client';

import { useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { AiImage } from '@/components/ui/AiImage';
import { Reveal } from '@/components/ui/Reveal';
import { Sheet } from '@/components/ui/Sheet';
import { PageHeader } from '@/components/shell/PageHeader';
import { PHOTO_META, TL_DATES, TL_LABELS, TL_QUALITY } from '@/data/farmers';
import { IMG, STAGE_IMGS } from '@/data/images';
import { timelineFor, type TlItem } from '@/lib/officer';
import { useRouter } from 'next/navigation';
import { useDemo } from '@/store/demo';

const DONE = { background: 'var(--leaf-50)', color: 'var(--leaf-t)' };
const GRAY = { background: '#EEEEE8', color: 'var(--ink-3)' };
const AMB = { background: 'var(--amber-50)', color: 'var(--amber-t)' };
const COR = { background: 'var(--coral-50)', color: 'var(--coral-t)' };

export function Timeline() {
  const router = useRouter();
  const { stage, online, cf, plot, reg, openCapture } = useDemo();
  const [who, setWho] = useState<'rahim' | 'jahanara'>('rahim');
  const [viewer, setViewer] = useState<number | null>(null);
  const items = timelineFor(who, { stage, online, photos: cf.photos, plotSaved: plot.saved, name: reg.name });
  const isRahim = who === 'rahim';
  const head = isRahim
    ? { name: 'Rahim Uddin', plot: 'PLT-SUN-JML-0417-A · 0.71 acre', badge: 'b-green', status: 'Complete', fill: 100, count: '4 / 4', note: 'All four taken from marker stick KVB 0417.' }
    : { name: reg.name, plot: 'PLT-SUN-JML-0431-A · 0.71 acre', badge: 'b-amber', status: 'Baseline missing', fill: 0, count: '0 / 4', note: 'The baseline photo must be taken before the first stage reminder.' };

  const vi = viewer;
  const vTitle = vi === 4 ? 'Damage · flash flood' : vi !== null ? `${TL_LABELS[vi]} photo` : '';
  const vImg = vi === 4 ? IMG.flood : vi !== null ? STAGE_IMGS[vi] : IMG.t4;
  const meta = vi === null ? [] : [
    { k: 'Captured', v: vi === 4 ? PHOTO_META.damageCaptured : TL_DATES[vi] }, { k: 'GPS', v: PHOTO_META.gps },
    { k: 'Quality score', v: vi === 4 ? PHOTO_META.damageQuality : `${TL_QUALITY[vi].replace('Quality ', '')} / 100` },
    { k: 'Marker stick', v: PHOTO_META.marker }, { k: 'Device', v: PHOTO_META.device },
    { k: 'Upload', v: vi === 4 && stage === 'queued' ? 'Waiting to sync' : 'Synced' },
  ];

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6">
      <PageHeader desktopOnly kicker="Crop photo record" title="Growth timeline" />
      <div className="col g14 lg:mt-4 lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start lg:gap-6">
        <div className="col g14 lg:sticky lg:top-20">
          <div className="seg w100" role="group" aria-label="Choose farmer">
            {([['rahim', 'Rahim Uddin'], ['jahanara', `${reg.name}${reg.done ? '' : ' (new)'}`]] as const).map(([id, label]) => (
              <button key={id} type="button" className={`seg-i grow ${who === id ? 'on' : ''}`} aria-pressed={who === id} onClick={() => setWho(id)} style={{ justifyContent: 'center' }}>{label}</button>
            ))}
          </div>
          <div className="card p16 col g10 in">
            <div className="row between"><div className="col"><span className="h3">{head.name}</span><span className="t-xs muted mono">{head.plot}</span></div><span className={`badge ${head.badge}`}>{head.status}</span></div>
            <div className="row g10"><div className="bar grow" role="progressbar" aria-valuenow={head.fill} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${head.fill}%` }} /></div><span className="t-xs w7 num">{head.count}</span></div>
            <span className="t-xs muted">Four photos from the same marker-stick position are required each season. {head.note}</span>
          </div>
        </div>

        <ol className="col">
          {items.map((t, i) => <TlRow key={t.n} t={t} i={i} last={i === items.length - 1} onOpen={() => setViewer(t.viewerIndex ?? null)} onCapture={() => { openCapture(who === 'jahanara' ? 'transplanting' : null, 'timeline'); router.push('/officer/capture/'); }} />)}
        </ol>
      </div>

      <Sheet open={vi !== null} onClose={() => setViewer(null)} title={vTitle} side="bottom">
        <div className="col g12">
          <AiImage img={vImg} className="r-m" style={{ height: 260 }} />
          <dl className="grid2 g8 m-0">
            {meta.map((m) => <div key={m.k} className="col tint r-s" style={{ padding: '8px 10px' }}><dt className="t-xs muted">{m.k}</dt><dd className="t-sm w7 m-0">{m.v}</dd></div>)}
          </dl>
        </div>
      </Sheet>
    </div>
  );
}

function TlRow({ t, i, last, onOpen, onCapture }: { t: TlItem; i: number; last: boolean; onOpen: () => void; onCapture: () => void }) {
  const node: { s: React.CSSProperties; icon: IconName } =
    t.kind === 'done' ? { s: DONE, icon: 'check' } : t.kind === 'damage' ? { s: COR, icon: 'waves' } : t.kind === 'due' ? { s: AMB, icon: 'alert' } : { s: GRAY, icon: 'clock' };
  const lineStyle = t.kind === 'damage' || last ? 'transparent' : t.kind === 'done' ? 'var(--leaf)' : 'var(--line)';
  return (
    <Reveal as="li" index={i} className="row start g12">
      <span className="col" style={{ alignItems: 'center', width: 32, alignSelf: 'stretch' }}>
        <span className="icbox" style={{ ...node.s, width: 32, height: 32, borderRadius: 99 }}><Icon name={node.icon} size="s" /></span>
        <span style={{ background: lineStyle, flex: 1, width: 3, borderRadius: 3, margin: '4px 0' }} />
      </span>
      <div className="grow" style={{ paddingBottom: 14 }}>
        {t.img ? (
          <button type="button" className="card row g12 hov w100" onClick={onOpen} style={{ padding: 10, textAlign: 'left' }} aria-label={`Open ${t.label} photo`}>
            <AiImage img={t.img} tag="compact" style={{ width: 84, height: 64, borderRadius: 10, flex: 'none' }} />
            <span className="col g4 grow">
              <span className="row between"><span className="t-sm w7">{t.n}. {t.label}</span><span className="t-xs faint">{t.date}</span></span>
              <span className="row g4 wrap">
                <span className="badge b-green" style={{ height: 22 }}><Icon name="pin" />GPS ✓</span>
                <span className="badge b-green" style={{ height: 22 }}><Icon name="focus" />{t.q}</span>
                <span className={`badge ${t.sync === 'Waiting' ? 'b-amber' : 'b-green'}`} style={{ height: 22 }}><Icon name={t.sync === 'Waiting' ? 'hourglass' : 'cloud-up'} />{t.sync}</span>
              </span>
            </span>
          </button>
        ) : (
          <div className="card-s row g12" style={{ padding: 10, borderStyle: 'dashed', background: 'rgba(255,255,255,0.7)' }}>
            <span className="center" style={{ display: 'flex', width: 84, height: 64, borderRadius: 10, background: t.kind === 'due' ? 'var(--amber-50)' : '#EEEEE8', flex: 'none' }}><Icon name={node.icon} className="faint" /></span>
            <span className="col g4 grow">
              <span className="row between"><span className="t-sm w7">{t.n}. {t.label}</span><span className="t-xs faint">{t.date}</span></span>
              <span className="row g6"><span className={`badge ${t.statusBadge}`}>{t.status}</span></span>
            </span>
            {t.canCapture && <button type="button" className="btn btn-sm btn-primary" onClick={onCapture}><Icon name="camera" size="s" />Capture</button>}
          </div>
        )}
      </div>
    </Reveal>
  );
}
