'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AiImage } from '@/components/ui/AiImage';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { IMG } from '@/data/images';
import { PLOT_POLY, PLOT_STICK } from '@/data/geo';
import { plotHint } from '@/lib/officer';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';

const pts = (a: [number, number][]) => a.map((p) => p.join(',')).join(' ');

export function PlotMap() {
  const router = useRouter();
  const { plot, reg, online, patch, walk, plotAction, openCapture, pushToast } = useDemo();
  const i18n = useI18n();
  const { t, f } = i18n;
  const h = plotHint(plot, online, i18n);
  const sat = plot.mode === 'sat';
  const img = sat ? IMG.aerial : IMG.mapv;
  const placed = PLOT_POLY.slice(0, plot.pts);
  const gps: [number, number] = plot.stick ? [PLOT_STICK.x, PLOT_STICK.y] : h.closed ? [447, 849] : PLOT_POLY[Math.min(plot.pts, 3)];
  const halo = sat ? 'rgba(0,0,0,0.55)' : '#FFFFFF';
  const label = sat ? '#FFFFFF' : '#44515E';
  const acc = h.closed ? '2.8' : '3.2';
  const accD = f.d(acc);

  const act = () => {
    if (plotAction() === 'capture') { openCapture('transplanting', 'plot'); router.push('/officer/capture/'); }
  };
  // Desktop checklist: the first step not yet done is the current one and carries the live hint.
  const steps = [
    { label: t('Walk the 4 corners'), done: plot.pts >= 4 },
    { label: t('Fix the marker stick'), done: plot.stick },
    { label: t('Save the boundary'), done: plot.saved },
    { label: t('Baseline photo'), done: false },
  ];
  const current = steps.findIndex((s) => !s.done);
  const undo = () => {
    if (plot.saved) return pushToast('Saved boundaries are edited from the plot record', 'warn');
    if (plot.stick) patch({ plot: { ...plot, stick: false } });
    else if (plot.pts > 0) patch({ plot: { ...plot, pts: plot.pts - 1 } });
  };

  return (
    // Phones are full-bleed (100dvh). On desktop the page sits under the 76px header and above main's 2rem bottom padding, so size it to what is left.
    <div className="relative flex h-dvh min-h-[560px] flex-col overflow-hidden lg:h-[calc(100dvh-76px-2rem)] lg:min-h-[520px] lg:flex-row lg:gap-4 lg:p-4">
      <div className="rel flex-1 overflow-hidden bg-[#3E5A3A] lg:rounded-[24px]">
        <img src={img.src} alt={t(img.alt)} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <svg viewBox="0 0 900 1600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label={t('Plot boundary being drawn on the map')}>
          <g fontFamily="var(--font-bn), var(--font-sans), sans-serif" fontWeight={700} fontSize={26} paintOrder="stroke" stroke={halo} strokeWidth={7} fill={label}>
            <text x={120} y={420}>{t('Shibpur village')}</text>
            <text x={640} y={560} transform="rotate(-62 640 560)">{t('Khal (river channel)')}</text>
            <text x={40} y={1490}>{t('Haor · seasonal wetland')}</text>
            <text x={300} y={1080} transform="rotate(84 300 1080)" fontSize={22}>{t('Village road')}</text>
          </g>
          {h.closed && <polygon points={pts(PLOT_POLY)} fill="rgba(126,203,143,0.32)" stroke="#9EEBB0" strokeWidth={6} strokeLinejoin="round" />}
          {!h.closed && plot.pts >= 2 && <polyline points={pts(placed)} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="16 10" strokeLinecap="round" className="march" />}
          {placed.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={13} fill="#FFFFFF" stroke="#1F4D3A" strokeWidth={6} />)}
          {plot.stick && (
            <g>
              <line x1={PLOT_STICK.x} y1={PLOT_STICK.y} x2={PLOT_STICK.x} y2={PLOT_STICK.y2} stroke="#FFFFFF" strokeWidth={6} />
              <rect x={PLOT_STICK.x} y={PLOT_STICK.y2} width={44} height={28} rx={4} fill="#D9614C" stroke="#fff" strokeWidth={4} />
            </g>
          )}
          <circle cx={gps[0]} cy={gps[1]} r={70} fill="rgba(46,143,184,0.20)" stroke="rgba(46,143,184,0.6)" strokeWidth={3} />
          <circle cx={gps[0]} cy={gps[1]} r={16} fill="#2E8FB8" stroke="#FFFFFF" strokeWidth={6} />
        </svg>
        <span className="ai-tag hidden lg:inline-flex" style={{ left: 12, bottom: 12 }}>{t('AI-generated illustration')}</span>

        <Glass className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2 py-2 pl-1.5 pr-2.5" style={{ ['--lg-r' as string]: '18px' }}>
          <div className="row g4">
            <Link href={reg.done && !plot.saved ? '/officer/register/' : '/officer/'} className="icon-btn" aria-label={t('Back')}><Icon name="chev-l" /></Link>
            <div className="col"><span className="t-xs faint w6">{t('Register plot')}</span><span className="t-sm w7">{t(reg.name)}</span></div>
          </div>
          <span className="badge b-sky" style={{ height: 30 }}><Icon name="locate" />{t('GPS ±{acc} m · {n} sats', { acc: accD, n: f.d(9) })}</span>
        </Glass>

        <Glass className="absolute right-3 top-[84px] flex flex-col gap-0.5 p-1.5" style={{ ['--lg-r' as string]: '16px' }} role="toolbar" aria-label={t('Map tools')}>
          <button type="button" className="icon-btn" onClick={() => patch({ plot: { ...plot, mode: sat ? 'map' : 'sat' } })} aria-label={sat ? t('Switch to map view') : t('Switch to satellite view')}><Icon name={sat ? 'map' : 'satellite'} /></button>
          <button type="button" className="icon-btn" onClick={() => pushToast('GPS fix ±{acc} m · 9 satellites · centred on you', 'ok', { acc: accD })} aria-label={t('Center on my GPS position')}><Icon name="locate" /></button>
          <button type="button" className="icon-btn" onClick={walk} aria-label={t('Walk the boundary automatically (demo)')}><Icon name="route" /></button>
          <button type="button" className="icon-btn" onClick={undo} aria-label={t('Undo last corner')}><Icon name="undo" /></button>
        </Glass>

        <Glass variant="dark" className="absolute left-1/2 top-[84px] flex max-w-[260px] -translate-x-1/2 items-center gap-2 px-3.5 py-2 lg:hidden" style={{ ['--lg-r' as string]: '999px' }} role="status">
          <span style={{ color: '#9EEBB0' }}><Icon name={h.icon} size="s" /></span><span className="t-xs w6">{h.text}</span>
        </Glass>
      </div>

      <Glass layoutId="plot-card" className="col g12 absolute inset-x-0 bottom-0 px-4 pb-[18px] pt-2.5 lg:static lg:w-[380px] lg:flex-none lg:self-stretch lg:p-5" style={{ ['--lg-r' as string]: '26px 26px 0 0' }}>
        <span className="self-center lg:hidden" style={{ width: 40, height: 5, borderRadius: 9, background: 'var(--line-2)' }} aria-hidden />
        <div className="row between"><div className="col"><span className="h3">{t(reg.name)}</span><span className="t-xs muted mono">PLT-SUN-JML-0431-A</span></div><span className={`badge ${h.status.badge}`}>{h.status.label}</span></div>
        <div className="grid3 g8">
          <div className="col tint r-s" style={{ padding: '8px 10px' }}><span className="t-xs muted">{t('Crop')}</span><span className="t-sm w7">{t('Boro rice')}</span></div>
          <div className="col tint r-s" style={{ padding: '8px 10px' }}><span className="t-xs muted">{t('Area')}</span><span className="t-sm w7 num">{h.closed ? t('{a} ac', { a: f.d('0.71') }) : '—'}</span></div>
          <div className="col tint r-s" style={{ padding: '8px 10px' }}><span className="t-xs muted">{t('Corners')}</span><span className="t-sm w7 num">{f.d(plot.pts)} / {f.d(4)}</span></div>
        </div>
        <span className="row g6 t-xs muted"><Icon name="pin" size="xs" />{t('Shibpur, Fenarbak union, Jamalganj, Sunamganj · 24.9806° N, 91.2213° E')}</span>
        <span className="t-xs faint lg:hidden">{t('Imagery: AI-generated illustration')}</span>
        <ol className="hidden flex-col gap-1 lg:flex" aria-label={t('Plot registration steps')}>
          {steps.map((s, i) => {
            const on = i === current;
            return (
              <li key={i} className={`flex items-start gap-3 rounded-[12px] px-2.5 py-2 ${on ? 'bg-[var(--sage)]' : ''}`} aria-current={on ? 'step' : undefined}>
                <span className={`mt-px flex h-6 w-6 flex-none items-center justify-center rounded-full text-[12px] font-bold ${s.done ? 'bg-[var(--forest)] text-white' : on ? 'border-2 border-[var(--forest)] text-[var(--forest)]' : 'border border-[var(--line-2)] text-[var(--ink-3)]'}`} aria-hidden>
                  {s.done ? <Icon name="check" size="xs" /> : f.d(i + 1)}
                </span>
                <span className="min-w-0 leading-snug">
                  <span className={`block text-[14px] ${on ? 'font-bold' : s.done ? 'font-semibold' : 'text-[var(--ink-3)]'}`}>{s.label}</span>
                  {on && <span className="block text-[12.5px] text-[var(--ink-2)]" role="status">{h.text}</span>}
                </span>
              </li>
            );
          })}
        </ol>
        <button type="button" className="btn btn-lg btn-primary btn-block lg:mt-auto" onClick={act}><Icon name={h.actionIcon} />{h.actionLabel}</button>
      </Glass>
    </div>
  );
}
