'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/shell/PageHeader';
import { insuranceFor, loanNum, regSummary } from '@/lib/officer';
import { tk } from '@/lib/format';
import { useDemo } from '@/store/demo';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => <label className="field"><span>{label}</span>{children}</label>;

export function RegisterWizard() {
  const router = useRouter();
  const { reg, online, patch, enrol } = useDemo();
  const set = (k: keyof typeof reg, v: string) => patch({ reg: { ...reg, [k]: v } });
  const loan = loanNum(reg.loan);
  const ins = insuranceFor(loan);
  const stepN = reg.done ? 4 : reg.step;
  const back = () => (reg.step > 1 ? patch({ reg: { ...reg, step: reg.step - 1 } }) : router.push('/officer/'));
  const next = () => (reg.step < 3 ? patch({ reg: { ...reg, step: reg.step + 1 } }) : enrol());

  const insuranceCard = (
    <div className="card p16 col g10" style={{ background: 'linear-gradient(160deg,#F1F7F1,#fff)' }}>
      <div className="row between"><span className="label c-forest">Bundled crop insurance</span><span className="badge b-amber">Illustrative rates</span></div>
      <div className="grid2 g10">
        <div className="col"><span className="t-xs muted">Sum insured</span><span className="h3 num">{tk(ins.sumInsured)}</span></div>
        <div className="col"><span className="t-xs muted">Premium (in loan)</span><span className="h3 num">{tk(ins.premium)}</span></div>
      </div>
      <div className="divider" />
      <div className="col g6 t-xs muted">
        <span className="row g6"><Icon name="file-text" size="xs" />Policy: Boro area-yield plus picture-verified damage cover</span>
        <span className="row g6"><Icon name="waves" size="xs" />Covers flood, flash flood, hail, storm lodging, visible pest damage</span>
        <span className="row g6"><Icon name="repay" size="xs" />Payout settles the loan first; any balance goes to bKash</span>
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6">
      <PageHeader desktopOnly kicker={`Step ${Math.min(3, reg.step)} of 3`} title="Register farmer" />
      <div className="col g16 lg:mt-4">
        <ol className="row g8" aria-label="Registration progress">
          {['Farmer', 'Crop & loan', 'Review'].map((l, i) => (
            <li key={l} className="col g6 grow" aria-current={stepN === i + 1 ? 'step' : undefined}>
              <div className="bar bar-s"><i style={stepN > i ? { width: '100%' } : { width: '0%', animation: 'none' }} /></div>
              <span className={`t-xs w7 ${stepN === i + 1 ? 'c-forest' : 'faint'}`}>{i + 1}. {l}</span>
            </li>
          ))}
        </ol>

        {!reg.done && reg.step === 1 && (
          <div className="col g14 in lg:max-w-xl">
            <div className="col g4"><h2 className="h2">Farmer information</h2><p className="t-sm muted">Ask the farmer to show their NID card. Fields marked as required must be filled.</p></div>
            <Field label="Farmer's full name"><input className="input" value={reg.name} onChange={(e) => set('name', e.target.value)} autoComplete="off" /></Field>
            <Field label="Mobile number (also bKash)"><input className="input mono" inputMode="tel" value={reg.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label="Village"><input className="input" value={reg.village} onChange={(e) => set('village', e.target.value)} /></Field>
            <div className="grid2 g10">
              <Field label="Union"><select className="input" value={reg.union} onChange={(e) => set('union', e.target.value)}>{['Fenarbak', 'Beheli', 'Sachna Bazar', 'Bhimkhali', 'Jamalganj Sadar'].map((o) => <option key={o}>{o}</option>)}</select></Field>
              <Field label="Upazila"><select className="input" value={reg.upazila} onChange={(e) => set('upazila', e.target.value)}>{['Jamalganj', 'Tahirpur', 'Dharmapasha'].map((o) => <option key={o}>{o}</option>)}</select></Field>
            </div>
            <Field label="District"><select className="input" value={reg.district} onChange={(e) => set('district', e.target.value)}>{['Sunamganj', 'Netrokona', 'Kishoreganj'].map((o) => <option key={o}>{o}</option>)}</select></Field>
          </div>
        )}

        {!reg.done && reg.step === 2 && (
          <div className="col g14 in lg:grid lg:grid-cols-2 lg:gap-6">
            <div className="col g14">
              <div className="col g4"><h2 className="h2">Crop &amp; loan</h2><p className="t-sm muted">Insurance is bundled with the crop loan. The premium is included in the loan.</p></div>
              <div className="grid2 g10">
                <div className="field"><span>Crop</span><div className="input input-ro row g8"><Icon name="sprout" size="s" className="c-leaf" />Boro rice</div></div>
                <div className="field"><span>Season</span><div className="input input-ro row">Boro 2027</div></div>
              </div>
              <Field label="MFI / branch"><select className="input" value={reg.mfi} onChange={(e) => set('mfi', e.target.value)}>{['Haor Unnayan Sangstha · Jamalganj', 'Haor Unnayan Sangstha · Tahirpur'].map((o) => <option key={o}>{o}</option>)}</select></Field>
              <Field label="Crop loan amount (Tk)"><input className="input num" inputMode="numeric" value={reg.loan} onChange={(e) => set('loan', e.target.value)} /></Field>
            </div>
            {insuranceCard}
          </div>
        )}

        {!reg.done && reg.step === 3 && (
          <div className="col g14 in lg:max-w-2xl">
            <div className="col g4"><h2 className="h2">Review &amp; enrol</h2><p className="t-sm muted">Read this summary to the farmer before saving.</p></div>
            <dl className="card ovh m-0">
              {regSummary(reg).map((r) => (
                <div key={r.k} className="row between g12 bb" style={{ padding: '12px 14px' }}><dt className="t-sm muted">{r.k}</dt><dd className="t-sm w7 m-0" style={{ textAlign: 'right' }}>{r.v}</dd></div>
              ))}
            </dl>
            <div className="row start g10 tint-sky r-m" style={{ padding: '12px 14px' }}>
              <Icon name="info" className="c-sky" /><span className="t-sm">Next: walk the field boundary with the farmer and fix a marker stick for crop photos.</span>
            </div>
          </div>
        )}

        {reg.done && (
          <div className="card p20 col g12 in lg:max-w-xl" style={{ alignItems: 'center', textAlign: 'center' }}>
            <span className="icbox icbox-l" style={{ background: 'var(--leaf-50)', color: 'var(--leaf-t)' }}><Icon name="check-circle" size="l" /></span>
            <h2 className="h2">{reg.name} is enrolled</h2>
            <p className="t-sm muted">Policy <span className="mono">KVB-POL-B27-00431</span> is bundled with loan <span className="mono">HU-JML-AG-25-1203</span>. {online ? 'Synced to the insurer and the MFI.' : 'Saved on this phone — it will sync when online.'}</p>
            <Link href="/officer/plot/" className="btn btn-primary btn-block"><Icon name="map" />Register plot boundary</Link>
            <Link href="/officer/register/success/" className="btn btn-outline btn-block"><Icon name="file-text" />View policy certificate</Link>
          </div>
        )}

        {!reg.done && (
          <div className="row g10 lg:max-w-xl" style={{ marginTop: 4 }}>
            <button type="button" className="btn btn-lg btn-outline" onClick={back} style={{ flex: 1 }}>Back</button>
            <button type="button" className="btn btn-lg btn-primary" onClick={next} style={{ flex: 2 }}>{reg.step === 3 ? 'Save & enrol' : 'Continue'}<Icon name="arrow-r" /></button>
          </div>
        )}
      </div>
    </div>
  );
}
