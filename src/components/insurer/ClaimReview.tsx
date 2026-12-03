'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AiImage } from '@/components/ui/AiImage';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { STATUS_META, RAHIM_ID, rahimRow } from '@/data/claims';
import { TL_DATES, TL_LABELS } from '@/data/farmers';
import { STAGE_IMGS } from '@/data/images';
import { reviewAccess } from '@/lib/insurer';
import { useChat } from '@/store/chat';
import { useDemo } from '@/store/demo';
import { AiPipeline } from './AiPipeline';
import { BeforeAfter } from './BeforeAfter';
import { DecisionPanel } from './DecisionPanel';
import { SatelliteLayers } from './SatelliteLayers';

const INFO: [string, string, string?][] = [
  ['Policy ID', 'KVB-POL-B27-00417', 'mono'], ['District / upazila', 'Sunamganj / Jamalganj'], ['Crop type', 'Boro rice · pre-harvest'], ['Insured amount', 'Tk 40,000', 'num'],
  ['Crop loan (MFI)', 'Tk 25,000', 'num'], ['Disaster date', '11 Apr 2027 · 12:30'], ['Claim date', '12 Apr 2027 · 09:48'], ['Plot', 'PLT-SUN-JML-0417-A', 'mono'], ['Field officer', 'Nasrin Akter'],
];
const META: [Parameters<typeof Icon>[0]['name'], string, string][] = [
  ['clock', 'Captured', '12 Apr 2027 · 09:42'], ['pin', 'GPS', '24.9806° N, 91.2213° E'], ['locate', 'Accuracy', '±2.8 m · inside boundary'],
  ['hourglass', 'After event', '21 h (limit 72 h)'], ['phone-mobile', 'Device', 'NA-07 · clock synced'], ['image', 'File', '4032×3024 · EXIF intact'],
];

function Notice({ icon, title, text, href, cta }: { icon: Parameters<typeof Icon>[0]['name']; title: string; text: string; href: string; cta: string }) {
  return (
    <div className="page [--pw:720px]">
      <div className="card p20 col center g10" style={{ textAlign: 'center' }} role="status">
        <span className="icbox icbox-l tint-amber c-amber"><Icon name={icon} size="l" /></span>
        <h1 className="h2">{title}</h1><p className="t-sm muted">{text}</p>
        <Link href={href} className="btn btn-primary">{cta}</Link>
      </div>
    </div>
  );
}

