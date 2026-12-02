'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon, type IconName } from '@/components/ui/Icon';
import { AiImage } from '@/components/ui/AiImage';
import { PageHeader } from '@/components/shell/PageHeader';
import { CLAIM_TYPES } from '@/data/farmers';
import { IMG } from '@/data/images';
import { claimSteps, type StepState } from '@/lib/officer';
import { useDemo } from '@/store/demo';

const FOREST = { background: 'linear-gradient(150deg,#22573F,#163A2C)', color: '#fff' };
const AMBER = { background: '#FCF1D8', color: '#14202B', border: '1px solid #EBCB85' };
const CORAL = { background: '#FBE7E2', color: '#14202B', border: '1px solid #F0BFB3' };
const NODE: Record<StepState, { bg: string; fg: string; icon: IconName; cls: string }> = {
  done: { bg: 'var(--leaf-50)', fg: 'var(--leaf-t)', icon: 'check', cls: 'c-leaf' },
  run: { bg: 'var(--sky-50)', fg: 'var(--sky-t)', icon: 'refresh', cls: 'c-sky' },
  wait: { bg: '#EEEEE8', fg: 'var(--ink-3)', icon: 'clock', cls: 'faint' },
  sync: { bg: 'var(--amber-50)', fg: 'var(--amber-t)', icon: 'wifi-off', cls: 'c-amber' },
  rej: { bg: 'var(--coral-50)', fg: 'var(--coral-t)', icon: 'x', cls: 'c-coral' },
};

export function ClaimPage() {
  const stage = useDemo((s) => s.stage);
  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6">
      <PageHeader desktopOnly kicker="Boro 2027" title={stage === 'none' ? 'File damage claim' : 'Claim status'} />
      <div className="lg:mt-4">{stage === 'none' ? <ClaimForm /> : <ClaimStatus />}</div>
    </div>
  );
}

