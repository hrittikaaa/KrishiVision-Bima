'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { CAMERA_STAGES } from '@/data/farmers';
import { IMG, AI_LABEL, type Img } from '@/data/images';
import { captureChecks } from '@/lib/officer';
import { useMotionOK } from '@/lib/useMotionOK';
import { useDemo } from '@/store/demo';

const STAGE_IMG: Record<string, Img> = { transplanting: IMG.t1, tillering: IMG.t2, flowering: IMG.t3, preharvest: IMG.t4, damage: IMG.flood };
const BACK: Record<string, string> = { home: '/officer/', claim: '/officer/claim/', plot: '/officer/plot/', timeline: '/officer/timeline/', revisit: '/officer/revisit/', capture: '/officer/' };
const LIVE5 = [['Sharp', 'focus'], ['Light', 'sun'], ['Field', 'image'], ['Marker', 'flag'], ['GPS', 'pin']] as const;

export function Camera() {
  const router = useRouter();
  const ok = useMotionOK();
  const { cap, online, patch, shoot, usePhoto } = useDemo();
  const cur = CAMERA_STAGES.find((s) => s.id === cap.stage) ?? CAMERA_STAGES[4];
  const img = STAGE_IMG[cur.id];
  const fail = cap.st === 'fail';
  const pass = cap.st === 'pass';
  const live = cap.st === 'live';
  const analyzing = cap.st === 'analyzing';
  const result = fail || pass;
  const stick = fail ? '#FFB4A6' : '#FFE14D';
  const back = BACK[cap.from] ?? '/officer/';
  const setCap = (p: Partial<typeof cap>) => patch({ cap: { ...cap, ...p } });
  const checks = result ? captureChecks(fail ? 'fail' : 'pass') : [];

  const use = () => {
    usePhoto(cur.label);
    router.push(cap.from === 'revisit' ? '/officer/revisit/' : cap.stage === 'damage' ? '/officer/claim/' : '/officer/timeline/');
  };

  const ResultCard = result && (
    <div className="col g10 in" style={{ padding: '12px 12px 16px', background: '#fff', color: 'var(--ink)', borderRadius: 22 }} role="status">
      <div className="row g10 r-m" style={{ padding: '10px 12px', background: fail ? 'var(--coral-50)' : 'var(--leaf-50)', color: fail ? 'var(--coral-t)' : 'var(--leaf-t)' }}>
        <Icon name={fail ? 'x-circle' : 'check-circle'} />
        <span className="t-sm"><b>{fail ? 'Photo Quality: Failed' : 'Photo Quality: Passed'}</b>{fail ? ' — Image is too blurry. Please retake. Hold the phone steady with both elbows in.' : ' — all five checks met.'}</span>
      </div>
      <ul className="col">
        {checks.map((c) => (
          <li key={c.label} className="row g10" style={{ padding: '6px 2px' }}>
            <Icon name={c.ok ? 'check-circle' : c.warn ? 'alert' : 'x-circle'} size="s" className={c.ok ? 'c-leaf' : c.warn ? 'c-amber' : 'c-coral'} />
            <span className="t-sm grow">{c.label}</span>
            <span className={`t-xs w7 ${c.ok ? 'c-leaf' : c.warn ? 'c-amber' : 'c-coral'}`}>{c.val}</span>
          </li>
        ))}
      </ul>
      <div className="row g10">
        <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setCap({ st: 'live', blur: false })}><Icon name="camera" />Retake</button>
        {pass && <button type="button" className="btn btn-primary" style={{ flex: 2 }} onClick={use}><Icon name="check" />{cap.stage === 'damage' ? 'Use photo for claim' : 'Save stage photo'}</button>}
      </div>
      {pass && !online && <p className="t-xs faint">Offline: the photo is saved on this phone and uploads when you reconnect.</p>}
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] min-h-[600px] flex-col bg-[#0B1410] text-white lg:flex-row lg:gap-5 lg:p-5">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="row between" style={{ padding: '12px 12px 8px' }}>
          <Link href={back} className="icon-btn" aria-label="Close camera" style={{ color: '#fff' }}><Icon name="x" /></Link>
          <div className="col" style={{ alignItems: 'center' }}><span className="t-xs" style={{ opacity: 0.8 }}>Rahim Uddin · PLT-SUN-JML-0417-A</span><h1 className="t-sm w7">{cur.label} photo</h1></div>
          <span className="badge" style={{ background: 'rgba(126,203,143,0.18)', color: '#9EEBB0' }}><Icon name="pin" />In plot</span>
        </div>
        <div className="row g6" style={{ padding: '0 12px 10px', overflowX: 'auto', scrollbarWidth: 'none' }} role="group" aria-label="Photo stage">
          {CAMERA_STAGES.map((c) => <button key={c.id} type="button" className={`dchip ${cap.stage === c.id ? 'on' : ''}`} aria-pressed={cap.stage === c.id} onClick={() => setCap({ stage: c.id, st: 'live' })}><Icon name={c.icon} size="xs" />{c.label}</button>)}
        </div>

        <motion.div
          className="cam-view rel min-h-0 flex-1 overflow-hidden"
          style={{ margin: '0 8px', borderRadius: 20 }}
          animate={ok && fail ? { x: [0, -9, 9, -6, 6, -2, 0] } : { x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <img src={img.src} alt={img.alt} className="absolute inset-0 h-full w-full object-cover" style={{ transition: 'filter .3s', ...(fail ? { filter: 'blur(5px) saturate(0.9)', transform: 'scale(1.04)' } : {}) }} draggable={false} />
          {cap.ghost && live && cap.stage !== 'preharvest' && <img src={IMG.t4.src} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.26, mixBlendMode: 'screen' }} />}
          <svg viewBox="0 0 960 720" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
            <g stroke="rgba(255,255,255,0.35)" strokeWidth={2}><line x1={320} y1={0} x2={320} y2={720} /><line x1={640} y1={0} x2={640} y2={720} /><line x1={0} y1={240} x2={960} y2={240} /><line x1={0} y1={480} x2={960} y2={480} /></g>
            <line x1={0} y1={244} x2={960} y2={244} stroke="#9EEBB0" strokeWidth={3} strokeDasharray="14 10" />
            <rect x={548} y={118} width={84} height={290} rx={10} fill="none" stroke={stick} strokeWidth={4} strokeDasharray="12 8" />
            {fail && <rect x={150} y={300} width={660} height={330} rx={16} fill="rgba(217,97,76,0.16)" stroke="#FF8A73" strokeWidth={5} strokeDasharray="18 10" />}
          </svg>
          <span className="t-xs w7 abs" style={{ left: '50%', top: '9%', transform: 'translateX(8%)', color: stick, textShadow: '0 1px 3px rgba(0,0,0,0.7)' }}>Marker stick</span>
          <span className="t-xs w6 abs" style={{ left: 10, top: '31%', color: '#9EEBB0', textShadow: '0 1px 3px rgba(0,0,0,0.7)' }}>Horizon guide</span>
          <span className="ai-tag" style={{ left: 'auto', right: 10, bottom: 10 }}>{AI_LABEL}</span>

          <div className="glass-dark col g2 abs" style={{ left: 10, top: 10, padding: '8px 10px', borderRadius: 12 }}>
            <span className="row g6 t-xs w6"><Icon name="pin" size="xs" />24.9806° N, 91.2213° E · ±3 m</span>
            <span className="row g6 t-xs" style={{ opacity: 0.9 }}><Icon name="clock" size="xs" />12 Apr 2027 · 09:42:17</span>
          </div>

          {live && (
            <div className="glass-dark row g10 abs" style={{ left: '50%', bottom: 12, transform: 'translateX(-50%)', padding: '8px 12px', borderRadius: 999, whiteSpace: 'nowrap' }}>
              <span className="rel" style={{ width: 44, height: 14, borderRadius: 99, background: 'rgba(255,255,255,0.18)' }}><span className="abs" style={{ top: 2, left: 17, width: 10, height: 10, borderRadius: 99, background: '#9EEBB0' }} /></span>
              <span className="t-xs w7">Aligned with baseline · 96%</span><span className="t-xs" style={{ opacity: 0.8 }}>tilt 1.2°</span>
            </div>
          )}

          {analyzing && (
            <>
              <div className="abs" style={{ inset: 0, background: 'rgba(11,20,16,0.35)' }} />
              {ok && <div className="scan-line" />}
              <div className="flash" />
              <div className="glass-dark row g8 abs" style={{ left: '50%', top: '50%', transform: 'translate(-50%,-50%)', padding: '10px 16px', borderRadius: 999, whiteSpace: 'nowrap' }} role="status">
                <Icon name="refresh" size="s" className="spin" /><span className="t-sm w7">Checking photo quality on device…</span>
              </div>
            </>
          )}
          {fail && <div className="row g6 t-xs w7 abs" style={{ left: '18%', top: '40%', padding: '6px 10px', borderRadius: 10, background: '#B13A26', color: '#fff' }}><Icon name="focus" size="xs" />Blur detected in this area</div>}
        </motion.div>

        {live && (
          <div className="col g12" style={{ padding: '12px 12px 18px' }}>
            <ul className="row between g4" aria-label="Live photo checks">
              {LIVE5.map(([l, ic]) => <li key={l} className="col g4" style={{ alignItems: 'center', flex: 1 }}><span style={{ color: '#9EEBB0' }}><Icon name={ic} size="s" /></span><span style={{ fontSize: 11, opacity: 0.9 }}>{l}</span></li>)}
            </ul>
            <div className="row between" style={{ padding: '0 8px' }}>
              <button type="button" className="col g4" onClick={() => setCap({ ghost: !cap.ghost })} aria-pressed={cap.ghost} style={{ alignItems: 'center', width: 72, minHeight: 44 }}><Icon name="eye" /><span style={{ fontSize: 11 }}>Ghost {cap.ghost ? 'on' : 'off'}</span></button>
              <button type="button" onClick={shoot} aria-label="Capture photo" style={{ width: 78, height: 78, borderRadius: 99, border: '5px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ width: 60, height: 60, borderRadius: 99, background: '#fff', display: 'block' }} /></button>
              <button type="button" className="col g4" onClick={() => setCap({ blur: !cap.blur })} aria-pressed={cap.blur} style={{ alignItems: 'center', width: 72, minHeight: 44, color: cap.blur ? '#FFB4A6' : 'rgba(255,255,255,0.85)' }}><Icon name="focus" /><span style={{ fontSize: 11 }}>Shaky {cap.blur ? 'on' : 'off'}</span></button>
            </div>
          </div>
        )}
        {result && <div className="lg:hidden" style={{ margin: '10px 8px 8px' }}>{ResultCard}</div>}
      </div>

      <aside className="hidden w-[380px] flex-none lg:flex lg:flex-col lg:gap-4" aria-label="Photo quality">
        {result ? ResultCard : (
          <div className="glass-dark col g10 r-l" style={{ padding: 18 }}>
            <h2 className="h3">Quality gate</h2>
            <p className="t-sm" style={{ opacity: 0.9 }}>Every photo is checked on the phone before it can be used: sharpness, lighting, field visibility, marker stick and GPS inside the plot.</p>
            <ul className="col g8">
              {LIVE5.map(([l, ic]) => <li key={l} className="row g10 t-sm"><span style={{ color: '#9EEBB0' }}><Icon name={ic} size="s" /></span>{l}</li>)}
            </ul>
            <p className="t-xs" style={{ opacity: 0.8 }}>Tip: use “Shaky on” to see the blur check fail, then retake.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
