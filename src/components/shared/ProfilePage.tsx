'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/shell/PageHeader';
import { Icon } from '@/components/ui/Icon';
import { Reveal } from '@/components/ui/Reveal';
import { ACCOUNT, PROFILE } from '@/lib/profile';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';
import { unreadFor, useChat } from '@/store/chat';

/** Simple profile page for the Insurer and MFI workspaces. */
export function ProfilePage({ ws }: { ws: 'insurer' | 'mfi' }) {
  const p = PROFILE[ws];
  const a = ACCOUNT[ws];
  const toast = useDemo((s) => s.pushToast);
  const { t, f } = useI18n();
  const unread = useChat((s) => unreadFor(s.threads, ws));
  const openPanel = useChat((s) => s.openPanel);
  const [alerts, setAlerts] = useState(() => Object.fromEntries(a.alerts.map((x) => [x.id, x.on])));
  const rows: [string, string][] = [[t('Organisation'), t(p.org)], [t('Office'), t(a.office)], [t('Email'), a.email], [t('Phone'), f.d(t(a.phone))], [t('Member since'), t(a.since)], [t('Access'), t(a.access)]];

  return (
    <div className="page">
      <PageHeader kicker={t(p.title)} title={t('Profile')} sub={t('Your account in this workspace')} />
      <div className="col g14 mt-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <Reveal className="card p16 col g12">
          <div className="row g12">
            <span className="icbox icbox-l tint c-forest" style={{ fontWeight: 800 }}>{p.ini}</span>
            <div className="col"><h2 className="h3">{t(p.user)}</h2><span className="t-xs muted">{t(p.role)}</span></div>
          </div>
          <dl className="card ovh m-0 kv-rows">
            {rows.map(([k, v]) => <div key={k} className="row between g12 bb" style={{ padding: '11px 14px' }}><dt className="t-sm muted none">{k}</dt><dd className="t-sm w7 m-0" style={{ textAlign: 'right', overflowWrap: 'anywhere' }}>{v}</dd></div>)}
          </dl>
        </Reveal>

        <div className="col g14">
          <Reveal index={1} className="card p16 col g12">
            <div className="col g2"><h2 className="h3">{t('Notify me when')}</h2><span className="t-xs muted">{t('Preferences stay in this browser tab for the demo.')}</span></div>
            <div className="card ovh kv-rows">
              {a.alerts.map((x) => (
                <div key={x.id} className="row between g12 bb" style={{ padding: '0 14px' }}>
                  <label htmlFor={`alert-${x.id}`} className="t-sm grow" style={{ minHeight: 48, display: 'flex', alignItems: 'center', cursor: 'pointer' }}>{t(x.label)}</label>
                  <input id={`alert-${x.id}`} type="checkbox" role="switch" checked={!!alerts[x.id]} onChange={(e) => setAlerts((s) => ({ ...s, [x.id]: e.target.checked }))} style={{ width: 20, height: 20, accentColor: 'var(--leaf)', cursor: 'pointer' }} />
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal index={2} className="col g10">
            <button type="button" className="btn btn-lg btn-outline" onClick={openPanel}><Icon name="msg" />{t('Open messages')}{unread > 0 ? ` · ${t('{n} unread', { n: f.d(unread) })}` : ''}</button>
            <button type="button" className="btn btn-lg btn-outline" onClick={() => toast('Demo: password and account changes are not connected', 'ok')}><Icon name="user" />{t('Edit account')}</button>
            <p className="t-xs faint">{t('There is no sign-in in this demo, so there is nothing to log out of.')}</p>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
