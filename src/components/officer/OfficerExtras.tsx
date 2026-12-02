'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { LockedState } from '@/components/shared/LockedState';
import { OFFICER, REMINDERS } from '@/data/farmers';
import { alertsFor, gate } from '@/lib/pages';
import { insuranceFor, loanNum } from '@/lib/officer';
import { tk } from '@/lib/format';
import { useDemo } from '@/store/demo';

const wrap = 'mx-auto w-full max-w-[920px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6';
const row = (k: string, v: string) => <div key={k} className="row between g12 bb" style={{ padding: '11px 14px' }}><dt className="t-sm muted">{k}</dt><dd className="t-sm w7 m-0" style={{ textAlign: 'right' }}>{v}</dd></div>;

const SEEDED: Record<string, { name: string; ini: string; place: string; plot: string; policy: string; loan: number; phone: string; photos: number; status: string }> = {
  shafiq: { name: 'Shafiq Mia', ini: 'SM', place: 'Uttar Beheli, Beheli', plot: 'PLT-SUN-JML-0402-A', policy: 'KVB-POL-B27-00402', loan: 18000, phone: '01711-000402', photos: 2, status: 'Flowering photo due' },
  rokeya: { name: 'Rokeya Begum', ini: 'RB', place: 'Shibpur, Fenarbak', plot: 'PLT-SUN-JML-0398-A', policy: 'KVB-POL-B27-00398B', loan: 24000, phone: '01711-000398', photos: 3, status: 'On track' },
  kamal: { name: 'Kamal Hossain', ini: 'KH', place: 'Balijuri, Tahirpur', plot: 'PLT-SUN-THR-0317-B', policy: 'KVB-POL-B27-00317', loan: 28000, phone: '01711-000317', photos: 4, status: 'On track' },
};

