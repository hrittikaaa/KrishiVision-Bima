import { describe, expect, it } from 'vitest';
import { AI_STAGES, SAT_LAYER_LABELS, SAT_LEGEND, SAT_PANES } from '@/data/ai';
import { CLAIM_ROWS, STATUS_META, TYPE_ICON } from '@/data/claims';
import { PEOPLE, REPLIES, FALLBACK_REPLIES, DISPUTE_ACK, seedThreads } from '@/data/chat';
import { GUIDE_COPY } from '@/data/copy';
import { CAMERA_STAGES, CLAIM_TYPES, OFFICER, OFFICER_FARMERS, PHOTO_META, REMINDERS, REG_DEFAULT, TL_DATES, TL_LABELS, TL_QUALITY, TL_UPCOMING } from '@/data/farmers';
import { UNI, UPA, UPA_SHORT } from '@/data/geo';
import { IMG } from '@/data/images';
import { LOANS, SETTLE_ROWS, INSURER_NAME, MFI_NAME } from '@/data/loans';
import { claimEvents, CLAIM_IDS, claimInfo } from '@/lib/claimEvents';
import { disputeNotes, insurerActivity, mfiNotes, officerNotes } from '@/lib/activity';
import { guideFor, progressFor, traceFor } from '@/lib/derive';
import { insurerKpis } from '@/lib/insurer';
import { loanHistory, loansFor, mfiKpis, payoutQueue, payoutView, selectionInfo, settleRowsFor, settlementView } from '@/lib/mfi';
import { OFFICER_IMMERSIVE, BOTTOM_NAV, RAIL_NAV, WS_META, officerBar } from '@/lib/nav';
import { captureChecks, claimSteps, plotHint, regSummary, timelineFor } from '@/lib/officer';
import { alertsFor, enrolmentRows, gate, summaryModel } from '@/lib/pages';
import { ACCOUNT, PROFILE } from '@/lib/profile';
import { STAGES } from '@/lib/types';
import { BN, makeI18n, type I18n } from './core';

/** An English translator that remembers every key (and every part of a "a, b · c" list) it was asked for. */
function recorder() {
  const keys = new Set<string>();
  const en = makeI18n('en');
  const i: I18n = {
    ...en,
    t: (k, p) => { keys.add(k); return en.t(k, p); },
    tp: (s) => { s.split(/( · |, )/).forEach((x, n) => { if (n % 2 === 0) keys.add(x); }); return en.tp(s); },
  };
  return { i, keys, add: (...s: (string | undefined)[]) => s.forEach((x) => x && keys.add(x)), addList: (...s: string[]) => s.forEach((x) => x.split(/( · |, )/).forEach((y, n) => { if (n % 2 === 0) keys.add(y); })) };
}

// A key needs a Bangla entry when it carries words; bare numbers, ids and units do not (digits are converted at render).
const needsEntry = (k: string) => /[A-Za-z]{3}/.test(k.replace(/\{\w+\}/g, '')) && !/^[A-Z]{2,}[-A-Z0-9 ]*$/.test(k) && !/^[A-Z]{3}-[A-Z0-9-]+$/.test(k) && !/^(PLT|KVB|CLM|HU|DEMO)-/.test(k);

