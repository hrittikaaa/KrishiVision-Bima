'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { CountUp } from '@/components/ui/CountUp';
import { PageHeader } from '@/components/shell/PageHeader';
import { REMINDERS } from '@/data/farmers';
import { useI18n } from '@/i18n';
import type { BadgeKind } from '@/lib/types';
import { useDemo } from '@/store/demo';

export function OfficerHome() {
  const router = useRouter();
  const { stage, reg, plot, queue, openCapture } = useDemo();
  const { t, f } = useI18n();
  const none = stage === 'none';
  const done = reg.done;

  const quick: { label: string; sub: string; icon: IconName; tint: string; href?: string; onClick?: () => void }[] = [
    { label: t('Register Plot'), sub: t('Walk the boundary'), icon: 'map', tint: 'tint-sky c-sky', href: '/officer/plot/' },
    { label: t('Capture Crop Photo'), sub: t('Stage or damage'), icon: 'camera', tint: 'tint c-forest', onClick: () => { openCapture(null, 'home'); router.push('/officer/capture/'); } },
    { label: t('File Damage Claim'), sub: none ? t('Rahim Uddin · flood') : t('View status'), icon: 'file-plus', tint: 'tint-amber c-amber', href: '/officer/claim/' },
    { label: t('Sync Queue'), sub: t('{n} pending', { n: f.d(queue.length) }), icon: 'refresh', tint: 'tint-leaf c-leaf', href: '/officer/sync/' },
  ];

  const visits: { name: string; task: string; icon: IconName; tint: string; badge: BadgeKind; time: string; href: string }[] = [
    { name: 'Rahim Uddin', task: none ? t('Flash-flood damage photos · file claim') : t(stage === 'queued' ? 'Claim saved offline · {id}' : 'Claim submitted · {id}', { id: 'CLM-B27-0093' }), icon: 'waves', tint: 'tint-coral c-coral', badge: none ? 'b-amber' : 'b-green', time: none ? t('09:30 · due') : t('Done'), href: '/officer/claim/' },
    { name: 'Jahanara Begum', task: done ? (plot.saved ? t('Enrolled · plot registered') : t('Enrolled · plot boundary next')) : t('New enrolment + plot boundary'), icon: 'user-plus', tint: 'tint-sky c-sky', badge: done ? 'b-green' : 'b-sky', time: done ? t('Done') : f.d('11:00'), href: done ? '/officer/plot/' : '/officer/register/' },
    { name: 'Shafiq Mia', task: t('Flowering photo due · Beheli'), icon: 'camera', tint: 'tint c-forest', badge: 'b-gray', time: f.d('14:30'), href: '/officer/farmers/' },
  ];

  const activity: { text: string; time: string; dot: string }[] = [];
  if (plot.saved) activity.push({ text: t('Plot boundary saved · {id}', { id: 'PLT-SUN-JML-0431-A' }), time: t('Just now'), dot: 'var(--sky)' });
  if (done) activity.push({ text: t('Enrolled {name} · insurance bundled with loan', { name: t(reg.name) }), time: t('Just now'), dot: 'var(--leaf)' });
  if (!none) activity.push({ text: stage === 'queued' ? t('Damage claim saved offline · Rahim Uddin') : t('Damage claim submitted · Rahim Uddin'), time: t('Today, 09:48'), dot: 'var(--coral)' });
  activity.push(
    { text: t('Synced {a} photos and {b} plot boundaries', { a: f.d(14), b: f.d(2) }), time: t('Today, 09:12'), dot: 'var(--leaf)' },
    { text: t('Flash-flood alert for Jamalganj haors'), time: t('11 Apr, 13:05'), dot: 'var(--amber)' },
    { text: t('Pre-harvest photo · Rahim Uddin · quality {q}', { q: f.d(90) }), time: t('8 Apr, 10:21'), dot: 'var(--leaf)' },
  );

  const stats: { icon: IconName; tint: string; value: number; label: string; style?: string }[] = [
    { icon: 'users', tint: 'tint-leaf c-leaf', value: 42 + (done ? 1 : 0), label: t('Farmers registered') },
    { icon: 'map', tint: 'tint-sky c-sky', value: 3 + (plot.saved ? 1 : 0), label: t('Plots awaiting baseline photo') },
    { icon: 'camera', tint: 'tint c-forest', value: 5, label: t('Crop-stage photos due this week') },
    { icon: 'alert', tint: 'tint-amber c-amber', value: none ? 1 : 0, label: none ? t('Claim to file · flash flood') : t('Claims requiring attention'), style: none ? 'border-color:#E8C77E;background:#FFFBF1' : undefined },
  ];

  return (
    <div className="page">
      <PageHeader desktopOnly kicker={t('KrishiVision Bima · Field')} title={t('Field Officer')} sub={t('Jamalganj upazila, Sunamganj · Boro 2027')} />
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-6">
        <div className="col g16 min-w-0">
          <Reveal className="hero-forest r-l rel ovh" >
            <div style={{ padding: 18, color: '#fff' }}>
              <div className="row between">
                <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}><Icon name="sprout" size="xs" />{t('Boro 2027 · Pre-harvest')}</span>
                <span className="t-xs" style={{ opacity: 0.9 }}>{t('Mon, 12 Apr 2027')}</span>
              </div>
              <p className="h2" style={{ marginTop: 14, fontSize: 23 }}>{t('Shubho shokal, Nasrin')}</p>
              <p className="t-sm" style={{ opacity: 0.9 }}>{t('Field Officer · Jamalganj upazila, Sunamganj')}</p>
              <div className="row g16 wrap" style={{ marginTop: 14 }}>
                <span className="row g6 t-xs w6"><Icon name="pin" size="xs" />{t('{n} visits today', { n: f.d(6) })}</span>
                <span className="row g6 t-xs w6"><Icon name="waves" size="xs" />{t('Flash-flood alert, 11 Apr')}</span>
              </div>
            </div>
          </Reveal>

          <Reveal index={1}><Link href="/officer/register/" className="btn btn-lg btn-primary btn-block"><Icon name="user-plus" />{t('Register New Farmer')}</Link></Reveal>

          <div className="grid2 g10 lg:!grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} index={i + 2} className="card p16 col g6">
                <div className="col g6" style={s.style ? Object.fromEntries(s.style.split(';').map((p) => p.split(':'))) : undefined}>
                  <span className={`icbox icbox-s ${s.tint}`}><Icon name={s.icon} size="s" /></span>
                  <CountUp className="kpi" value={s.value} />
                  <span className="t-xs muted w6">{s.label}</span>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="col g8">
            <span className="label">{t('Quick actions')}</span>
            <div className="grid2 g10">
              {quick.map((q, i) => {
                const body = (
                  <>
                    <span className={`icbox icbox-s ${q.tint}`}><Icon name={q.icon} size="s" /></span>
                    <span className="col grow"><span className="t-sm w7">{q.label}</span><span className="t-xs faint">{q.sub}</span></span>
                  </>
                );
                const cls = 'card-s row g10 hov';
                const st = { padding: 12, minHeight: 60, textAlign: 'left' as const, background: '#fff' };
                return (
                  <Reveal key={q.label} index={i + 4}>
                    {q.href ? <motion.div layoutId={q.href === '/officer/plot/' ? 'plot-card' : undefined} style={{ borderRadius: 14 }}><Link href={q.href} className={cls} style={st}>{body}</Link></motion.div> : <button type="button" className={`${cls} w100`} style={st} onClick={q.onClick}>{body}</button>}
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col g16 min-w-0">
          <div className="col g8">
            <div className="row between"><span className="label">{t("Today's field visits")}</span><span className="t-xs faint">{t('{a} of {b} shown', { a: f.d(3), b: f.d(6) })}</span></div>
            <div className="card ovh">
              {visits.map((v) => (
                <Link key={v.name} href={v.href} className="row g12 w100 bb" style={{ padding: '12px 14px', minHeight: 60 }}>
                  <span className={`icbox icbox-s ${v.tint}`}><Icon name={v.icon} size="s" /></span>
                  <span className="col grow"><span className="t-sm w7">{t(v.name)}</span><span className="t-xs muted">{v.task}</span></span>
                  <span className={`badge ${v.badge}`}>{v.time}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="col g8">
            <span className="label">{t('Upcoming crop-stage reminders')}</span>
            <div className="row g8" style={{ overflowX: 'auto', paddingBottom: 4 }}>
              {[...REMINDERS, { when: done ? 'Within 7 days' : '15 Apr', cls: 'faint', name: 'Jahanara Begum', stage: 'Baseline photo' }].map((r) => (
                <div key={r.name} className="card-s col g4" style={{ padding: '10px 12px', minWidth: 150, background: '#fff' }}>
                  <span className={`t-xs w7 ${r.cls}`}>{t(r.when)}</span><span className="t-sm w6">{t(r.name)}</span><span className="t-xs faint">{t(r.stage)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="col g8">
            <span className="label">{t('Recent activity')}</span>
            <ol className="card p16 col">
              {activity.slice(0, 5).map((a, i) => (
                <li key={i} className="row start g12">
                  <span className="col" style={{ alignItems: 'center', width: 14, alignSelf: 'stretch' }}>
                    <span className="dot" style={{ background: a.dot, marginTop: 5 }} />
                    <span style={{ flex: 1, width: 2, background: 'var(--line)', margin: '4px 0' }} />
                  </span>
                  <span className="col g2" style={{ paddingBottom: 12 }}><span className="t-sm w6">{a.text}</span><span className="t-xs faint">{a.time}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