function ClaimForm() {
  const router = useRouter();
  const { cf, online, patch, submitClaim, openCapture } = useDemo();
  const addPhoto = () => { openCapture('damage', 'claim'); router.push('/officer/capture/'); };
  const hint = cf.photos < 1 ? 'Add at least one fresh damage photo to submit.' : online ? 'Submitting sends the claim for AI verification. The insurer makes the final decision.' : 'You are offline: the claim is queued on this phone and is NOT sent to the insurer until it syncs.';
  return (
    <div className="col g16 in lg:grid lg:grid-cols-2 lg:gap-6">
      <div className="col g16">
        <div className="row start g10 tint-amber r-m" style={{ padding: '12px 14px' }}>
          <Icon name="clock" className="c-amber" />
          <span className="t-sm"><b>Capture damage photos within 72 hours</b> of the event. Flash flood reported 11 Apr, 12:30 — <b className="c-amber">50 h remaining</b>.</span>
        </div>
        <div className="col g8">
          <span className="label">1 · Affected plot</span>
          <div className="card row g12" style={{ padding: 12, border: '2px solid var(--forest)', boxShadow: '0 0 0 4px rgba(31,77,58,0.08)' }}>
            <AiImage img={IMG.t4} tag="compact" style={{ width: 64, height: 52, borderRadius: 10, flex: 'none' }} />
            <span className="col grow"><span className="t-sm w7">Rahim Uddin · Boro rice</span><span className="t-xs muted mono">PLT-SUN-JML-0417-A · 0.71 acre</span><span className="t-xs c-leaf w6">4 of 4 stage photos on record</span></span>
            <Icon name="check-circle" className="c-forest" />
          </div>
        </div>
        <div className="col g8">
          <span className="label">2 · Disaster type</span>
          <div className="row g8 wrap">
            {CLAIM_TYPES.map(([label, icon]) => (
              <button key={label} type="button" className={`chip ${cf.type === label ? 'on' : ''}`} aria-pressed={cf.type === label} onClick={() => patch({ cf: { ...cf, type: label } })}><Icon name={icon} size="s" />{label}</button>
            ))}
          </div>
        </div>
        <label className="field"><span className="label" style={{ color: 'var(--ink-3)' }}>3 · Disaster date</span><input className="input" type="date" value={cf.date} onChange={(e) => patch({ cf: { ...cf, date: e.target.value } })} /></label>
      </div>
      <div className="col g16">
        <div className="col g8">
          <div className="row between"><span className="label">4 · Fresh damage photos</span><span className="t-xs faint">{cf.photos} of 2 added</span></div>
          <div className="grid2 g10">
            {[0, 1].map((i) => (
              <div key={i} className="rel r-m ovh" style={{ height: 110 }}>
                {cf.photos > i ? (
                  <>
                    <AiImage img={IMG.flood} className="h100" tag="compact" imgStyle={{ objectPosition: i === 0 ? '50% 60%' : '25% 75%' }} style={{ height: '100%' }} />
                    <span className="badge b-green abs" style={{ right: 8, bottom: 8 }}><Icon name="check" />Quality passed</span>
                  </>
                ) : (
                  <button type="button" className="fill col center g6 w100 h100" onClick={addPhoto} style={{ border: '2px dashed var(--line-2)', borderRadius: 14, background: '#fff' }}>
                    <Icon name="camera" size="l" className="c-forest" /><span className="t-sm w7 c-forest">Capture photo</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
        <label className="field"><span className="label" style={{ color: 'var(--ink-3)' }}>5 · Damage description</span><textarea className="input" value={cf.desc} onChange={(e) => patch({ cf: { ...cf, desc: e.target.value } })} style={{ fontSize: 15 }} /></label>
        <button type="button" className="btn btn-lg btn-primary btn-block" onClick={submitClaim} disabled={cf.photos < 1}><Icon name="send" />{online ? 'Submit claim' : 'Save claim offline'}</button>
        <span className="t-xs faint" style={{ textAlign: 'center' }} role="status">{hint}</span>
      </div>
    </div>
  );
}

function ClaimStatus() {
  const { stage, vstep } = useDemo();
  const steps = claimSteps(stage, vstep);
  const hero = ({
    queued: { s: AMBER, ic: { background: '#fff', color: 'var(--amber-t)' }, icon: 'wifi-off', title: 'Saved on this phone — not yet submitted', text: 'No connection. The claim and its photos are queued and will be sent automatically when you are back online. It has not been verified or seen by the insurer yet.', id: 'Local draft · no claim ID yet' },
    verifying: { s: FOREST, ic: { background: 'rgba(255,255,255,0.16)', color: '#fff' }, icon: 'cpu', title: 'Claim Submitted — AI Verification in Progress', text: 'Received at 09:48. You can leave this screen; Rahim gets an SMS at each step.', id: 'CLM-B27-0093' },
    review: { s: FOREST, ic: { background: 'rgba(255,255,255,0.16)', color: '#fff' }, icon: 'check-circle', title: 'AI checks complete — with the insurer', text: 'All automated checks passed. An insurer reviewer makes the final decision.', id: 'CLM-B27-0093' },
    human: { s: AMBER, ic: { background: '#fff', color: 'var(--amber-t)' }, icon: 'user', title: 'Escalated to a human assessor', text: 'The insurer asked for a closer look. You may be asked to revisit the plot.', id: 'CLM-B27-0093' },
    approved: { s: FOREST, ic: { background: 'rgba(255,255,255,0.16)', color: '#fff' }, icon: 'check-circle', title: 'Claim approved by the insurer', text: "The MFI settles Rahim's loan first; any balance goes to his bKash.", id: 'CLM-B27-0093' },
    paid: { s: FOREST, ic: { background: 'rgba(255,255,255,0.16)', color: '#fff' }, icon: 'wallet', title: 'Claim settled', text: "Loan settled and Tk 3,750 sent to Rahim's bKash. He was notified by SMS.", id: 'CLM-B27-0093' },
    rejected: { s: CORAL, ic: { background: '#fff', color: 'var(--coral-t)' }, icon: 'x-circle', title: 'Claim not approved', text: 'The insurer rejected the claim. Rahim has been told why, in Bangla.', id: 'CLM-B27-0093' },
  } as const)[stage as 'queued'] ;
  const pill = { background: 'rgba(255,255,255,0.7)', color: 'var(--ink)' };
  return (
    <div className="col g14 in lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-6">
      <div className="r-l col g10" style={{ ...hero.s, padding: 20 }}>
        <span className="icbox icbox-l" style={hero.ic}><Icon name={hero.icon} size="l" /></span>
        <h2 className="h2">{hero.title}</h2>
        <p className="t-sm" style={{ opacity: 0.92 }}>{hero.text}</p>
        <div className="row g8 wrap"><span className="badge" style={pill}><span className="mono">{hero.id}</span></span><span className="badge" style={pill}>Rahim Uddin · Flash flood</span></div>
      </div>
      <div className="col g14">
        <div className="card p16 col">
          <span className="label" style={{ marginBottom: 10 }}>What happens next</span>
          <ol>
            {steps.map((t) => {
              const n = NODE[t.state];
              return (
                <li key={t.n} className="row start g12">
                  <span className="col" style={{ alignItems: 'center', width: 28, alignSelf: 'stretch' }}>
                    <span className="icbox" style={{ background: n.bg, color: n.fg, width: 28, height: 28, borderRadius: 99 }}><Icon name={n.icon} size={t.spinning ? 's' : 'xs'} className={t.spinning ? 'spin' : ''} /></span>
                    <span style={{ flex: 1, width: 2, background: 'var(--line)', margin: '4px 0' }} />
                  </span>
                  <span className="col g2 grow" style={{ paddingBottom: 14 }}>
                    <span className="row between"><span className="t-sm w7">{t.n}. {t.label}</span><span className={`t-xs w7 ${n.cls}`}>{t.stateLabel}</span></span>
                    <span className="t-xs muted">{t.sub}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        {stage === 'human' && <Link href="/officer/revisit/" className="btn btn-amber btn-block"><Icon name="user" />Open the re-visit task</Link>}
        <Link href="/officer/timeline/" className="btn btn-outline btn-block"><Icon name="timeline" />View plot photo timeline</Link>
      </div>
    </div>
  );
}
