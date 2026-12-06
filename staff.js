// Station 93 - local Command Staff engine (offline; no network, no API, no dependencies).
// Claude's agents use Gmail, FireWorks, Drive and memory. This engine uses only the app's own
// records, and it never sends, Completes, invents a fact or puts patient details in chat/tasks.
// Pure functions: the PC (agents.js) and the tablet (index.html) pass plain state in and render
// the text. toolkit/staff-tests.js loads this same file in Node.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NerisStaff = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CLOSED = ['done', 'rejected', 'cancelled'];
  const arr = (x) => Array.isArray(x) ? x : Object.values(x || {});
  const str = (x) => String(x == null ? '' : x);
  const stageOf = (r) => str(r && r.stage) || '—';
  const isOpen = (r) => !!r && !['Completed', "Other's report"].includes(stageOf(r));
  const numOf = (r) => r ? (r.num || r.id || '') : '';
  const cadOf = (r) => str(r && r.cad);
  const label = (r) => r ? `${numOf(r)}${r.type ? ' ' + str(r.type) : ''}`.trim() : '';
  const dayOf = (s) => { const d = new Date(s || ''); return isNaN(d) ? '' : d.toLocaleDateString('en-US', {weekday: 'short', month: 'numeric', day: 'numeric'}); };
  const timeOf = (s) => { const d = new Date(s || ''); return isNaN(d) ? '' : d.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'}); };
  const crewOf = (r) => {
    if (!r) return '';
    if (str(r.crew).trim()) return str(r.crew).trim();
    return arr(r.unitcrew).map((u) => str(u.unit) + (arr(u.members).length ? ' (' + arr(u.members).length + ')' : '')).filter(Boolean).join(', ');
  };
  const approvalsOf = (r) => { const a = (r && r.approvals) || {}; return [a.a913 ? '913' : '', a.c9 ? 'C9' : ''].filter(Boolean); };
  const approved = (r) => approvalsOf(r).length > 0;
  const isTest = (r) => !!(r && (r.test || /^TEST/i.test(cadOf(r))));
  const typeOf = (r) => str(r && (r.type || r.call_type));
  const isMedical = (r) => /medical|ems|sick|fall|unconscious|chest|breath|diabet|seizure|overdose|trauma|injur|pain|mvc|motor vehicle|crash|lift/i.test(typeOf(r));
  const needsSheet = (r) => isMedical(r);

  const NAME = /\b(?:Mr|Mrs|Ms|Miss|Mister|Doctor|Dr)\.?\s+[A-Z][a-z]+/;
  const NAMED = /\b(?:patient|pt|resident|victim|driver|owner)\s+(?:named|name is|by the name of)\s+[A-Z][a-z]+/i;
  const NAMED_ALL = new RegExp(NAMED.source, 'gi');
  const PERSON = /\b([A-Z][a-z]{2,})\s+(?:was|is|had|has|said|stated|reported|refused|denied|signed|left|arrived|approved|approval|discharged|transported|presented|complained|requested|advised|evaluated|assessed|treated|found|seen|told)\b/g;
  const SAFE_CAPS = new Set(['Fire', 'Engine', 'Truck', 'Rescue', 'Medic', 'Medical', 'Dispatch', 'Call', 'Crew', 'Unit', 'Patient', 'Resident', 'Victim', 'Driver', 'Owner', 'Station', 'Command', 'North', 'South', 'East', 'West', 'Road', 'Street', 'Lane', 'Avenue', 'Highway', 'Hwy', 'County', 'State', 'Chief', 'Officer', 'Lieutenant', 'Captain', 'Emergency', 'Response', 'Alarm', 'Smoke', 'Vehicle', 'Scene', 'Care', 'Transport', 'Hospital', 'FireWorks', 'Bryx', 'NERIS', 'Argyle', 'DeFuniak', 'Florida', 'Test', 'Training', 'Department', 'District', 'Zone', 'Address', 'Location', 'Time', 'Date', 'Notes', 'Narrative', 'Report', 'Approval', 'Approved', 'Ready', 'Complete', 'Completed', 'Draft', 'Staged', 'Awaiting', 'Blocked', 'Review', 'Email', 'Gmail', 'Inbox', 'Reply', 'Shift', 'Briefing', 'Check', 'Mileage', 'Log', 'Odometer', 'Reading', 'Hours', 'Personnel', 'Missing', 'Homeowner', 'Neighbor', 'Bystander', 'Daughter', 'Son', 'Mother', 'Father', 'Wife', 'Husband', 'Family', 'Restaurant', 'Church', 'School', 'Store', 'Park', 'Lake', 'River', 'Bridge', 'Farm', 'Ranch', 'Apartments', 'Hotel', 'Motel', 'Plaza', 'Center', 'Mall', 'Airport', 'Nursing', 'Home', 'Alex', 'Bishop', 'Day', 'Reynolds', 'Taveras', 'Shiltz', 'Jonathan', 'Kenny', 'Charles', 'Trey']);
  ['One', 'Completing', 'Reporting', 'Claude', 'Freebuff', 'Nothing', 'This', 'That', 'There', 'Here', 'All', 'Every', 'Each', 'Any', 'Some', 'Most', 'None', 'Only', 'When', 'Where', 'What', 'Who', 'How', 'Why', 'Because', 'Before', 'After', 'Then', 'Now', 'Today', 'Tomorrow', 'Yesterday', 'First', 'Second', 'Next', 'Last', 'Both', 'Either', 'Neither', 'Another', 'Other', 'Others', 'Such', 'Same', 'Own', 'Very', 'Just', 'Also', 'Still', 'Even', 'Well', 'Yes', 'Okay', 'Caller', 'Reporter', 'Witness', 'Subject', 'Responder', 'Supervisor', 'Operator', 'Administrator', 'Battalion', 'Team', 'Group'].forEach((x) => SAFE_CAPS.add(x));
  const personName = (s) => {
    PERSON.lastIndex = 0;
    let m;
    while ((m = PERSON.exec(str(s)))) if (!SAFE_CAPS.has(m[1])) return true;
    return false;
  };
  const DOB = /\b(?:DOB|D\.O\.B\.|date of birth|born)\b/i;
  const CHAT_PHI = [
    /\b\d{1,3}\s?(?:yo|y\/o|y\.o\.|yr|yrs|year[- ]old|years old)\b/i,
    /\b(?:bp|blood pressure)\s*[:=]?\s*\d{2,3}\s*\/\s*\d{2,3}/i,
    /\b(?:hr|pulse|resp|rr|spo2|sp02|o2 sat|gcs|bgl|glucose|cbg)\s*[:=]?\s*\d{1,3}/i,
    NAME,
    NAMED,
    DOB,
  ];
  const hasChatPhi = (s) => CHAT_PHI.some((re) => re.test(str(s))) || personName(s);
  // Reporting is paused from AGENTS.md until Alex resumes it. Undefined means paused.
  const reportingPaused = (state) => !(state && state.reporting_paused === false);
  const pauseIntent = (text) => {
    const low = str(text).toLowerCase();
    if (/(resume|unpause|start) reporting/.test(low)) return false;
    if (/(pause|hold|stop) reporting/.test(low)) return true;
    return null;
  };
  // Chat is not the place for patient details. Local staff summarize records; if a free-text field
  // (a "needs" note or request label) carries a name, age, vitals or DOB, it is withheld here.
  const redact = (s) => str(s)
    .replace(/\b(?:Mr|Mrs|Ms|Miss|Mister|Doctor|Dr)\.?\s+[A-Z][a-z]+/g, '[name withheld]')
    .replace(NAMED_ALL, '[name withheld]')
    .replace(PERSON, (m, name) => SAFE_CAPS.has(name) ? m : m.replace(name, '[name withheld]'))
    .replace(/\b\d{1,3}\s?(?:yo|y\/o|y\.o\.|yr|yrs|year[- ]old|years old)\b/gi, '[age withheld]')
    .replace(/\b(?:bp|blood pressure)\s*[:=]?\s*\d{2,3}\s*\/\s*\d{2,3}/gi, '[vitals withheld]')
    .replace(/\b(?:hr|pulse|resp|rr|spo2|sp02|o2 sat|gcs|bgl|glucose|cbg)\s*[:=]?\s*\d{1,3}/gi, '[vitals withheld]')
    .replace(/\b(?:DOB|D\.O\.B\.|date of birth|born)\b[^\n.,;]{0,20}\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/gi, '[DOB withheld]');

  function openReports(state) {
    return arr(state && state.reports).filter((r) => r && !isTest(r) && isOpen(r));
  }
  function activeReminders(state) {
    return arr(state && state.reminders).filter((m) => m && !m.cleared && m.start).sort((a, b) => str(a.start).localeCompare(str(b.start)));
  }
  function openTasks(state) {
    return arr(state && state.tasks).filter((t) => t && !CLOSED.includes(str(t.status)));
  }

  // ---------- briefings and approvals ----------
  function briefing(state) {
    const open = openReports(state);
    const by = {};
    for (const r of open) by[stageOf(r)] = (by[stageOf(r)] || 0) + 1;
    const count = (s) => by[s] || 0;
    const ready = open.filter((r) => stageOf(r) === 'Ready to Complete');
    const aw = open.filter((r) => stageOf(r) === 'Awaiting C9');
    const noStage = open.filter((r) => !r.stage);
    const out = arr(state && state.apparatus).filter((a) => /out of service/i.test(str(a.status))).map((a) => a.unit || a.id).filter(Boolean);
    const rem = activeReminders(state).slice(0, 3);
    const tasks = openTasks(state);
    const lines = [];
    lines.push(`Open reports: ${count('Needs info')} Needs info · ${aw.length} Awaiting C9 · ${ready.length} Ready to Complete · ${count('Draft staged')} Draft staged · ${count('Blocked')} Blocked`);
    if (noStage.length) lines.push(`No stage set: ${noStage.map(numOf).join(', ')} - set the stage or ask QA.`);
    if (ready.length) lines.push(`Ready to Complete: ${ready.map((r) => `${numOf(r)}${approved(r) ? ' (' + approvalsOf(r).join('+') + ')' : ''}`).join(', ')}`);
    if (aw.length) lines.push(`Approvals waiting: ${aw.length} - ${aw.slice(0, 8).map((r) => `${numOf(r)}${approved(r) ? ' (' + approvalsOf(r).join('+') + ')' : ''}`).join(', ')}${aw.length > 8 ? ' +' + (aw.length - 8) : ''}`);
    if (out.length) lines.push(`Out of service: ${out.join(', ')}`);
    if (rem.length) lines.push(`Next reminders: ${rem.map((m) => `${dayOf(m.start)} ${timeOf(m.start)} · ${m.title}`).join(' | ')}`);
    lines.push(tasks.length ? `Open orders: ${tasks.length} - ${tasks.slice(0, 5).map((t) => t.order || t.id).join(' | ')}` : 'Open orders: none. Board clear.');
    if (reportingPaused(state)) lines.push('Reporting is paused - no narratives or stage work until you say "resume reporting" (or turn off Reporting paused in the chat).');
    lines.push('No email, FireWorks or report sending is done by local staff. Nothing is invented.');
    return lines.join('\n');
  }

  function approvals(state) {
    const open = openReports(state);
    const ready = open.filter((r) => stageOf(r) === 'Ready to Complete');
    const aw = open.filter((r) => stageOf(r) === 'Awaiting C9');
    const lines = [];
    if (ready.length) {
      lines.push(`Ready to Complete (${ready.length}):`);
      for (const r of ready) lines.push(`- ${numOf(r)} ${typeOf(r)}${approved(r) ? ' · approved by ' + approvalsOf(r).join(' and ') : ''}`);
    } else lines.push('Ready to Complete: none.');
    if (aw.length) {
      lines.push(`Awaiting C9 (${aw.length}):`);
      for (const r of aw.slice(0, 15)) lines.push(`- ${numOf(r)} · ${approved(r) ? 'approved by ' + approvalsOf(r).join(' and ') : 'no 913/C9 approval yet'}`);
      if (aw.length > 15) lines.push(`- +${aw.length - 15} more`);
    } else lines.push('Awaiting C9: none.');
    if (ready.length || aw.length) lines.push('Open a call for its needs note; local staff does not echo free-text notes in chat or tasks.');
    lines.push('One approval from 913 or C9 is enough. Completing is Alex\'s or Claude\'s job - local staff never Completes.');
    return lines.join('\n');
  }

  // ---------- QA / Safety ----------
  function qaReport(r, state) {
    if (!r) return {level: 'RETURN', lines: ['No call selected - pick one in the About box or include its number.']};
    const lines = [];
    let hold = false, ret = false;
    const text = `${str(r.notes)}\n${str(r.narrative)}`;
    if (NAME.test(text) || NAMED.test(text) || personName(text)) { hold = true; lines.push('HOLD - notes or narrative contain what looks like a patient name. Remove it.'); }
    if (DOB.test(text)) { hold = true; lines.push('HOLD - notes or narrative contain a date of birth. Remove it.'); }
    if (isTest(r)) lines.push('TEST call - dry run. CAD form and Bryx checks are skipped.');
    else {
      if (!/^2026-\d{8}$/.test(cadOf(r))) { ret = true; lines.push('CAD # is not in the 2026-00000NNN form.'); }
      if (r.cad_provisional) { ret = true; lines.push('CAD # is still a guess - confirm it in Bryx before staging.'); }
    }
    if (!typeOf(r)) { ret = true; lines.push('No dispatch call type.'); }
    if (!str(r.zone) || str(r.zone) === '—') { ret = true; lines.push('No zone yet.'); }
    if (!crewOf(r)) { ret = true; lines.push('No crew on the call - Alex says who rode.'); }
    if (!str(r.notes).trim() && !str(r.narrative).trim()) { ret = true; lines.push('No notes or narrative - there is nothing to check.'); }
    if (/\[\?\]/.test(str(r.narrative))) { ret = true; lines.push('Narrative still has [?] gaps.'); }
    if (!r.stage) { ret = true; lines.push('No stage set.'); }
    if (r.assigned_to === 'Jonathan Day' && !/day/i.test(str(r.oic))) { ret = true; lines.push('Assigned to J. Day but OIC is not Day.'); }
    if (needsSheet(r) && !str(r.sheet).trim()) { lines.push('Medical/lift/MVC call - no assessment sheet status recorded.'); }
    const level = hold ? 'HOLD' : ret ? 'RETURN' : 'PASS';
    if (!lines.length) lines.push('No gaps found in the record fields. Every narrative sentence still has to trace to Alex\'s notes.');
    lines.push('This is a field check, not a fact check: local staff cannot verify invented facts or see FireWorks.');
    return {level, lines};
  }

  function qaText(r, state) {
    const q = qaReport(r, state);
    return `QA ${numOf(r)} - ${q.level}\n${q.lines.map((x) => '- ' + x).join('\n')}`;
  }

  function qaOpen(state) {
    const open = openReports(state);
    const holds = [], returns = [], passes = [];
    for (const r of open) { const q = qaReport(r, state); (q.level === 'HOLD' ? holds : q.level === 'RETURN' ? returns : passes).push(numOf(r)); }
    const lines = [`QA all open - ${open.length} reports checked.`, `${holds.length} HOLD, ${returns.length} RETURN, ${passes.length} PASS.`];
    if (holds.length) lines.push(`HOLD: ${holds.join(', ')} - patient details need Alex.`);
    if (returns.length) lines.push(`RETURN: ${returns.slice(0, 30).join(', ')}${returns.length > 30 ? ' +' + (returns.length - 30) : ''} - each one still needs a field or a narrative gap.`);
    if (passes.length) lines.push(`PASS: ${passes.slice(0, 30).join(', ')}${passes.length > 30 ? ' +' + (passes.length - 30) : ''}`);
    lines.push('Use "QA this call" for the exact list on one call.');
    return lines.join('\n');
  }

  // ---------- Dispatch ----------
  function dispatchCheck(r, state) {
    if (!r) return 'Pick a call (About) or include its number. Dispatch can check a record but cannot read Bryx mail.';
    const lines = [`Dispatch check ${numOf(r)}${typeOf(r) ? ' · ' + typeOf(r) : ''}`];
    let n = 0;
    const all = arr(state && state.reports).filter((x) => x && x !== r && String(x.id) !== String(r.id));
    if (r.bryx_incident && all.some((x) => x.bryx_incident === r.bryx_incident)) { n++; lines.push('- Duplicate: another call already has Bryx incident ' + r.bryx_incident + '.'); }
    if (cadOf(r) && all.some((x) => cadOf(x) === cadOf(r))) { n++; lines.push('- Duplicate: another call already has CAD ' + cadOf(r) + '.'); }
    if (isTest(r)) lines.push('- TEST call - dry run; no real dispatch work.');
    else {
      if (!/^2026-\d{8}$/.test(cadOf(r))) { n++; lines.push('- CAD # is not in the 2026-00000NNN form.'); }
      if (r.cad_provisional) { n++; lines.push('- CAD # is provisional - confirm it in Bryx (CAD ID field, not FireWorks).'); }
    }
    if (!str(r.zone) || str(r.zone) === '—') { n++; lines.push('- No zone/district on the call - run the address in the Zone Map.'); }
    if (!crewOf(r)) { n++; lines.push('- No crew. Default is E906(#968) if Alex rode the engine; A903 only if he says he took it.'); }
    if (r.assigned_to === 'Jonathan Day' && !/day/i.test(str(r.oic))) { n++; lines.push('- Assigned to J. Day: Day should be OIC (Fire Chief), Bishop Member Making Report.'); }
    if (needsSheet(r) && !str(r.sheet).trim()) { n++; lines.push('- Medical/lift/MVC: an assessment sheet is expected. Local staff cannot fill or email it.'); }
    if (!n) lines.push('- No duplicate, CAD, zone or crew problem found in the record.');
    lines.push('This check uses the app record only - it cannot open Bryx or FireWorks.');
    return lines.join('\n');
  }

  // ---------- Logistics ----------
  const num = (v) => { const n = parseFloat(str(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; };
  function mileageCheck(state) {
    const logs = arr(state && state.mileage);
    const lines = [];
    if (!logs.length) return 'No mileage logs on this device yet.';
    for (const log of logs) {
      const v = str(log.vehicle || log.id || '?');
      const rows = arr(log.rows);
      const bad = [];
      let prev = null;
      rows.forEach((m, i) => {
        const beg = num(m.beg), end = num(m.end);
        if (beg == null || end == null) { bad.push(`row ${i + 1}: missing beginning or ending`); prev = end != null ? end : prev; return; }
        if (end <= beg) bad.push(`row ${i + 1}: ending ${end} is not above beginning ${beg}`);
        if (prev != null && Math.abs(beg - prev) > 0.05) bad.push(`row ${i + 1}: beginning ${beg} does not match the last ending ${prev}`);
        if (v === 'A903' && !/^\d{6}\.\d$/.test(str(m.end).trim())) bad.push(`row ${i + 1}: A903 ending should be 000000.0`);
        if (v === 'EG906' && (m.end_h == null || str(m.end_h).trim() === '')) bad.push(`row ${i + 1}: no engine hours`);
        if (m.comments && !/CAD|2026-|back in service|in service/i.test(str(m.comments))) bad.push(`row ${i + 1}: comment should be CAD # + incident type`);
        if (m.initials && str(m.initials).trim() !== 'AB#968') bad.push(`row ${i + 1}: initials are ${m.initials}, expected AB#968`);
        prev = end;
      });
      lines.push(`${v} page ${log.page || '?'} - ${rows.length} row${rows.length === 1 ? '' : 's'}${bad.length ? ': ' + bad.length + ' problem' + (bad.length === 1 ? '' : 's') : ': readings look consistent.'}`);
      for (const b of bad.slice(0, 6)) lines.push('  - ' + b);
      if (bad.length > 6) lines.push(`  - +${bad.length - 6} more`);
    }
    lines.push('Local staff never changes a reading. A suspected typo goes to Alex first.');
    return lines.join('\n');
  }

  function reminders(state) {
    const list = activeReminders(state);
    if (!list.length) return 'No open reminders or Department items.';
    const lines = [`Open reminders and Department items (${list.length}):`];
    for (const m of list.slice(0, 12)) lines.push(`- ${dayOf(m.start)} ${timeOf(m.start)} · ${m.title || 'Reminder'}${m.location ? ' · ' + m.location : ''}${m.kind ? ' · ' + m.kind : ''}`);
    if (list.length > 12) lines.push(`- +${list.length - 12} more`);
    lines.push('These are department items, not reports - they never go to FireWorks or email.');
    return lines.join('\n');
  }

  // ---------- App Engineer ----------
  function engineer(state) {
    const reports = arr(state && state.reports).filter((r) => r && !isTest(r));
    const open = reports.filter(isOpen);
    const noNotes = open.filter((r) => !str(r.notes).trim()).length;
    const noNarr = open.filter((r) => !str(r.narrative).trim()).length;
    const noCrew = open.filter((r) => !crewOf(r)).length;
    const provisional = open.filter((r) => r.cad_provisional).length;
    const noTimes = open.filter((r) => !r.resp || !Object.keys(r.resp || {}).length).length;
    const old = open.filter((r) => { const t = Date.parse(r.date || ''); return !isNaN(t) && (Date.now() - t) / 86400000 >= 7 && ['Needs info', 'Draft staged'].includes(stageOf(r)); }).length;
    const lines = ['App Engineer - proposals only. Nothing is changed by local staff.'];
    if (noNotes) lines.push(`- ${noNotes} open calls have no notes. Proposal: ask for one line of notes at Clear call.`);
    if (noNarr) lines.push(`- ${noNarr} open calls have no narrative. Proposal: offer the writing desk straight from the stage pill.`);
    if (noCrew) lines.push(`- ${noCrew} open calls have no crew. Proposal: prefill E906(#968) and make confirming crew part of Clear call.`);
    if (provisional) lines.push(`- ${provisional} open calls still have a provisional CAD #. Proposal: a CAD-confirm button on the Bryx card.`);
    if (noTimes) lines.push(`- ${noTimes} open calls have no en route / on scene times. Proposal: one-tap response stamps on the call sheet.`);
    if (old) lines.push(`- ${old} calls have sat at Needs info or Draft staged for 7+ days. Proposal: an age tag with a one-tap reminder.`);
    if (lines.length === 1) lines.push('- No obvious gap found in the app data. Proposal: keep it that way and re-check after the next shift.');
    lines.push('Every change is gated: say go in a chat before any app code is touched.');
    return lines.join('\n');
  }

  // ---------- Communications (no Gmail inside the app) ----------
  function comms(state) {
    const reqs = [];
    for (const r of arr(state && state.reports)) {
      for (const q of arr(r && r.requests)) if (q && !['done', 'closed', 'cancelled', 'declined'].includes(str(q.status))) reqs.push({r, q});
    }
    const lines = [];
    if (reqs.length) {
      lines.push(`Open requests in the app (${reqs.length}):`);
      for (const x of reqs.slice(0, 10)) lines.push(`- ${numOf(x.r)} · ${x.q.label || x.q.action || 'request'} · ${x.q.status || 'open'}`);
      if (reqs.length > 10) lines.push(`- +${reqs.length - 10} more`);
    } else lines.push('No open requests in the app.');
    lines.push('Local staff has no Gmail or Bryx access. Reading the inbox, drafting a reply and sending are done with Claude/Freebuff in a chat - and nothing is sent without Alex saying send.');
    return lines.filter(Boolean).join('\n');
  }

  // ---------- Report Writer (skeleton only; never invents) ----------
  function narrativeUnits(r) {
    const us = arr(r && r.unitcrew).map((u) => str(u.unit)).filter(Boolean);
    if (!us.length) us.push(...str(r && r.units).split(',').map((x) => x.trim()));
    const keep = us.filter((u) => /^(EG|E|A|R|RE|AS|TA)\d/i.test(u) && !/^MD|AVFD/i.test(u));
    return keep.map((u) => u.replace(/^EG/i, 'E')).join(' and ');
  }
  function writerSkeleton(r) {
    if (!r) return 'Pick a call (About) or include its number.';
    const units = narrativeUnits(r);
    return [
      `AVFD was dispatched to said address for [?emergent/non-emergent] ${typeOf(r) || '[call type]'}.`,
      `${units ? units + '[?numbers]' : '[?units]'} responded and arrived on scene.`,
      'PT is a [?age] [?sex] with chief complaints of [?complaint].',
      'PT vitals were [?vitals].',
      '[?what was found and done].',
      '[?how AVFD cleared].',
    ].join(' ');
  }
  function writerText(r) {
    if (!r) return 'Pick a call (About) or include its number.';
    return `Report Writer skeleton for ${label(r)} - not a narrative. It has no facts from Alex\'s notes, only placeholders:\n\n${writerSkeleton(r)}\n\nFill every [?] from your notes, or let Claude write it. Local staff never invents a fact.`;
  }

  // ---------- chat ----------
  function findReport(text, state, reportId) {
    const reports = arr(state && state.reports);
    if (reportId) { const hit = reports.find((r) => String(r.id) === String(reportId)); if (hit) return hit; }
    const s = str(text);
    const cad = /2026-\d{8}/.exec(s);
    if (cad) { const hit = reports.find((r) => cadOf(r) === cad[0]); if (hit) return hit; }
    let m = /#\s*(\d{1,4})/.exec(s);
    if (!m) m = /\b(\d{3})\b/.exec(s);
    if (m) {
      const n = Number(m[1]);
      const hit = reports.find((r) => Number(r.num) === n || Number(r.id) === n || cadOf(r).endsWith(String(n).padStart(3, '0')));
      if (hit) return hit;
    }
    return null;
  }

  function helpText() {
    return [
      'Local Command Staff - what I can answer from this device:',
      '- "brief" / "what needs me" - open calls, approvals, units and reminders',
      '- "approvals" - who is ready to Complete and who is still waiting',
      '- "QA 997" or "QA this call" - field check (names/DOB, CAD, OIC, gaps)',
      '- "QA all open" - every open report at once',
      '- "mileage" - readings, gaps and typos in both logs',
      '- "dispatch 997" - duplicate, CAD, zone, crew and sheet check',
      '- "draft 997" - a report-writer skeleton with [?] gaps only',
      '- "reminders" / "schedule" - station items and services',
      '- "improve" - App Engineer proposals (no code changes)',
      '- "resume reporting" / "pause reporting" - narrative and stage work (paused until you resume)',
      'I cannot read Gmail, Bryx or FireWorks, send email, Complete a report or change app code. Those stay with Alex and Claude/Freebuff in a chat.',
    ].join('\n');
  }

  function answerRaw(text, state, opts) {
    const s = str(text).trim();
    const low = s.toLowerCase();
    const r = findReport(s, state, opts && opts.report_id);
    // "CAD" alone is a dispatch question; "draft/QA ... CAD 948" is not.
    const dispatchAsk = /(dispatch|zone|duplicate|new call)/.test(low) || (/\bcad\b/.test(low) && !/(draft|narrative|write|skeleton|qa|quality|check|hold|return)/.test(low));
    const leadingWriter = /^\s*(?:draft|write)\b/.test(low);
    const writerAnswer = () => reportingPaused(state)
      ? {agent: 'writer', text: 'Reporting is paused. Say "resume reporting" or turn off Reporting paused in the chat before I draft a narrative. Nothing has been saved.'}
      : {agent: 'writer', text: writerText(r)};
    if (!s) return {agent: 'duty', text: 'Ask me for a brief, approvals, a QA check, mileage or reminders.'};
    if (hasChatPhi(s)) return {agent: 'duty', text: 'Leave patient details out of chat - no names, DOB, ages or vitals. Put them in the call notes or the narrative, never in chat or a task.'};
    const pause = pauseIntent(s);
    if (pause === false) return {agent: 'duty', text: 'Reporting resumed. Narratives and stage work can run again. Nothing is sent or Completed.', set_paused: false};
    if (pause === true) return {agent: 'duty', text: 'Reporting paused. No narratives or stage changes until you say resume reporting.', set_paused: true};
    if (/^(hi|hello|hey|good (morning|afternoon|evening)|yo|greetings)\b/.test(low)) return {agent: 'duty', text: 'Duty Officer on watch. Ask for a brief, approvals, QA, mileage, dispatch or reminders. Local staff answers from this device only - nothing is sent or Completed.'};
    if (/(what can you|help|who are you|capabilit|what do you do)/.test(low)) return {agent: 'duty', text: helpText()};
    if (/(email|gmail|inbox|bryx)/.test(low)) return {agent: 'comms', text: comms(state)};
    if (/(shift briefing|shift brief)/.test(low)) return {agent: 'logistics', text: briefing(state)};
    if (/(brief|rundown|sitrep|what needs me|status|where do we stand)/.test(low)) return {agent: 'duty', text: briefing(state)};
    if (/(approval|ready to complete|913|c9|chief|sign off)/.test(low)) return {agent: 'duty', text: approvals(state)};
    if (/(mileage|odometer|log ?book|readings|engine hours)/.test(low)) return {agent: 'logistics', text: mileageCheck(state)};
    if (/(reminder|schedule|plumbing|inspection|station event|meeting|department task)/.test(low)) return {agent: 'logistics', text: reminders(state)};
    if (dispatchAsk) return {agent: 'dispatch', text: dispatchCheck(r, state)};
    if (leadingWriter) return writerAnswer();
    if (/(qa|quality|check|hold|return)/.test(low)) {
      if (/(all|every|open)/.test(low) && !r) return {agent: 'qa', text: qaOpen(state)};
      if (r) return {agent: 'qa', text: qaText(r, state)};
      return {agent: 'qa', text: 'Pick a call (About) or include its number, or say "QA all open".'};
    }
    if (/(draft|narrative|write|skeleton)/.test(low)) return writerAnswer();
    if (/(improve|propos|suggest|fix|change|\bapp\b|application)/.test(low)) return {agent: 'engineer', text: engineer(state)};
    if (/(email|gmail|inbox|send|reply|message from|bryx)/.test(low)) return {agent: 'comms', text: comms(state)};
    if (r) return {agent: 'duty', text: `${label(r)} - ${stageOf(r)}.\nOpen the call for its needs note. Ask QA, Dispatch, Report Writer or Logistics about it, or say "brief".`};
    return {agent: 'duty', text: helpText()};
  }

  function answer(text, state, opts) {
    const a = answerRaw(text, state, opts);
    const out = {agent: a.agent, text: redact(a.text)};
    if ('set_paused' in a) out.set_paused = a.set_paused;
    return out;
  }

  // ---------- orders on the task board ----------
  function orderResultRaw(order, agent, report, state) {
    const s = str(order).trim();
    const low = s.toLowerCase();
    // "CAD" alone is a dispatch order; "draft/QA ... CAD 948" is not.
    const dispatchAsk = /(dispatch|zone|duplicate|new call)/.test(low) || (/\bcad\b/.test(low) && !/(draft|narrative|write|skeleton|qa|quality|check|hold|return)/.test(low));
    const leadingWriter = /^\s*(?:draft|write)\b/.test(low);
    const isT = /^TEST\b/i.test(s) || isTest(report);
    const pre = isT ? 'TEST - ' : '';
    const nameOf = (id) => ({duty: 'Duty Officer', comms: 'Communications', dispatch: 'Dispatch', writer: 'Report Writer', qa: 'QA / Safety', logistics: 'Logistics', engineer: 'App Engineer'}[id] || 'Duty Officer');
    const finish = (id, status, summary, detail, chain, approval) => ({
      agent: id,
      status,
      chain: [{by: 'Duty Officer', text: `Assigned to ${nameOf(id)}`}].concat(chain || []),
      result: {summary: pre + summary, detail: pre + detail},
      approval: approval || null,
      write: null,
    });
    const writerOrder = () => {
      if (!report) return finish('writer', 'blocked', 'No call selected', 'Pick the call when you give the order. The writer only makes a skeleton with [?] gaps.', [{by: 'Report Writer', text: 'Blocked: no call'}]);
      if (reportingPaused(state)) return finish('writer', 'blocked', 'Reporting is paused', 'No narrative or stage work while reporting is paused. Say "resume reporting" or turn off Reporting paused. Nothing was saved.', [{by: 'Duty Officer', text: 'Blocked: reporting is paused'}]);
      return Object.assign(finish('writer', 'done', `Skeleton ready for ${numOf(report)}`, isT ? 'TEST - dry run. No skeleton was saved and no record changed.' : 'A skeleton with [?] gaps was saved to the call for review. It contains no facts - fill every gap from Alex\'s notes, or let Claude write it. Local staff never invents a fact and never stages an email.', [{by: 'Report Writer', text: 'Made a skeleton only'}, {by: 'QA / Safety', text: 'Skeleton has [?] by design - not stageable'}]),
        {write: isT ? null : 'skeleton'});
    };

    if (/(send|email|gmail|inbox|reply to|bryx)/.test(low)) {
      return finish('comms', 'blocked', 'Needs a chat - local staff has no email or Bryx access', 'Reading or sending email or Bryx is outside this app. Say what you need in a chat with Claude/Freebuff; nothing is sent without Alex saying send.', [{by: 'Communications', text: 'Blocked: no Gmail or Bryx access in the offline app'}]);
    }
    if (/(complete in fireworks|complete it|mark completed|fireworks complete)/.test(low)) {
      return finish('duty', 'blocked', 'Completing stays with Alex or Claude', 'FireWorks is not reachable from this app. Local staff never Completes a report; 913 or C9 approval is still required.', [{by: 'Duty Officer', text: 'Blocked: FireWorks is external and gated'}]);
    }
    if (/(code|build|change the app|app change|fix the app)/.test(low) && !/(qa|check)/.test(low)) {
      return finish('engineer', 'blocked', 'Proposal only - no code changed', 'App changes are made in a chat after Alex says go. The App Engineer can list proposals on request.', [{by: 'App Engineer', text: 'Blocked: code changes are gated to a chat'}]);
    }

    if (/(mileage|odometer|log ?book|readings|engine hours)/.test(low)) {
      return finish('logistics', 'done', 'Mileage logs checked', mileageCheck(state), [{by: 'Logistics', text: 'Checked both logs; no reading changed'}]);
    }
    if (/(reminder|schedule|plumbing|inspection|station event|meeting|department task)/.test(low)) {
      return finish('logistics', 'done', 'Reminders and department items', reminders(state), [{by: 'Logistics', text: 'Listed open items'}]);
    }
    if (dispatchAsk) {
      if (!report) return finish('dispatch', 'blocked', 'No call selected', 'Pick the call when you give the order. Dispatch can check a record but cannot read Bryx mail.', [{by: 'Dispatch', text: 'Blocked: no call'}]);
      return finish('dispatch', 'done', `Dispatch check ${numOf(report)}`, dispatchCheck(report, state), [{by: 'Dispatch', text: `Checked ${numOf(report)}`}, {by: 'QA / Safety', text: 'Record fields checked before the Duty Officer'}]);
    }
    if (leadingWriter) return writerOrder();
    if (/(shift briefing|shift brief)/.test(low)) {
      return finish('logistics', 'done', 'Shift briefing', briefing(state), [{by: 'Logistics', text: 'Briefing from the app records'}]);
    }
    if (/(brief|rundown|sitrep|what needs me|status|where do we stand)/.test(low)) {
      return finish('duty', 'done', 'Duty Officer brief', briefing(state), [{by: 'Duty Officer', text: 'Briefing from the app records'}]);
    }
    if (/(approval|ready to complete|913|c9|chief|sign off)/.test(low)) {
      return finish('duty', 'done', 'Approval check', approvals(state), [{by: 'Duty Officer', text: 'Checked approvals in the app records'}]);
    }
    if (/(qa|quality|check|hold|return)/.test(low)) {
      if (!report && !/(all|every|open)/.test(low)) return finish('qa', 'blocked', 'No call selected', 'Pick the call when you give the order, or say "QA all open".', [{by: 'QA / Safety', text: 'Blocked: no call'}]);
      if (!report && /(all|every|open)/.test(low)) return finish('qa', 'done', 'QA checked every open report', qaOpen(state), [{by: 'QA / Safety', text: 'Checked all open reports'}]);
      const q = qaReport(report, state);
      const hold = q.level === 'HOLD';
      return finish('qa', hold ? 'awaiting_you' : 'done', `QA ${numOf(report)} - ${q.level}`, q.lines.map((x) => '- ' + x).join('\n'), [{by: 'QA / Safety', text: `QA ${numOf(report)}: ${q.level}`}], hold ? {action: 'other', text: `QA hold on ${numOf(report)} - patient details in notes or narrative`} : null);
    }
    if (/(draft|narrative|write|skeleton)/.test(low)) return writerOrder();
    if (/(improve|propos|suggest|fix|change|\bapp\b|application)/.test(low)) {
      return finish('engineer', 'done', 'App Engineer proposals', engineer(state), [{by: 'App Engineer', text: 'Proposals only; nothing changed'}]);
    }
    return finish('duty', 'done', 'No action taken', 'Local staff did not find a task it can do in that order. Say "help" for what it can answer, or give the order to a division.', [{by: 'Duty Officer', text: 'No matching local action'}]);
  }

  function orderResult(order, agent, report, state) {
    const out = orderResultRaw(order, agent, report, state);
    if (!out) return out;
    if (out.result) { out.result.summary = redact(out.result.summary); out.result.detail = redact(out.result.detail); }
    if (Array.isArray(out.chain)) out.chain = out.chain.map((c) => c && c.text ? Object.assign({}, c, {text: redact(c.text)}) : c);
    if (out.approval && out.approval.text) out.approval = Object.assign({}, out.approval, {text: redact(out.approval.text)});
    return out;
  }

  return {
    briefing, approvals, qaReport, qaText, qaOpen, dispatchCheck, mileageCheck, reminders,
    engineer, comms, writerSkeleton, writerText, findReport, answer, orderResult, hasChatPhi, redact, reportingPaused, pauseIntent, personName,
    openReports, activeReminders, openTasks,
  };
});
