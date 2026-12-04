'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Icon, type IconName } from '@/components/ui/Icon';
import { AiImage } from '@/components/ui/AiImage';
import { Marked } from '@/components/ui/Marked';
import { Reveal } from '@/components/ui/Reveal';
import { Sheet } from '@/components/ui/Sheet';
import { PageHeader } from '@/components/shell/PageHeader';
import { LangToggle } from '@/components/shell/DemoControls';
import { FARMER_T, STAGE_BN } from '@/data/copy';
import { FAQ, OFFICER } from '@/data/faq';
import { TL_DATES, TL_LABELS } from '@/data/farmers';
import { IMG, STAGE_IMGS } from '@/data/images';
import { bd } from '@/lib/format';
import { useDemo } from '@/store/demo';

const useBn = () => { const lang = useDemo((s) => s.lang); const bn = lang === 'bn'; return { lang, bn, cls: bn ? 'bn' : '', lp: bn ? { lang: 'bn' } : {} }; };
const wrap = (bn: boolean) => `page [--pw:920px] ${bn ? 'bn' : ''}`;

export function Welcome() {
  const { bn, lp } = useBn();
  const cards: [IconName, string, string][] = bn
    ? [['shield', 'আপনার ফসল বীমা করা আছে', 'বন্যা, শিলাবৃষ্টি বা ঝড়ে ক্ষতি হলে আপনি সাহায্য পাবেন।'], ['camera', 'মাঠকর্মী ছবি তোলেন', 'আপনার জমির ছবি দেখেই দাবি যাচাই হয়। কাগজপত্রের ঝামেলা নেই।'], ['wallet', 'আগে ঋণ, তারপর আপনি', 'টাকা প্রথমে আপনার কৃষিঋণ শোধ করে। বাকি টাকা আপনার বিকাশে যায়।']]
    : [['shield', 'Your crop is insured', 'If flood, hail or storm damages your paddy, you are covered.'], ['camera', 'Your field officer takes photos', 'Your claim is checked from photos of your own field. No paperwork.'], ['wallet', 'Loan first, then you', 'The money first repays your crop loan. What is left goes to your bKash.']];
  return (
    <div className={wrap(bn)}>
      <PageHeader desktopOnly kicker="KrishiVision Bima" title={bn ? 'স্বাগতম' : 'Welcome'} />
      <div className="col g14 lg:mt-4">
        <Reveal className="hero-forest r-xl rel ovh"><div className="col g10" style={{ padding: 22, color: '#fff' }}>
          <h1 className="h1" style={{ fontSize: 28 }} {...lp}>{bn ? 'স্বাগতম, রহিম' : 'Welcome, Rahim'}</h1>
          <p className="t-md" style={{ opacity: 0.95 }} {...lp}>{bn ? 'আপনার ভাষা বেছে নিন' : 'Choose your language'}</p>
          <LangToggle tone="dark" />
        </div></Reveal>
        <ul className="grid gap-3 md:grid-cols-3">
          {cards.map(([icon, t, x], i) => <Reveal as="li" key={t} index={i + 1} className="card p16 col g8"><div className="col g8"><span className="icbox tint-leaf c-leaf"><Icon name={icon} /></span><h2 className="h3" {...lp}>{t}</h2><p className="t-sm muted" {...lp}>{x}</p></div></Reveal>)}
        </ul>
        <Link href="/farmer/" className="btn btn-lg btn-primary" {...lp}>{bn ? 'আমার বীমা দেখুন' : 'Go to my insurance'}<Icon name="arrow-r" /></Link>
      </div>
    </div>
  );
}