describe('bn dictionary covers text that reaches t() at render time', () => {
  it('library output across every stage', () => {
    const { i, keys } = recorder();
    for (const st of STAGES) {
      for (const on of [true, false]) {
        insurerActivity(st, i); mfiNotes(st, i); officerNotes(st, on, 2, i); alertsFor(st, on, 2, i);
        officerBar('/officer/claim/', st, 2, i);
      }
      traceFor(st, 3, i); guideFor(st, true); progressFor(st);
      insurerKpis(st, i); mfiKpis(st, true, i); mfiKpis(st, false, i);
      payoutView(st, i); loansFor(st, REG_DEFAULT); summaryModel(st, { lang: 'en', regDone: true }, i);
      claimSteps(st, 3, i);
      for (const id of CLAIM_IDS) claimEvents(id, st, i);
      for (const l of loansFor(st, { ...REG_DEFAULT, done: true })) loanHistory(l, st, i);
      for (const k of ['sat', 'flood'] as const) void k;
      payoutQueue(st).forEach((q) => { keys.add(q.status); keys.add(q.name); });
      settleRowsFor(st).forEach((r) => keys.add(r.status));
    }
    SETTLE_ROWS.forEach((r) => settlementView(r, i));
    UPA.forEach((u) => selectionInfo({ kind: 'upazila', name: u.name }, 'paid', i));
    UNI.forEach((u) => selectionInfo({ kind: 'union', name: u.name }, 'paid', i));
    captureChecks('fail', i); captureChecks('pass', i);
    for (const p of [{ pts: 0, stick: false, saved: false }, { pts: 2, stick: false, saved: false }, { pts: 4, stick: false, saved: false }, { pts: 4, stick: true, saved: false }, { pts: 4, stick: true, saved: true }]) { plotHint(p, true, i); plotHint(p, false, i); }
    regSummary(REG_DEFAULT, i);
    for (const w of ['rahim', 'jahanara'] as const) for (const st of ['none', 'queued', 'review'] as const) timelineFor(w, { stage: st, online: false, photos: 1, plotSaved: true, name: 'Jahanara Begum' }, i);
    enrolmentRows({ ...REG_DEFAULT, done: true }, false).forEach((r) => { keys.add(r.sync); keys.add(r.when); i.tp(r.village); });
    enrolmentRows(REG_DEFAULT, true).forEach((r) => { keys.add(r.sync); keys.add(r.when); i.tp(r.village); });
    expect([...keys].filter(needsEntry).filter((k) => !(k in BN))).toEqual([]);
  });

  it('data files rendered through t()', () => {
    const { keys, add, addList } = recorder();
    // claims
    for (const r of CLAIM_ROWS) { add(r.farmer, r.upazila, r.district, r.type, r.sev); addList(`${r.type.toLowerCase()}`); }
    Object.values(STATUS_META).forEach((m) => add(m.label));
    Object.keys(TYPE_ICON).forEach((k) => add(k));
    add('High', 'Medium', 'Low', 'Severe', 'Moderate');
    ['AI verified', 'Human review', 'Pending', 'Approved', 'Rejected', 'All', 'AI Verified', 'Human Review', 'Sunamganj', 'Netrokona', 'Kishoreganj', 'All types', 'Whole season', '10–12 Apr only'].forEach((k) => add(k));
    // AI + satellite
    for (const a of AI_STAGES) { add(a.title, a.sub, a.result.label); a.checks.forEach((c) => add(c.label, c.val)); }
    Object.values(SAT_LAYER_LABELS).forEach((l) => add(l));
    Object.values(SAT_PANES).flat().forEach((p) => add(p.tag, p.caption, p.img.alt));
    Object.values(SAT_LEGEND).flat().forEach((l) => add(l.label));
    Object.values(IMG).forEach((m) => add(m.alt));
    // guide
    Object.values(GUIDE_COPY).forEach((g) => add(g.title, g.text, g.cta));
    // officer
    OFFICER_FARMERS.forEach((f) => { add(f.name, f.status, f.photos); addList(f.place); if (f.plotPending) add(f.plot); });
    add('{n} plots to register', 'Walk the 4 corners', 'Fix the marker stick', 'Save the boundary', 'Plot registration steps');
    REMINDERS.forEach((r) => add(r.when, r.name, r.stage));
    add('Within 7 days', '15 Apr', 'Jahanara Begum', 'Baseline photo', OFFICER.name, OFFICER.area, OFFICER.device, ...Object.values(PHOTO_META));
    CAMERA_STAGES.forEach((c) => add(c.label));
    CLAIM_TYPES.forEach(([l]) => add(l, l.toLowerCase()));
    TL_LABELS.forEach((l) => add(l)); TL_DATES.forEach((d) => { add(d); add(d.replace(' 2027', '')); }); TL_QUALITY.forEach((q) => add(q)); TL_UPCOMING.forEach((u) => u && add(u));
    ['Sharp', 'Light', 'Field', 'Marker', 'GPS'].forEach((k) => add(k));
    ['Damage photo', 'Transplanting photo', 'Tillering photo', 'Flowering photo', 'Pre-harvest photo'].forEach((k) => add(k));
    // queue items seeded by the store
    ['Damage claim (draft)', 'Damage photo 1 of 2', 'Damage photo 2 of 2', 'Plot boundary', 'Flowering photo', 'Farmer enrolment'].forEach((k) => add(k));
    addList('Rahim Uddin · flash flood · 09:48', 'PLT-SUN-JML-0417-A · 09:42', 'PLT-SUN-JML-0417-A · 09:44', 'Shafiq Mia · 4 corners + marker stick', 'Rokeya Begum · PLT-SUN-JML-0398-A', 'Rahim Uddin · PLT-SUN-JML-0417-A · just now', 'Rahim Uddin · flood · just now');
    add('6 KB', '2.4 MB', '2.3 MB', '3 KB', '12 KB', '14 KB', '2.1 MB');
    // loans, geography
    LOANS.forEach((l) => { add(l.name, l.claim[0], l.rep[0]); addList(l.place); });
    SETTLE_ROWS.forEach((r) => add(r.name, r.status));
    UPA.forEach((u) => add(u.name)); Object.values(UPA_SHORT).forEach((u) => add(u)); UNI.forEach((u) => add(u.name));
    add(INSURER_NAME, MFI_NAME, `${INSURER_NAME} (demo)`, `${MFI_NAME} (demo)`, 'Sabuj General');
    addList('Haor Unnayan Sangstha · Jamalganj', 'Haor Unnayan Sangstha · Tahirpur', 'Shibpur, Fenarbak, Jamalganj');
    // chat
    Object.values(PEOPLE).forEach((p) => add(p.name, p.role, p.org));
    seedThreads().forEach((th) => { addList(th.title, th.sub); th.msgs.forEach((m) => add(m.text, m.at)); if (th.dispute) add(th.dispute.reason, th.dispute.at); });
    Object.values(REPLIES).flat().forEach((r) => add(r)); FALLBACK_REPLIES.forEach((r) => add(r)); add(DISPUTE_ACK, 'Just now', 'marked the dispute as resolved');
    CLAIM_IDS.forEach((id) => { const c = claimInfo(id); if (c) { add(c.farmer); addList(c.sub); } });
    // nav, profile, gates
    Object.values(WS_META).forEach((m) => add(m.label, m.device));
    // the Farmer workspace keeps its own Bangla (labelBn, FARMER_T), so it is left out here
    for (const [ws, items] of [...Object.entries(BOTTOM_NAV), ...Object.entries(RAIL_NAV)]) if (ws !== 'farmer') items.forEach((n) => add(n.label));
    Object.entries(PROFILE).forEach(([ws, p]) => { if (ws !== 'farmer') add(p.title, p.org, p.ph, p.user, p.role); });
    Object.values(ACCOUNT).forEach((a) => { add(a.office, a.since, a.access, a.phone); a.alerts.forEach((x) => add(x.label)); });
    (['insurer-decision', 'mfi-receipt', 'officer-revisit', 'demo-summary'] as const).forEach((p) => STAGES.forEach((st) => add(gate(p, st).reason)));
    void OFFICER_IMMERSIVE;
    expect([...keys].filter(needsEntry).filter((k) => !(k in BN))).toEqual([]);
  });
});