export function ClaimReview({ id }: { id: string }) {
  const router = useRouter();
  const stage = useDemo((s) => s.stage);
  const disputed = useChat((s) => !!s.threads.find((t) => t.id === RAHIM_ID)?.dispute);
  const [cmp, setCmp] = useState(50);
  const [base, setBase] = useState(3);
  const access = reviewAccess(stage);
  useEffect(() => { if (id === RAHIM_ID && access === 'queue') router.replace('/insurer/queue/'); }, [id, access, router]);

  if (id !== RAHIM_ID) return <Notice icon="info" title="Evidence not seeded for this claim" text="Full evidence is seeded for CLM-B27-0093 (Rahim Uddin) only in this demo." href="/insurer/queue/" cta="Back to the queue" />;
  if (access === 'queue') return <Notice icon="hourglass" title="Claim not received yet" text="This claim has not reached the insurer. While the field officer is offline it stays saved on the phone." href="/insurer/queue/" cta="Open the claims queue" />;

  const row = rahimRow(stage)!;
  const sm = STATUS_META[row.st];
  const aiDone = stage !== 'verifying';
  return (
    <div className="page">
      <div className="col g16">
        <motion.div layoutId="claim-0093" className="row between wrap g12" style={{ borderRadius: 14 }}>
          <div className="col g4">
            <nav className="row g6 t-sm" aria-label="Breadcrumb"><Link href="/insurer/queue/" className="c-sky w6" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>Claims queue</Link><Icon name="chev-r" size="xs" className="faint" /><span className="mono w7" aria-current="page">CLM-B27-0093</span></nav>
            <div className="row g10 wrap"><h1 className="h1">Flash-flood claim · Rahim Uddin</h1><span className={`badge ${sm.badge}`} style={{ height: 28, fontSize: 13 }}><Icon name={sm.icon} />{sm.label}</span></div>
          </div>
          <span className="row g8 wrap">
            {disputed && <span className="badge b-red" style={{ height: 30 }}><Icon name="alert" />Disputed</span>}
            <button type="button" className="btn btn-outline btn-sm" onClick={() => useChat.getState().openClaim(RAHIM_ID, 'insurer')}><Icon name="msg" size="s" />{disputed ? 'View dispute' : 'Comment or dispute'}</button>
            <span className="badge b-sky" style={{ height: 30 }}><Icon name="cpu" />{aiDone ? 'AI recommends: Approve (0.91)' : 'AI verification running…'}</span>
          </span>
        </motion.div>

        <div className="flex flex-wrap items-start gap-4">
          <Reveal index={1} className="col g12 min-w-0 flex-[1_1_250px] lg:max-w-[300px]">
            <div className="card p16 col g12">
              <div className="row g12"><span className="icbox icbox-l" style={{ background: 'var(--sage)', color: 'var(--forest)', fontWeight: 800 }}>RU</span><div className="col"><span className="h3">Rahim Uddin</span><span className="t-xs muted">Shibpur · Fenarbak, Jamalganj</span></div></div>
              <dl className="col m-0">{INFO.map(([k, v, cls]) => <div key={k} className="row between g8 bb" style={{ padding: '8px 0' }}><dt className="t-xs muted">{k}</dt><dd className={`t-sm w7 m-0 ${cls ?? ''}`} style={{ textAlign: 'right' }}>{v}</dd></div>)}</dl>
            </div>
            <div className="card p16 col g10">
              <span className="label">Crop-stage record</span>
              <div className="grid2 g6">
                {STAGE_IMGS.map((img, i) => (
                  <button key={i} type="button" className="col g4 rel" aria-pressed={base === i} aria-label={`Use ${TL_LABELS[i]} photo as baseline`} onClick={() => setBase(i)} style={{ textAlign: 'left' }}>
                    <AiImage img={img} tag="compact" style={{ height: 70, borderRadius: 10, outline: base === i ? '3px solid #1F4D3A' : '0 solid transparent', outlineOffset: 2 }} />
                    <span className="t-xs w6">{TL_LABELS[i]}</span><span className="t-xs faint">{TL_DATES[i].replace(' 2027', '')}</span>
                  </button>
                ))}
              </div>
              <span className="t-xs faint">Select a stage to use it as the baseline in the comparison.</span>
            </div>
          </Reveal>

          <Reveal index={2} className="col g12 min-w-0 flex-[999_1_440px]">
            <div className="card p16 col g12">
              <div className="row between wrap g8"><div className="col"><h2 className="h3">Visual evidence</h2><span className="t-xs faint">Same marker-stick position · drag or swipe to compare</span></div><span className="badge b-green" style={{ height: 28 }}><Icon name="check-circle" />Same-plot verified · 0.88 similarity</span></div>
              <BeforeAfter value={cmp} onChange={setCmp} base={STAGE_IMGS[base]} baseLabel={`${TL_LABELS[base]} · ${TL_DATES[base].replace(' 2027', '')}`} />
              <div className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(140px,1fr))]">
                {META.map(([ic, k, v]) => <div key={k} className="col tint r-s" style={{ padding: '8px 10px' }}><span className="t-xs muted row g4"><Icon name={ic} size="xs" />{k}</span><span className="t-sm w7">{v}</span></div>)}
              </div>
            </div>
            <SatelliteLayers />
          </Reveal>

          <Reveal index={3} className="min-w-0 flex-[1_1_330px] lg:max-w-[400px]"><AiPipeline /></Reveal>
        </div>

        <DecisionPanel />
      </div>
    </div>
  );
}