export function FarmerProfile({ id }: { id: string }) {
  const router = useRouter();
  const { stage, reg, plot, openCapture } = useDemo();
  const p = id === 'rahim'
    ? { name: 'Rahim Uddin', ini: 'RU', place: 'Shibpur, Fenarbak, Jamalganj', plot: 'PLT-SUN-JML-0417-A', policy: 'KVB-POL-B27-00417', loan: 25000, phone: '01711-000417', photos: 4, status: stage === 'none' ? 'Claim to file' : 'Claim in progress' }
    : id === 'jahanara' ? (reg.done ? { name: reg.name, ini: 'JB', place: `${reg.village}, ${reg.union}, ${reg.upazila}`, plot: 'PLT-SUN-JML-0431-A', policy: 'KVB-POL-B27-00431', loan: loanNum(reg.loan), phone: reg.phone, photos: 0, status: plot.saved ? 'Baseline photo due' : 'Plot boundary needed' } : null)
      : SEEDED[id] ?? null;
  if (!p) return <LockedState title="Farmer not enrolled yet" reason="This farmer appears here once the registration is saved." href="/officer/register/" cta="Register a farmer" />;
  return (
    <div className={wrap}>
      <PageHeader desktopOnly kicker="Farmer profile" title={p.name} sub={`${p.place} · ${p.plot}`} />
      <div className="col g14 lg:mt-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <Reveal className="card p16 col g12">
          <div className="col g12">
            <div className="row g12"><span className="icbox icbox-l" style={{ background: 'var(--sage)', color: 'var(--forest)', fontWeight: 800 }}>{p.ini}</span><div className="col"><h1 className="h3">{p.name}</h1><span className="t-xs muted">{p.place}</span></div></div>
            <dl className="card ovh m-0">{[row('Policy ID', p.policy), row('Plot', p.plot), row('Mobile / bKash', p.phone), row('Crop loan', tk(p.loan)), row('Sum insured (illustrative)', tk(insuranceFor(p.loan).sumInsured)), row('Photos on record', `${p.photos} of 4`), row('Status', p.status)]}</dl>
          </div>
        </Reveal>
        <Reveal index={1} className="col g10">
          <div className="col g10">
            <Link href="/officer/timeline/" className="btn btn-lg btn-outline"><Icon name="timeline" />Open photo timeline</Link>
            <button type="button" className="btn btn-lg btn-primary" onClick={() => { openCapture(p.photos === 0 ? 'transplanting' : null, 'timeline'); router.push('/officer/capture/'); }}><Icon name="camera" />Capture crop photo</button>
            {id === 'rahim' && <Link href="/officer/claim/" className="btn btn-lg btn-amber"><Icon name="file-plus" />{stage === 'none' ? 'File damage claim' : 'View claim status'}</Link>}
            {id === 'jahanara' && <Link href="/officer/plot/" className="btn btn-lg btn-outline"><Icon name="map" />Register plot boundary</Link>}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export function RegSuccess() {
  const { reg, online } = useDemo();
  if (!reg.done) return <LockedState title="No enrolment to confirm" reason="Complete the three registration steps to get the policy certificate." href="/officer/register/" cta="Register a farmer" />;
  const loan = loanNum(reg.loan);
  const ins = insuranceFor(loan);
  return (
    <div className={wrap}>
      <PageHeader desktopOnly kicker="Enrolment complete" title="Policy certificate" />
      <div className="col g14 lg:mt-4 lg:max-w-xl">
        <Reveal className="card p20 col g12" >
          <div className="col g12">
            <div className="row g10"><span className="icbox icbox-l" style={{ background: 'var(--leaf-50)', color: 'var(--leaf-t)' }}><Icon name="check-circle" size="l" /></span><div className="col"><h1 className="h2">{reg.name} is enrolled</h1><span className="t-xs muted">{online ? 'Synced to the insurer and the MFI.' : 'Saved on this phone — it will sync when online.'}</span></div></div>
            <dl className="card ovh m-0">{[row('Policy ID', 'KVB-POL-B27-00431'), row('MFI loan reference', 'HU-JML-AG-25-1203'), row('Crop · season', 'Boro rice · Boro 2027'), row('MFI / branch', reg.mfi), row('Crop loan', tk(loan)), row('Sum insured (illustrative)', tk(ins.sumInsured)), row('Premium, inside the loan', tk(ins.premium)), row('Policy period', '1 Jan – 31 May 2027')]}</dl>
            <div className="row start g10 tint-sky r-m" style={{ padding: '12px 14px' }}><Icon name="info" className="c-sky" /><span className="t-sm">Next: walk the field boundary with the farmer and fix a marker stick. The baseline photo is due within 7 days.</span></div>
            <Link href="/officer/plot/" className="btn btn-lg btn-primary"><Icon name="map" />Register plot boundary</Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export function Revisit() {
  const router = useRouter();
  const { stage, decided, openCapture } = useDemo();
  const g = gate('officer-revisit', stage);
  if (g.state === 'locked') return <LockedState title="No re-visit requested" reason={g.reason} href="/officer/" cta="Back to home" />;
  const reason = decided || 'Request a field re-visit';
  return (
    <div className={wrap}>
      <PageHeader desktopOnly kicker="Requested by the insurer" title="Plot re-visit" />
      <div className="col g14 lg:mt-4 lg:max-w-2xl">
        <div className="r-l col g10 in tint-amber" style={{ padding: 18, background: '#FCF1D8', border: '1px solid #EBCB85' }} role="status">
          <div className="col g10"><span className="row g8 t-sm w7 c-amber"><Icon name="user" />Human assessor · CLM-B27-0093</span><h1 className="h2">Rahim Uddin · PLT-SUN-JML-0417-A</h1><p className="t-sm">The claim was sent for human review. Reason given: <b>{reason}</b>.</p></div>
        </div>
        <ol className="card p16 col g10">
          {['Stand at marker stick KVB 0417 and take a fresh damage photo.', 'Note the water level and which part of the plot is lodged.', 'Confirm the photo passes the quality gate, then sync.'].map((s, i) => <li key={s} className="row start g10"><span className="icbox icbox-s tint c-forest" style={{ borderRadius: 99, fontWeight: 800 }}>{i + 1}</span><span className="t-sm">{s}</span></li>)}
        </ol>
        <button type="button" className="btn btn-lg btn-primary" onClick={() => { openCapture('damage', 'revisit'); router.push('/officer/capture/'); }}><Icon name="camera" />Capture re-visit photo</button>
        <p className="t-xs faint">The claim stays with the human assessor until they decide; taking a photo does not change its status.</p>
      </div>
    </div>
  );
}

export function Alerts() {
  const { stage, online, queue } = useDemo();
  const items = alertsFor(stage, online, queue.length);
  return (
    <div className={wrap}>
      <PageHeader desktopOnly kicker="Notifications" title="Alerts" sub="Flood alerts, photo reminders and sync notices" />
      <ul className="col g10 lg:mt-4">
        {items.map((a, i) => (
          <Reveal as="li" key={a.title} index={i}>
            <Link href={a.title.includes('re-visit') ? '/officer/revisit/' : a.title.includes('waiting') ? '/officer/sync/' : '/officer/'} className="card row start g12" style={{ padding: 14 }}>
              <span className={`icbox ${a.tint}`}><Icon name={a.icon} /></span>
              <span className="col grow g2"><span className="t-md w7">{a.title}</span><span className="t-sm muted">{a.text}</span></span>
              <span className="t-xs faint">{a.time}</span>
            </Link>
          </Reveal>
        ))}
      </ul>
      <p className="label mt-6">Upcoming reminders</p>
      <ul className="row g8 wrap mt-2">{REMINDERS.map((r) => <li key={r.name} className="card-s col g4" style={{ padding: '10px 12px', minWidth: 150, background: '#fff' }}><span className={`t-xs w7 ${r.cls}`}>{r.when}</span><span className="t-sm w6">{r.name}</span><span className="t-xs faint">{r.stage}</span></li>)}</ul>
    </div>
  );
}

export function Profile() {
  const { online, queue, lastSync, pushToast } = useDemo();
  return (
    <div className={wrap}>
      <PageHeader desktopOnly kicker="Field Officer" title="Profile" />
      <div className="col g14 lg:mt-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <Reveal className="card p16 col g12">
          <div className="col g12">
            <div className="row g12"><span className="icbox icbox-l" style={{ background: 'var(--sage)', color: 'var(--forest)', fontWeight: 800 }}>NA</span><div className="col"><h1 className="h3">{OFFICER.name}</h1><span className="t-xs muted">Field Officer · {OFFICER.area}</span></div></div>
            <dl className="card ovh m-0">{[row('Phone', OFFICER.phone), row('Device', OFFICER.device), row('Connection', online ? 'Online' : 'Offline (simulated)'), row('Waiting to sync', `${queue.length} items`), row('Last sync', `${lastSync} today`)]}</dl>
          </div>
        </Reveal>
        <Reveal index={1} className="col g10">
          <div className="col g10">
            <Link href="/officer/sync/" className="btn btn-lg btn-outline"><Icon name="cloud-up" />Open sync queue</Link>
            <button type="button" className="btn btn-lg btn-outline" onClick={() => pushToast('Demo: help line is not connected. Ask your supervisor.', 'ok')}><Icon name="phone" />Help line</button>
            <p className="t-xs faint">There is no sign-in in this demo, so there is nothing to log out of.</p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
