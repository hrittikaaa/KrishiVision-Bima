'use client';

import Link from 'next/link';
import { AiImage } from '@/components/ui/AiImage';
import { Glass } from '@/components/ui/Glass';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { IMG, LOGO } from '@/data/images';
import { LangToggle } from '@/components/shell/DemoControls';
import { useI18n } from '@/i18n';

const ROLES: { href: string; icon: IconName; title: string; device: string; text: string }[] = [
  { href: '/officer/', icon: 'camera', title: 'Field Officer', device: 'Phone · works offline', text: 'Register farmers, walk plot boundaries and take quality-checked crop photos.' },
  { href: '/farmer/welcome/', icon: 'user', title: 'Farmer', device: 'Phone · Bangla first', text: 'See policy status, claim progress and the Bangla SMS in plain language.' },
  { href: '/insurer/', icon: 'shield', title: 'Insurer', device: 'Desktop dashboard', text: 'Review the evidence and AI recommendation, then decide. A human always decides.' },
  { href: '/mfi/', icon: 'bank', title: 'MFI Head Office', device: 'Desktop dashboard', text: 'Track the loan book, flood exposure and loan-first payouts.' },
];
const STEPS = [['camera', 'Photograph', 'The field officer photographs the exact plot at four crop stages, and again after damage.'], ['cpu', 'Verify', 'Six checks confirm the same plot, the damage and the satellite context. The AI recommends.'], ['user', 'Decide', 'A named insurer reviewer approves, escalates or rejects.'], ['repay', 'Settle', 'The payout clears the farmer’s MFI loan first; the rest goes to bKash.']] as const;

export function Landing() {
  const { t, f } = useI18n();
  return (
    <main id="main" className="page [--pw:1280px]">
      <section className="rel ovh r-xl" style={{ minHeight: 440 }}>
        <AiImage img={IMG.t3} tag="full" className="fill" style={{ position: 'absolute', inset: 0 }} />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(15,42,32,0.78),rgba(15,42,32,0.25))]" aria-hidden />
        <div className="absolute right-4 top-4 z-20"><LangToggle tone="dark" short /></div>
        <div className="relative z-10 col g16 p-6 pt-[76px] text-white md:p-10" style={{ maxWidth: 720 }}>
          <Reveal className="row g10 wrap"><img src={LOGO} alt="" width={44} height={44} /><span className="h3">{t('KrishiVision Bima')}</span><span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff' }}>{t('Round 1 mockup · demo data')}</span></Reveal>
          <Reveal index={1}><h1 className="display">{t("Picture-based crop insurance for Bangladesh's haor farmers")}</h1></Reveal>
          <Reveal index={2}><p className="t-lg" style={{ opacity: 0.95 }}>{t("When a flash flood wrecks a paddy field, phone photos of that exact field, checked by AI and satellite context, settle the claim in days. The payout clears the farmer's MFI loan first, so nobody is pushed into debt.")}</p></Reveal>
          <Reveal index={3} className="row g10 wrap">
            <Link href="/officer/claim/" className="btn btn-lg btn-white"><Icon name="play" />{t('Start guided demo')}</Link>
            <Link href="/about/" className="btn btn-lg btn-glass">{t('How it works')}</Link>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="roles" className="mt-10">
        <h2 id="roles" className="h2">{t('Choose a workspace')}</h2>
        <p className="t-sm muted mt-1">{t('A demo entry point: no sign-in. Every workspace shows the same claim,')} <span className="mono">CLM-B27-0093</span>.</p>
        <ul className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))]">
          {ROLES.map((r, i) => (
            <Reveal as="li" key={r.href} index={i}>
              <Glass interactive className="h-full">
                <Link href={r.href} className="col g10 h-full p-5" style={{ minHeight: 44 }}>
                  <span className="icbox icbox-l tint c-forest"><Icon name={r.icon} size="l" /></span>
                  <span className="h3">{t(r.title)}</span><span className="label">{t(r.device)}</span>
                  <span className="t-sm muted grow">{t(r.text)}</span>
                  <span className="row g6 t-sm w7 c-forest">{t('Open')}<Icon name="arrow-r" size="s" /></span>
                </Link>
              </Glass>
            </Reveal>
          ))}
        </ul>
      </section>

      <section aria-labelledby="flow" className="mt-10">
        <h2 id="flow" className="h2">{t('How a claim flows')}</h2>
        <ol className="mt-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr))]">
          {STEPS.map(([icon, title, text], i) => (
            <Reveal as="li" key={title} index={i} className="card p20 col g8">
              <div className="col g8"><span className="icbox tint-leaf c-leaf"><Icon name={icon} /></span><span className="h3">{f.d(i + 1)}. {t(title)}</span><span className="t-sm muted">{t(text)}</span></div>
            </Reveal>
          ))}
        </ol>
      </section>
      <p className="t-xs faint mt-8">{t('Everything here is simulated demo content. Field, map and satellite images are AI-generated illustrations; figures are illustrative, not real statistics or validated AI performance.')}</p>
    </main>
  );
}
