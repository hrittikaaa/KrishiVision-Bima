'use client';

import Link from 'next/link';
import { Glass } from '@/components/ui/Glass';
import { Icon } from '@/components/ui/Icon';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/i18n';
import { useDemo } from '@/store/demo';

const REASONS = {
  reject: ['Photo not from the insured plot', 'Damage type not covered', 'Outside the 72-hour window', 'Duplicate or reused photo'],
  human: ['Request a field re-visit', 'Need another photo angle', 'Satellite evidence inconclusive', 'Possible duplicate claim'],
} as const;
const TITLE = { approve: 'Approve this claim?', human: 'Send for human review', reject: 'Reject this claim' } as const;
const CONFIRM = { approve: ['Confirm approval', 'btn-primary'], human: ['Escalate claim', 'btn-amber'], reject: ['Reject claim', 'btn-danger'] } as const;

export function DecisionPanel() {
  const { stage, dlg, reason, note, decided, patch, confirmDecision } = useDemo();
  const { t, f } = useI18n();
  const open = ['verifying', 'review', 'human'].includes(stage);
  const aiDone = stage !== 'verifying';
  const approvedish = stage === 'approved' || stage === 'paid';
  const locked = stage === 'verifying';
  const start = (k: 'approve' | 'human' | 'reject') => patch({ dlg: k, reason: '', note: '' });
  const rec = aiDone ? `${t('Approve — severe flash-flood loss, confidence {c}', { c: f.d('0.91') })}${stage === 'human' ? ` · ${t('escalated by reviewer: {why}', { why: t(decided || 'needs a closer look') })}` : ''}` : t('Pending — verification still running');

  return (
    <>
      <Glass className="sticky bottom-[88px] z-20 col g12 px-[18px] py-4 lg:bottom-3" style={{ ['--lg-r' as string]: '28px' }} aria-label={t('Claim decision')}>
        {open ? (
          <div className="row between wrap g12">
            <div className="col g2" style={{ minWidth: 0, flex: '1 1 280px' }}>
              <span className="label">{t('Claim decision · human reviewer required')}</span>
              <span className="t-sm"><b>{t('AI recommendation:')}</b> {rec}</span>
              <span className="t-xs muted">{t('Evidence: quality passed · same plot confirmed · severe damage classified · satellite flood corroborated. Missing or suspicious: none detected.')}</span>
            </div>
            <div className="row g8 wrap">
              <button type="button" className="btn btn-danger" onClick={() => start('reject')} disabled={locked}><Icon name="x-circle" />{t('Reject claim')}</button>
              <button type="button" className="btn btn-amber" onClick={() => start('human')} disabled={locked}><Icon name="user" />{t('Send for human review')}</button>
              <button type="button" className="btn btn-primary" onClick={() => start('approve')} disabled={locked}><Icon name="check-circle" />{t('Approve claim')}</button>
            </div>
          </div>
        ) : (
          <div className="row between wrap g12">
            <div className="row g12">
              <span className="icbox icbox-l" style={approvedish ? { background: 'var(--leaf-50)', color: 'var(--leaf-t)' } : { background: 'var(--coral-50)', color: 'var(--coral-t)' }}><Icon name={approvedish ? 'check-circle' : 'x-circle'} size="l" /></span>
              <div className="col g2">
                <span className="label">{t('Final human decision')}</span>
                <span className="h3">{approvedish ? t('Approved by Farhana Islam') : t('Rejected by Farhana Islam')}</span>
                <span className="t-xs muted">{t('14 Apr 2027, 11:06')} · {approvedish ? (stage === 'paid' ? t('Payout settled by the MFI and bKash transfer completed') : t('{amt} released to MFI settlement', { amt: f.money(30000) })) : t('Reason: {why}', { why: t(decided || 'not given') })}</span>
              </div>
            </div>
            <div className="row g8 wrap">
              <span className="badge b-gray" style={{ height: 28 }}>{t('AI recommended: Approve ({c})', { c: f.d('0.91') })}</span>
              <Link href="/insurer/claims/CLM-B27-0093/decision/" className="btn btn-sm btn-ghost"><Icon name="file-text" size="s" />{t('Decision letter')}</Link>
              <Link href={approvedish ? '/mfi/payouts/' : '/farmer/messages/'} className="btn btn-sm btn-outline">{approvedish ? t('Continue in MFI workspace') : t("See the farmer's notice")}<Icon name="arrow-r" size="s" /></Link>
            </div>
          </div>
        )}
      </Glass>

      <Modal open={!!dlg} onClose={() => patch({ dlg: null })} title={dlg ? t(TITLE[dlg]) : ''}>
        {dlg && (
          <div className="col g14">
            {dlg === 'approve' ? (
              <p className="t-sm muted">{t('Approving releases {a} to MFI settlement. The loan is settled first ({b}); the remaining {c} goes to the farmer\'s bKash. You are the named decision-maker; the AI only recommends.', { a: f.money(30000), b: f.money(26250), c: f.money(3750) })}</p>
            ) : (
              <div className="col g8">
                <span className="label">{t('Reason (required)')}</span>
                <div className="row g8 wrap" role="group" aria-label={t('Reason')}>
                  {REASONS[dlg].map((r) => <button key={r} type="button" className={`chip chip-s ${reason === r ? 'on' : ''}`} aria-pressed={reason === r} onClick={() => patch({ reason: r })}>{t(r)}</button>)}
                </div>
              </div>
            )}
            {dlg === 'reject' && <div className="row start g10 tint-coral r-m" style={{ padding: '10px 12px' }}><Icon name="alert" className="c-coral" /><span className="t-xs">{t('The farmer will be told the reason in plain Bangla by SMS, and the loan stays due.')}</span></div>}
            <label className="field"><span>{t('Note for the audit trail (optional)')}</span><textarea className="input" value={note} onChange={(e) => patch({ note: e.target.value })} /></label>
            <div className="row g10" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => patch({ dlg: null })}>{t('Cancel')}</button>
              <button type="button" className={`btn ${CONFIRM[dlg][1]}`} onClick={confirmDecision} disabled={dlg !== 'approve' && !reason}>{t(CONFIRM[dlg][0])}</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