export function Photos() {
  const { bn, lang, lp } = useBn();
  const stage = useDemo((s) => s.stage);
  const t = FARMER_T[lang];
  const [open, setOpen] = useState<number | null>(null);
  const items = [...STAGE_IMGS.map((img, i) => ({ img, label: bn ? STAGE_BN[i] : TL_LABELS[i], date: TL_DATES[i] })), ...(stage !== 'none' ? [{ img: IMG.flood, label: bn ? 'ক্ষতির ছবি' : 'Damage photo', date: '12 Apr 2027' }] : [])];
  const cur = open !== null ? items[open] : null;
  return (
    <div className={wrap(bn)}>
      <PageHeader desktopOnly kicker={t.season} title={t.photosTitle} />
      <div className="col g12 lg:mt-4">
        <h1 className="h1 lg:hidden" style={{ fontSize: 26 }} {...lp}>{t.photosTitle}</h1>
        <p className="t-sm muted" {...lp}>{bn ? 'আপনার জমির একই জায়গা থেকে তোলা ছবি। এগুলো দিয়েই আপনার দাবি যাচাই হয়।' : 'Photos taken from the same spot in your field. Your claim is checked from these.'}</p>
        <ul className="grid2 g10 md:!grid-cols-3">
          {items.map((it, i) => (
            <Reveal as="li" key={it.label} index={i}>
              <button type="button" className="card w100 ovh hov" onClick={() => setOpen(i)} aria-label={`${it.label}, ${it.date}`} style={{ textAlign: 'left' }}>
                <AiImage img={it.img} tag="compact" style={{ height: 110 }} />
                <span className="col g2" style={{ padding: '10px 12px' }}><span className="t-sm w7" {...lp}>{it.label}</span><span className="t-xs faint">{bn ? bd(it.date) : it.date}</span></span>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>
      <Sheet open={cur !== null} onClose={() => setOpen(null)} title={cur?.label ?? ''} side="bottom">{cur && <div className="col g8"><AiImage img={cur.img} className="r-m" style={{ height: 260 }} /><span className="t-sm muted">{bn ? bd(cur.date) : cur.date}</span></div>}</Sheet>
    </div>
  );
}

export function Help() {
  const { lang, bn, lp } = useBn();
  const pushToast = useDemo((s) => s.pushToast);
  const t = FARMER_T[lang];
  const faq = FAQ[lang];
  const who = OFFICER.name[lang];
  const tel = OFFICER.tel[lang];
  return (
    <div className={wrap(bn)}>
      <PageHeader desktopOnly title={bn ? 'সাহায্য' : 'Help'} kicker="KrishiVision Bima" />
      <div className="col g14 lg:mt-4 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-6">
        <h1 className="h1 lg:hidden" style={{ fontSize: 26 }} {...lp}>{bn ? 'সাহায্য' : 'Help'}</h1>
        <Reveal className="hero-forest r-xl rel ovh lg:sticky lg:top-6">
          <div className="col g14" style={{ padding: 20, color: '#fff' }}>
            <div className="row g12">
              <span className="icbox icbox-l" style={{ background: 'rgba(255,255,255,0.16)', width: 56, height: 56, borderRadius: 18 }}><Icon name="user" size="xl" /></span>
              <div className="col"><span className="h2" {...lp}>{who}</span><span className="t-sm" style={{ opacity: 0.9 }} {...lp}>{bn ? 'মাঠকর্মীকে ফোন করুন' : 'Call your field officer'}</span></div>
            </div>
            <button type="button" className="btn btn-lg btn-white" onClick={() => pushToast(bn ? `ডেমো: কল করা হয়নি — ${who}, ${tel}` : `Demo: no call placed — ${who}, ${tel}`, 'ok')} {...lp}>
              <Icon name="phone" /><span className="num">{tel}</span>
            </button>
          </div>
        </Reveal>
        <Reveal index={1} className="card faq-card">
          {faq.map((f, i) => (
            <details key={f.q} name="faq" open={i === 0}>
              <summary>
                <span className={`icbox ${f.tint}`}><Icon name={f.icon} /></span>
                <span className="t-md w7 grow" {...lp}>{f.q}</span>
                <Icon name="chev-d" className="faq-chev" />
              </summary>
              <div className="faq-body">
                <p {...lp}><Marked text={f.a} hl={f.hl} /></p>
                <button type="button" className="btn btn-sm btn-outline" onClick={() => pushToast(bn ? 'পড়ে শোনানো হচ্ছে (ডেমো)' : 'Reading aloud (simulated)', 'ok')} {...lp}><Icon name="volume" size="s" />{bn ? 'শুনুন' : 'Listen'}</button>
              </div>
            </details>
          ))}
        </Reveal>
      </div>
    </div>
  );
}
