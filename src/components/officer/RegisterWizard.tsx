'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/shell/PageHeader';
import { insuranceFor, loanNum, regSummary } from '@/lib/officer';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => <label className="field"><span>{label}</span>{children}</label>;

export function RegisterWizard() {
  const router = useRouter();
  const { reg, online, patch, enrol } = useDemo();
  const i18n = useI18n();
  const { t, f } = i18n;
  const set = (k: keyof typeof reg, v: string) => patch({ reg: { ...reg, [k]: v } });
  const loan = loanNum(reg.loan);
  const ins = insuranceFor(loan);
  const stepN = reg.done ? 4 : reg.step;
  const back = () => (reg.step > 1 ? patch({ reg: { ...reg, step: reg.step - 1 } }) : router.push('/officer/'));
  const next = () => (reg.step < 3 ? patch({ reg: { ...reg, step: reg.step + 1 } }) : enrol());

  const insuranceCard = (
    <div className="card p16 col g10" style={{ background: 'linear-gradient(160deg,#F1F7F1,#fff)' }}>
      <div className="row between"><span className="label c-forest">{t('Bundled crop insurance')}</span><span className="badge b-amber">{t('Illustrative rates')}</span></div>
      <div className="grid2 g10">
        <div className="col"><span className="t-xs muted">{t('Sum insured')}</span><span className="h3 num">{f.money(ins.sumInsured)}</span></div>
        <div className="col"><span className="t-xs muted">{t('Premium (in loan)')}</span><span className="h3 num">{f.money(ins.premium)}</span></div>
      </div>
      <div className="divider" />
      <div className="col g6 t-xs muted">
        <span className="row g6"><Icon name="file-text" size="xs" />{t('Policy: Boro area-yield plus picture-verified damage cover')}</span>
        <span className="row g6"><Icon name="waves" size="xs" />{t('Covers flood, flash flood, hail, storm lodging, visible pest damage')}</span>
        <span className="row g6"><Icon name="repay" size="xs" />{t('Payout settles the loan first; any balance goes to bKash')}</span>
      </div>
    </div>
  );

  return (
    <div className="page">
      <PageHeader desktopOnly kicker={t('Step {n} of 3', { n: f.d(Math.min(3, reg.step)) })} title={t('Register farmer')} />
      <div className="col g16 lg:mt-4">
        <ol className="row g8" aria-label={t('Registration progress')}>
          {['Farmer', 'Crop & loan', 'Review'].map((l, i) => (
            <li key={l} className="col g6 grow" aria-current={stepN === i + 1 ? 'step' : undefined}>
              <div className="bar bar-s"><i style={stepN > i ? { width: '100%' } : { width: '0%', animation: 'none' }} /></div>
              <span className={`t-xs w7 ${stepN === i + 1 ? 'c-forest' : 'faint'}`}>{f.d(i + 1)}. {t(l)}</span>
            </li>
          ))}
        </ol>

        {!reg.done && reg.step === 1 && (
          <div className="col g14 in lg:max-w-xl">
            <div className="col g4"><h2 className="h2">{t('Farmer information')}</h2><p className="t-sm muted">{t('Ask the farmer to show their NID card. Fields marked as required must be filled.')}</p></div>
            <Field label={t("Farmer's full name")}><input className="input" value={reg.name} onChange={(e) => set('name', e.target.value)} autoComplete="off" /></Field>
            <Field label={t('Mobile number (also bKash)')}><input className="input mono" inputMode="tel" value={reg.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
            <Field label={t('Village')}><input className="input" value={reg.village} onChange={(e) => set('village', e.target.value)} /></Field>
            <div className="grid2 g10">
              <Field label={t('Union')}><select className="input" value={reg.union} onChange={(e) => set('union', e.target.value)}>{['Fenarbak', 'Beheli', 'Sachna Bazar', 'Bhimkhali', 'Jamalganj Sadar'].map((o) => <option key={o} value={o}>{t(o)}</option>)}</select></Field>
              <Field label={t('Upazila')}><select className="input" value={reg.upazila} onChange={(e) => set('upazila', e.target.value)}>{['Jamalganj', 'Tahirpur', 'Dharmapasha'].map((o) => <option key={o} value={o}>{t(o)}</option>)}</select></Field>
            </div>
            <Field label={t('District')}><select className="input" value={reg.district} onChange={(e) => set('district', e.target.value)}>{['Sunamganj', 'Netrokona', 'Kishoreganj'].map((o) => <option key={o} value={o}>{t(o)}</option>)}</select></Field>
          </div>
        )}

        {!reg.done && reg.step === 2 && (
          <div className="col g14 in lg:grid lg:grid-cols-2 lg:gap-6">
            <div className="col g14">
              <div className="col g4"><h2 className="h2">{t('Crop & loan')}</h2><p className="t-sm muted">{t('Insurance is bundled with the crop loan. The premium is included in the loan.')}</p></div>
              <div className="grid2 g10">
                <div className="field"><span>{t('Crop')}</span><div className="input input-ro row g8"><Icon name="sprout" size="s" className="c-leaf" />{t('Boro rice')}</div></div>
                <div className="field"><span>{t('Season')}</span><div className="input input-ro row">{t('Boro 2027')}</div></div>
              </div>
              <Field label={t('MFI / branch')}><select className="input" value={reg.mfi} onChange={(e) => set('mfi', e.target.value)}>{['Haor Unnayan Sangstha · Jamalganj', 'Haor Unnayan Sangstha · Tahirpur'].map((o) => <option key={o} value={o}>{i18n.tp(o)}</option>)}</select></Field>
              <Field label={t('Crop loan amount (Tk)')}><input className="input num" inputMode="numeric" value={reg.loan} onChange={(e) => set('loan', e.target.value)} /></Field>
            </div>
            {insuranceCard}
          </div>
        )}

        {!reg.done && reg.step === 3 && (
          <div className="col g14 in lg:max-w-2xl">
            <div className="col g4"><h2 className="h2">{t('Review & enrol')}</h2><p className="t-sm muted">{t('Read this summary to the farmer before saving.')}</p></div>
            <dl className="card ovh m-0 kv-rows">
              {regSummary(reg, i18n).map((r) => (
                <div key={r.k} className="row between g12 bb" style={{ padding: '12px 14px' }}><dt className="t-sm muted">{r.k}</dt><dd className="t-sm w7 m-0" style={{ textAlign: 'right' }}>{r.v}</dd></div>
              ))}
            </dl>
            <div className="row start g10 tint-sky r-m" style={{ padding: '12px 14px' }}>
              <Icon name="info" className="c-sky" /><span className="t-sm">{t('Next: walk the field boundary with the farmer and fix a marker stick for crop photos.')}</span>
            </div>
          </div>
        )}

        {reg.done && (
          <div className="card p20 col g12 in lg:max-w-xl" style={{ alignItems: 'center', textAlign: 'center' }}>
            <span className="icbox icbox-l" style={{ background: 'var(--leaf-50)', color: 'var(--leaf-t)' }}><Icon name="check-circle" size="l" /></span>
            <h2 className="h2">{t('{name} is enrolled', { name: t(reg.name) })}</h2>
            <p className="t-sm muted">{t('Policy')} <span className="mono">KVB-POL-B27-00431</span> {t('is bundled with loan')} <span className="mono">HU-JML-AG-25-1203</span>. {online ? t('Synced to the insurer and the MFI.') : t('Saved on this phone — it will sync when online.')}</p>
            <Link href="/officer/plot/" className="btn btn-primary btn-block"><Icon name="map" />{t('Register plot boundary')}</Link>
            <Link href="/officer/register/success/" className="btn btn-outline btn-block"><Icon name="file-text" />{t('View policy certificate')}</Link>
          </div>
        )}

        {!reg.done && (
          <div className="row g10 lg:max-w-xl" style={{ marginTop: 4 }}>
            <button type="button" className="btn btn-lg btn-outline" onClick={back} style={{ flex: 1 }}>{t('Back')}</button>
            <button type="button" className="btn btn-lg btn-primary" onClick={next} style={{ flex: 2 }}>{reg.step === 3 ? t('Save & enrol') : t('Continue')}<Icon name="arrow-r" /></button>
          </div>
        )}
      </div>
    </div>
  );
}
