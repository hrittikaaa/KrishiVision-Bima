import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/Icon';

const RULES: [IconName, string, string][] = [
  ['repay', 'Loan first', 'An approved payout settles the outstanding MFI loan first. Only the remainder goes to the farmer’s bKash. The full insured amount is never shown as going to the farmer.'],
  ['user', 'Human in the loop', 'The AI recommends; a named insurer reviewer decides. Confidence below 0.70 escalates to a human assessor.'],
  ['wifi-off', 'Offline honesty', 'While the officer is offline a claim is “saved on this phone”, not submitted. It does not appear in the insurer queue until it syncs.'],
  ['satellite', 'Satellite is context', 'Satellite evidence only corroborates area-level flooding. Damage to a specific plot rests on the geotagged field photos.'],
];
const SIMULATED = ['All data is mock data in local files; there is no backend, database, login or network call.', 'Camera, GPS and connectivity are simulated with sample images and an online/offline switch.', 'Sync, AI verification and payout are timers driving a client-side state machine.', 'Field photos, aerial and district maps and satellite layers are AI-generated illustrations, labelled on screen.', 'Organisations (Haor Unnayan Sangstha, Sabuj General Insurance) are fictional. Sums insured and payout factors are illustrative.'];

export function About() {
  return (
    <main id="main" className="mx-auto w-full max-w-[920px] px-4 pb-16 pt-6 lg:px-6">
      <p className="label">About this demo</p>
      <h1 className="h1 mt-1">How KrishiVision Bima works</h1>
      <p className="t-md muted mt-2">A picture-based crop insurance platform bundled with MFI crop loans. We are a technology partner: the insurer owns the policy and the risk, the MFI sells it, and we provide photo capture, verification, dashboards and the payout flow.</p>

      <h2 className="h2 mt-8">Rules the product keeps</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {RULES.map(([icon, t, x]) => <li key={t} className="card p16 col g8"><div className="col g8"><span className="icbox icbox-s tint c-forest"><Icon name={icon} size="s" /></span><h3 className="h3">{t}</h3><p className="t-sm muted">{x}</p></div></li>)}
      </ul>

      <h2 className="h2 mt-8">What is simulated</h2>
      <ul className="card p20 mt-3 col g10">{SIMULATED.map((s) => <li key={s} className="row start g10 t-sm"><Icon name="info" size="s" className="c-sky" /><span>{s}</span></li>)}</ul>

      <h2 className="h2 mt-8">Planned architecture (text only)</h2>
      <div className="card p20 mt-3 col g10 t-sm muted">
        <p><b className="c-forest">Phone app (PWA).</b> A Field Officer app keeps an on-device queue of claims, plot boundaries and photos, runs the blur and quality gate locally, and syncs when a connection returns.</p>
        <p><b className="c-forest">Verification service.</b> After sync, a pipeline checks photo quality, same-plot geometry and duplicates, classifies growth stage and damage, and cross-checks Sentinel-1 and Sentinel-2 context. It produces a confidence score and a recommendation, never a final decision.</p>
        <p><b className="c-forest">Decision and settlement.</b> Insurer reviewers approve, escalate or reject. Approvals notify the MFI, which applies the payout to the loan first and releases any remainder through bKash. Farmers are told by Bangla SMS and voice.</p>
        <p><b className="c-forest">Data.</b> A relational store holds farmers, plots, photos, claims and the audit trail. Backend, database and AI code are built after Round 1; this repository is the static mockup only.</p>
      </div>

      <div className="row g10 wrap mt-8"><Link href="/" className="btn btn-primary">Back to the demo</Link><Link href="/officer/claim/" className="btn btn-outline">Start guided demo</Link></div>
    </main>
  );
}
