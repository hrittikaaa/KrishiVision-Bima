'use client';

import { Icon } from '@/components/ui/Icon';
import { AiImage } from '@/components/ui/AiImage';
import { Reveal } from '@/components/ui/Reveal';
import { PageHeader } from '@/components/shell/PageHeader';
import { FARMER_COVERED, FARMER_T, STAGE_BN } from '@/data/copy';
import { TL_LABELS } from '@/data/farmers';
import { STAGE_IMGS } from '@/data/images';
import { policyRows } from '@/lib/farmer';
import { useDemo } from '@/store/demo';

export function PolicyPage() {
  const lang = useDemo((s) => s.lang);
  const t = FARMER_T[lang];
  const bn = lang === 'bn';
  const bnp = bn ? { lang: 'bn' } : {};
  return (
    <div className={`mx-auto w-full max-w-[1100px] px-4 pb-6 pt-2 lg:px-6 lg:pt-6 ${bn ? "bn" : ""}`}>
      <PageHeader desktopOnly title={t.policyTitle} kicker={t.season} />
      <div className="col g14 lg:mt-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <div className="col g14">
          <h1 className={`h1 lg:hidden ${bn ? 'bn' : ''}`} lang={bn ? 'bn' : undefined} style={{ fontSize: 26 }}>{t.policyTitle}</h1>
          <Reveal index={1}>
            <dl className="card ovh m-0">
              {policyRows(lang).map((r) => (
                <div key={r.k} className="row between g12 bb" style={{ padding: '13px 16px' }}>
                  <dt className="row g8 muted t-sm"><Icon name={r.icon} size="s" /><span {...bnp}>{r.k}</span></dt>
                  <dd className="w7 num m-0" style={{ textAlign: 'right' }} {...bnp}>{r.v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
        <div className="col g14">
          <Reveal index={2} className="card p16 col g10">
            <span className={`label ${bn ? 'bn' : ''}`} {...bnp}>{t.covered}</span>
            <ul className="row g8 wrap">{FARMER_COVERED[lang].map(([label, icon]) => <li key={label} className="badge b-green" style={{ height: 30, fontSize: 13 }}><Icon name={icon} /><span {...bnp}>{label}</span></li>)}</ul>
          </Reveal>
          <Reveal index={3} className="card p16 col g10">
            <div className="row between"><span className={`label ${bn ? 'bn' : ''}`} {...bnp}>{t.photosTitle}</span><span className="badge b-green">4 / 4</span></div>
            <div className="grid4 g6">
              {STAGE_IMGS.map((img, i) => (
                <figure key={i} className="col g4 m-0"><AiImage img={img} tag="compact" style={{ height: 62, borderRadius: 10 }} /><figcaption className="t-xs muted" style={{ textAlign: 'center' }} {...bnp}>{bn ? STAGE_BN[i] : TL_LABELS[i]}</figcaption></figure>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
