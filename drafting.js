// Station 93 - Report Drafting desk (2.21.0)
// Runs inside the app as the Drafting view. It works on the app's real calls (S.reports) and saves through the
// app's own save / keep / sync flow, so nothing here has its own storage. It never emails and never Completes:
// the email and the FireWorks values are shown to copy, and approvals (913 OR C9) are recorded only.
(function () {
  'use strict';

  const EOR = 'EOR:ABishop#968';
  const TO = 'reports.avfd@gmail.com';
  // 2.28.2: exactly the FireWorks Incident Info > Action & Tactics options (read from FireWorks 12/06/2026) - nothing added
  const ACTIONS = {
    'No Action': ['Cancelled', 'No Incident Found', 'Staged / Standby'],
    'Command And Control': ['Accountability Officer Assigned', 'Establish Incident Command', 'Incident Assessment (360 Degree Visualization) Completed', 'Notify Other Agencies', 'PIO Assigned', 'Rapid Intervention Established', 'Safety Officer Assigned'],
    'Containment': ['Outside Fire Suppression - Dozer Fuel Break', 'Outside Fire Suppression - Hand Crew Fuel Break'],
    'Control Utilities': ['Control Utilities'],
    'Emergency Medical Care': ['No Patient / EMS Support', 'Patient Assessment', 'Patient Referral', 'Provide Advanced Life Support (ALS)', 'Provide Basic Life Support (BLS)', 'Provide Transport'],
    'Forcible Entry': ['Forcible Entry'],
    'Hazardous Situation Mitigation': ['Atmospheric Monitoring (Exterior / Fenceline)', 'Atmospheric Monitoring (Interior)', 'Decontamination', 'Earth Stabilization', 'Leak Stop', 'Remove Hazard', 'Spill Control', 'Structure Stabilization', 'Take Samples', 'Vehicle Electrical Disconnection', 'Vehicle Stabilization'],
    'Information Enforcement': ['Enforce Code Or Law', 'Provide Public Information', 'Refer To Proper AHJ'],
    'Investigation': ['Investigation'],
    'Ladders': ['Aerial Ladder Use', 'Ground Ladder Use'],
    'Non Structure Search': ['Body Recovery', 'Search Area of Collapse', 'Search Underground Infrastructure (Cave / Mine)', 'Search Waterway', 'USAR K9 Search', 'Wide Area / Outdoor Search'],
    'Personnel Contamination Reduction': ['Clean Cab Transport', 'On-Scene Contamination Reduction', 'PPE Washed Post-Incident'],
    'Provide Equipment': ['Provide Drone / Video Equipment', 'Provide Electrical Power', 'Provide Light', 'Provide Special Equipment'],
    'Provide Evacuation Support': ['Connected Interior Spaces', 'Large Area', 'Nearby Buildings', 'Remote Interior Spaces'],
    'Provide Services': ['Assist Animal', 'Assist Uninjured Person', 'Control Crowd', 'Control Traffic', 'Damage Assessment', 'Establish Landing Zone', 'Provide Apparatus/Water', 'Remove Water', 'Restore/Reset Alarm System', 'Restore Sprinkler System', 'Secure Property', 'Shut Down Alarm', 'Shut Down Sprinkler System'],
    'Salvage And Overhaul': ['Salvage And Overhaul'],
    'Search Structure': ['Door Initiated Search - Prior To Suppression', 'Door Initiated Search - During Suppression', 'Door Initiated Search - Post Suppression', 'Window Initiated Search - Prior To Suppression', 'Window Initiated Search - During Suppression', 'Window Initiated Search - Post Suppression'],
    'Suppression': ['Outside Fire Suppression - Establish Fire Lines', 'Outside Fire Suppression - Backburn', 'Outside Fire Suppression - Confinement', 'Outside Fire Suppression - Structure Protection', 'Outside Fire Suppression - Fire Control / Extinguishment', 'Outside Fire Suppression - Fire Retardant Drop From Aircraft', 'Outside Fire Suppression - Water Drop', 'Structural Fire Suppression - Interior', 'Structural Fire Suppression - Exterior', 'Structural Fire Suppression - Exterior and Interior'],
    'Ventilation': ['Horizontal - Prior To Suppression', 'Horizontal - During Suppression', 'Horizontal - Post Suppression', 'Hydraulic - Prior To Suppression', 'Hydraulic - During Suppression', 'Hydraulic - Post Suppression', 'Positive Pressure - Prior To Suppression', 'Positive Pressure - During Suppression', 'Positive Pressure - Post Suppression', 'Vertical - Prior To Suppression', 'Vertical - During Suppression', 'Vertical - Post Suppression']
  };
  const ACT_ALL = [].concat(...Object.values(ACTIONS));
  const OLD_ACT = {'Lift assist': 'Assist Uninjured Person', 'Standby': 'Staged / Standby', 'Patient care - BLS': 'Provide Basic Life Support (BLS)', 'Patient care - ALS assist': 'Provide Advanced Life Support (ALS)', 'Hazard removed': 'Remove Hazard', 'Traffic control': 'Control Traffic', 'Vehicle stabilization': 'Vehicle Stabilization'};
  const fwActs = (list) => (list || []).map((a) => OLD_ACT[a] || a).filter((a, i, arr) => ACT_ALL.includes(a) && arr.indexOf(a) === i);
  const SECTIONS = [['dk-basics', 'Call'], ['dk-times', 'Times'], ['dk-class', 'Classification'], ['dk-location', 'Location'], ['dk-units', 'Units & crew'], ['dk-narrative', 'Narrative']];
  const STAGE_TONE = {'Needs info': 'warn', 'Under Review': 'e', 'Draft staged': 'n', 'Awaiting C9': 'n', 'Ready to Complete': 'ok', 'Blocked': 'bad', "Other's report": 'out', 'Completed': 'out'};
  const PRIVATE = ['narrative', 'notes', 'ems', 'findings', 'outcome_text'];   // kept in the locked vault on the device, like notes
  const REAL_CAD = /^2026-\d{8}$/;
  const TEST_CAD = /^(2026-TEST\d{3}|TESTREPORT(-[A-Z0-9]+)?)$/;

  // ---------- small helpers ----------
  const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  function span(a, b) { const x = toMin(a), y = toMin(b); if (x == null || y == null) return null; let d = y - x; if (d < 0) d += 1440; return d; }
  const fmtDur = (m) => (m == null || m <= 0) ? '—' : m < 60 ? `${m}m` : `${Math.floor(m / 60)}h ${m % 60}m`;
  function fmt12(t) { const m = toMin(t); if (m == null) return '—'; const hh = Math.floor(m / 60), mm = m % 60; return `${hh % 12 || 12}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'PM' : 'AM'}`; }
  const fmtDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? `${m[2]}/${m[3]}/${m[1]}` : '—'; };
  const fmtStamp = (iso) => { if (!iso) return 'Not yet'; const d = new Date(iso); return isNaN(d) ? 'Not yet' : `${d.getMonth() + 1}/${d.getDate()} ${d.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})}`; };
  const hhmmOf = (iso) => { const d = new Date(iso); return iso && !isNaN(d) ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : ''; };
  const words = (s) => (String(s || '').trim().match(/\S+/g) || []).length;
  const clone = (x) => JSON.parse(JSON.stringify(x == null ? null : x));
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  function setPath(o, p, v) { const ks = p.split('.'); let t = o; for (let i = 0; i < ks.length - 1; i++) { if (t[ks[i]] == null || typeof t[ks[i]] !== 'object') t[ks[i]] = {}; t = t[ks[i]]; } t[ks[ks.length - 1]] = v; }

  // Patient names and dates of birth are flagged. Ages, vitals and findings are allowed.
  function phi(text) {
    const rules = [
      [/\b(Mr|Mrs|Ms|Miss|Mister)\.?\s+[A-Z][a-z]+/, 'a titled name'],
      [/\b(SSN|social security|medical record|MRN)\b/i, 'an identifier'],
      [/\bpatient(?:'s)?\s+name\b/i, 'a patient name'],
      [/\b(?:patient|PT)\s+(?:is|was|named)\s+[A-Z][a-z]+\s+[A-Z][a-z]+/, 'a patient name'],
      [/\b(DOB|D\.O\.B\.?|date of birth|born on)\b/i, 'a date of birth'],
      [/\bborn\s+(?:in\s+)?\d{1,2}\/\d{1,2}\/\d{2,4}/i, 'a date of birth']
    ];
    const hits = [];
    for (const [re, what] of rules) { const m = re.exec(text || ''); if (m) hits.push(`${what} ("${m[0].trim()}")`); }
    return hits;
  }

  let A = null;          // the app api for this mount
  let host = null;       // the view section
  let state = {filter: 'open', q: '', id: '', typeCat: '', locCat: ''};
  let d = null;          // working copy of the selected call
  let ro = false;        // locked (Under Review / Completed / locked by cleanup)
  let saveT = 0, keepT = 0, lastKept = '';
  const $ = (s) => host && host.querySelector(s);
  const h = (...a) => A.el(...a);
  const opt = (v, label, sel) => h('option', {value: v, text: label, selected: !!sel});

  // ---------- report <-> desk ----------
  function draftOf(r) {
    const resp = r.resp || {};
    const times = Object.assign({dispatch: '', enroute: '', onScene: '', controlled: '', cleared: ''}, r.times || {});
    // first look: fill the times from the dispatch and the response stamps (they are only saved once you edit them)
    if (!r.times) { times.dispatch = (r.time || '').slice(0, 5); times.enroute = hhmmOf(resp.enroute); times.onScene = hhmmOf(resp.onscene); times.cleared = hhmmOf(resp.cleared || r.cleared_at); }
    const deptUnits = deptList();
    return {
      id: r.id, cad: r.cad || '', num: r.num || '', date: r.date || '', type: r.type || '', alarm: r.alarm || '', emergency: r.emergency || '', risk: r.risk || '', shift: r.shift || '', stage: r.stage || 'Needs info', needs: r.needs || '', test: !!r.test,
      district: r.district || 'ARGYLE', zone: r.zone && r.zone !== '—' ? String(r.zone).replace(/\s*\(OUT\)$/, '') : '', zone_note: r.zone_note || '', aid: ({'Aid given': 'Aid Given', 'Aid received': 'Aid Received', 'Automatic aid': 'Aid Received'})[r.aid] || r.aid || '', aid_agency: r.aid_agency || '',
      times, ntypes: (r.ntypes || []).slice(0, 3), loc: r.loc || '', locmods: r.locmods || [], actions: fwActs(r.actions),
      area: r.area || '', cross: r.cross || '', la: r.la == null ? '' : String(r.la), lo: r.lo == null ? '' : String(r.lo), occupancy: r.occupancy || '', stories: r.stories || '',
      fire: Object.assign({cause: '', origin: '', damage: '', detectors: '', acres: ''}, r.fire || {}),
      ems: Object.assign({patients: '', age: '', vitals: '', outcome: '', transport: ''}, r.ems || {}),
      unitcrew: clone(Array.isArray(r.unitcrew) ? r.unitcrew : []).map((u) => Object.assign({unit: '', members: [], role: 'Primary', cleared: ''}, u)),
      others: A.units(r.units).filter((x) => !deptUnits.includes(x)).join(', '), oic: r.oic || '',
      findings: r.findings || '', outcome_text: r.outcome_text || '', narrative: r.narrative || '', narrative_src: r.narrative_src || '', notes: r.notes || '',
      approvals: Object.assign({a913: false, c9: false, a913_at: '', c9_at: ''}, r.approvals || {})
    };
  }
  // the fields the desk writes back to the report
  function patchOf(x) {
    const zone = String(x.zone || '').trim().toUpperCase();
    const others = A.units(x.others);
    const uc = x.unitcrew.filter((u) => u.unit);
    return {
      date: x.date, type: x.type.trim(), alarm: x.alarm, emergency: x.emergency, risk: x.risk, shift: x.shift, district: x.district, zone: zone ? (x.district === 'OUT' && !/\(OUT\)/.test(zone) ? zone + ' (OUT)' : zone) : '—', zone_note: x.zone_note,
      aid: x.aid, aid_agency: x.aid_agency.trim(), times: clone(x.times), ntypes: x.ntypes.slice(0, 3), loc: x.loc, actions: x.actions.slice(),
      area: x.area.trim().replace(/^\d+[A-Z]?\s+/, ''), cross: x.cross.trim(), la: x.la === '' ? null : Number(x.la), lo: x.lo === '' ? null : Number(x.lo), occupancy: x.occupancy.trim(), stories: String(x.stories || '').trim(),
      fire: clone(x.fire), ems: clone(x.ems), unitcrew: clone(uc), units: uc.map((u) => u.unit).concat(others).join(', '), crew: A.crewTextOf(uc), oic: x.oic.trim(),
      findings: x.findings, outcome_text: x.outcome_text, narrative: x.narrative, narrative_src: x.narrative_src, notes: x.notes
    };   // 2.25.0: approvals are never written by the desk's save - only by Claude's approvals or A.setApproval (Administrator + PIN)
  }
  const split = (x) => { const p = patchOf(x), t = {}; PRIVATE.forEach((k) => { t[k] = p[k]; delete p[k]; }); return {d: p, t}; };
  function deptList() { return Object.values(A.S.apparatus).map((a) => a.unit).filter(Boolean).concat(['AVFD', 'POV']); }
  const isTest = () => !!(d && d.test);
  const cadOk = (x) => x.test ? TEST_CAD.test(String(x.cad || '').trim()) : REAL_CAD.test(String(x.cad || '').trim());
  const typeLabel = (k) => A.ntLabel(k).split(' > ').pop();

  // ---------- saving: keep layer on every change, record within ~1.5 s ----------
  function touch() {
    if (!d || ro) return;
    setSaveState('busy');
    clearTimeout(keepT); keepT = setTimeout(keepNow, 300);
    clearTimeout(saveT); saveT = setTimeout(() => saveNow(true), 1500);
  }
  function keepNow() {
    clearTimeout(keepT); keepT = 0; if (!d || ro) return;
    const x = split(d); const j = JSON.stringify(x); if (j === lastKept) return; lastKept = j;
    A.keepPut('desk:' + d.id, x, {d: x.d});   // private text goes only to the locked vault
  }
  async function saveNow(quiet) {
    clearTimeout(saveT); saveT = 0; if (!d || ro) return null;
    keepNow();
    const saved = await A.saveReport(d.id, patchOf(d), quiet);
    if (saved) { A.keepDel('desk:' + d.id); lastKept = ''; setSaveState('ok'); renderQueue(); }
    else setSaveState('warn');
    return saved;
  }
  function flush() { if (saveT) saveNow(true); else keepNow(); }
  function setSaveState(s) {
    const st = $('#dkSave'); if (!st) return;
    st.className = 'dksave ' + s;
    st.textContent = s === 'busy' ? 'Saving…' : s === 'warn' ? 'Kept on this device - not saved to the call' : ro ? 'Read-only' : `Saved ${new Date().toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})}`;
  }

  // ---------- checks ----------
  function chronoIssue(t) {
    const pairs = [['dispatch', 'enroute', 'En route'], ['enroute', 'onScene', 'On scene'], ['dispatch', 'onScene', 'On scene'], ['onScene', 'controlled', 'Under control'], ['controlled', 'cleared', 'Cleared'], ['onScene', 'cleared', 'Cleared']];
    for (const [a, b, label] of pairs) { if (!t[a] || !t[b]) continue; const x = span(t[a], t[b]); if (x != null && x > 720) return `${label} (${fmt12(t[b])}) is more than 12 hours after ${fmt12(t[a])} - check the times.`; }
    return '';
  }
  const privText = (x) => [x.narrative, x.findings, x.outcome_text, x.notes, x.ems.vitals].join('\n');
  function checks() {
    const out = []; if (!d) return out; const t = d.times;
    const add = (id, label, sev, ok, sec, detail) => out.push({id, label, sev, ok: !!ok, sec, detail: detail || ''});
    const ok = cadOk(d);
    add('cad', d.test ? 'Test call number (2026-TEST###)' : 'CAD # from Bryx (2026-########)', 'req', ok, 'dk-basics', ok ? d.cad : d.test ? `"${d.cad}" - test calls use 2026-TEST###` : `"${d.cad || 'blank'}" - real calls use the CAD from Bryx`);
    add('date', 'Call date set', 'req', !!d.date, 'dk-basics');
    add('dtype', 'Dispatch call type', 'req', !!d.type.trim(), 'dk-basics');
    add('type', 'NERIS incident type (first is primary)', 'req', d.ntypes.length > 0, 'dk-class', d.ntypes.length ? `${d.ntypes.length} of 3` : 'Pick up to three');
    add('loctype', 'Location type', 'req', !!d.loc, 'dk-class');
    add('onscene', 'Dispatched and on-scene times', 'quality',   // 2.30.2: times are no longer required
       !!(t.dispatch && t.onScene), 'dk-times');
    add('chrono', 'Times are in order', 'quality', !chronoIssue(t), 'dk-times', chronoIssue(t));
    add('zone', 'District and zone resolved', 'req', !!(d.zone && d.district), 'dk-location', d.zone ? `${d.district} · ${d.zone}` : 'Use Find district & zone');
    add('oic', 'Officer in charge', 'req', !!d.oic.trim(), 'dk-units');
    const crewed = d.unitcrew.some((u) => u.unit && u.members.length);
    add('units', 'At least one unit with crew', 'req', crewed, 'dk-units', crewed ? '' : 'Add the unit and who rode');
    const w = words(d.narrative);
    add('narr', 'Narrative written', 'req', w > 0,   // 2.30.2: no minimum length
       'dk-narrative', w ? `${w} words` : 'Write it, or build it from the fields and check it');
    const gaps = (d.narrative.match(/\[[^\]]*\?\]/g) || []).length;
    add('gaps', 'No [?] gaps left in the narrative', 'req', !gaps, 'dk-narrative', gaps ? `${gaps} gap${gaps > 1 ? 's' : ''} to fill` : '');
    const hits = phi(privText(d));
    add('phi', 'No patient names or dates of birth', 'req', !hits.length, 'dk-narrative', hits.join('; '));

    add('find', 'Says what crews found on arrival', 'quality', /on arrival|arrived|found/i.test(d.narrative), 'dk-narrative');
    add('actions', 'Actions taken recorded', 'quality', d.actions.length > 0, 'dk-class');
    add('outcome', 'Outcome or disposition', 'quality', /no (civilian|firefighter|patient)|refus|transport|turned over|released|advised|cleared/i.test(d.narrative) || !!d.outcome_text.trim(), 'dk-narrative');
    const pts = Number(d.ems.patients || 0); const av = !!(String(d.ems.age).trim() && String(d.ems.vitals).trim());
    add('av', 'Age and vitals recorded (patient contact)', 'quality', !(pts > 0) || av, 'dk-location', pts > 0 && !av ? 'Add the age and a set of vitals' : '');
    // the app's own narrative rules (OIC, units named in the narrative, EOR line, typos, dates) - same as OK to Complete
    const p = patchOf(d); const rules = A.review(Object.assign({}, p, {type: d.type, notes: d.notes, narrative: d.narrative, ntypes: d.ntypes, loc: d.loc}), A.S.reports[d.id] || {});
    rules.forEach((x, i) => add('rule' + i, x.t, x.lvl === 'fix' ? 'req' : 'quality', false, /narrative|EOR|typo|name|birth/i.test(x.t) ? 'dk-narrative' : /crew|OIC|AS904/i.test(x.t) ? 'dk-units' : /zone|street/i.test(x.t) ? 'dk-location' : 'dk-basics', x.lvl === 'fix' ? 'App rule' : 'App rule - check'));

    const fire = d.ntypes.some((k) => k.startsWith('FIRE@@')); const structure = d.ntypes.some((k) => k.includes('STRUCTURE_FIRE'));
    add('damage', 'Loss estimate (fire calls)', 'neris', !fire || !!d.fire.damage, 'dk-location');
    add('aid', 'Aid given / received noted', 'neris', d.district === 'ARGYLE' || !!d.aid, 'dk-basics', d.district === 'ARGYLE' ? '' : 'Aid given to another district needs the agency');
    return out;
  }
  function score() {
    const list = checks(); const weight = {req: 4, quality: 2, neris: 1}; let total = 0, got = 0;
    for (const c of list) { total += weight[c.sev]; if (c.ok) got += weight[c.sev]; }
    const reqLeft = list.filter((c) => c.sev === 'req' && !c.ok).length; const raw = total ? Math.round(got / total * 100) : 0;
    return {pct: reqLeft ? Math.min(raw, 89) : raw, list, reqLeft, qLeft: list.filter((c) => c.sev === 'quality' && !c.ok).length, nLeft: list.filter((c) => c.sev === 'neris' && !c.ok).length};
  }

  // ---------- narrative builder: only what is in the fields; every gap is [?] ----------
  // 2.31.0: the built narrative follows Alex's own structure (the narrative skill, from ~50 of his sent reports):
  // dispatch line -> units responded and arrived -> what they found -> patient -> medics / outcome -> his closing line.
  // Only what is filled in is used; every gap is [?]. The email adds the AVFD units line and EOR:ABishop#968.
  const unitName = (u) => String(u || '').toUpperCase().replace(/^EG(?=\d)/, 'E').replace(/^AS(?=\d)/, 'A');
  const tagOf = (m) => { const c = Object.values(A.S.crew).find((x) => x.name === m); const n = c && c.number && c.number !== '—' ? String(c.number).replace(/^#/, '') : '';
    if (n) return `(#${n})`; const p = String(m || '').trim().split(/\s+/); return p.length > 1 ? `(${p[0][0]}.${p[p.length - 1]})` : p[0] ? `(${p[0]})` : ''; };
  const andList = (xs) => xs.length < 2 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];
  function compose() {
    const r = A.S.reports[d.id] || {}; const parts = [];
    const c = window.ST93Icons ? window.ST93Icons.code(d.type) : null;
    const lvl = d.emergency === 'Emergency' ? 'emergent' : d.emergency === 'Non Emergency' ? 'non-emergent' : c && c.level ? c.level.toLowerCase() : '';
    let type = String(d.type || '').replace(/\s*\([^)]*\)\s*$/, '').replace(/^\s*\d{1,2}[A-EΩO]\d{0,2}\s*$/i, '').trim();
    if (!type && d.ntypes[0]) type = typeLabel(d.ntypes[0]);
    type = type ? type.toLowerCase() : '[call type ?]';
    const road = /traffic|crash|collision|mvc|mva|vehicle|tree|road|highway|roadway|i-?10/i.test(d.type + ' ' + d.ntypes.join(' ')) || /STREET|ROADWAY|HIGHWAY/.test(d.loc || '');
    const where = /\bWCI\b/i.test(d.area || '') ? 'WCI Correctional Facility' : road ? 'said area' : 'said address';
    const aid = d.aid && !/^(none|no aid)?$/i.test(String(d.aid).trim()) ? (/given|mutual/i.test(d.aid) ? ' as mutual aid' : '') : '';
    parts.push(`AVFD was dispatched to ${where} for ${lvl ? lvl + ' ' : ''}${type}${aid}.`);
    const us = d.unitcrew.filter((u) => u.unit && !/^POV$/i.test(u.unit)).map((u) => { const tags = u.members.map(tagOf).filter(Boolean); return unitName(u.unit) + (tags.length > 1 ? ' ' : '') + tags.join(''); });
    const who = us.length ? andList(us) : '[unit ?]';
    const cancelled = r.cancelled || (r.resp || {}).cancelled;
    if (cancelled) {
      parts.push(`${who} responded and ${us.length > 1 ? 'were' : 'was'} cancelled en route by [?].`);
    } else {
      const found = String(d.findings || '').trim().replace(/[.\s]+$/, '');
      parts.push(`${who} responded and arrived on scene${found ? (/^(,|and\b|making|staging|staged|stood|to\b|with\b)/i.test(found) ? ' ' + found.replace(/^,\s*/, ', ') : ', ' + found.charAt(0).toLowerCase() + found.slice(1)) : ' [?]'}.`);
      const age = String(d.ems.age || '').trim(); const vit = String(d.ems.vitals || '').trim().replace(/[.\s]+$/, '');
      if (age) parts.push(`PT is a ${age} Y/O [?] with chief complaints of [?].`);
      if (vit) parts.push(`PT vitals were ${vit}.`);
      if (isFire() && d.fire.damage) parts.push(`Estimated loss is $${Number(d.fire.damage || 0).toLocaleString()}${d.fire.cause ? `, cause ${d.fire.cause.toLowerCase()}` : ''}.`);
      if (isFire() && d.fire.acres) parts.push(`Approximately ${d.fire.acres} acres burned.`);
      const out = String(d.outcome_text || '').trim();
      if (out) parts.push(out.replace(/[.\s]*$/, '.'));
      else if (/refus/i.test(d.ems.outcome || '')) parts.push('Medics arrived and eventually collected a patient refusal.');
      else if (String(d.ems.transport || '').trim() || /transport/i.test(d.ems.outcome || '')) parts.push('Medics arrived, conducted their assessments and transported the patient.');
      else parts.push('[outcome ?]');
    }
    parts.push('All AVFD units returned to service with nothing further.');
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }
  function buildNarrative() {
    if (!d || ro) return;
    const go = () => { d.narrative = compose(); d.narrative_src = 'generated'; $('#dk-narr').value = d.narrative; touch(); update(); A.toast('Built in your report style from the fields - check it and fill every [?]'); };
    if (words(d.narrative) > 30) A.confirm('Replace the narrative?', 'Replace what is in the narrative box with a draft built from the report fields? The draft only uses what is filled in and marks every gap [?].', 'Replace', go); else go();
  }

  // ---------- the desk ----------
  function field(label, path, attrs, cls) {
    const isSel = attrs && attrs.options; const isTa = attrs && attrs.rows;
    let i;
    if (isSel) { i = h('select', {'data-f': path, id: 'dkf-' + path.replace(/\./g, '-')}, attrs.options.map((o) => Array.isArray(o) ? opt(o[0], o[1]) : opt(o, o))); }
    else if (isTa) i = h('textarea', {'data-f': path, rows: attrs.rows, placeholder: attrs.placeholder || '', id: 'dkf-' + path.replace(/\./g, '-')});
    else i = h('input', Object.assign({'data-f': path, type: 'text', id: 'dkf-' + path.replace(/\./g, '-')}, attrs || {}));
    return h('label', {class: 'f ' + (cls || '')}, label, i);
  }
  const card = (id, eyebrow, title, hint, ...kids) => h('section', {class: 'dkcard', id}, h('header', {}, h('div', {}, h('p', {class: 'eyebrow', text: eyebrow}), h('h3', {text: title})), hint ? h('span', {class: 'hint', text: hint}) : null), ...kids);

  function build() {
    host.replaceChildren();
    host.classList.add('dk');
    const sel = h('select', {id: 'dkPick', 'aria-label': 'Call to draft', class: 'dkpick'});
    const queue = h('aside', {class: 'dkcol dkqueue'},
      h('div', {class: 'qhead'}, h('h2', {}, 'Draft queue ', h('span', {class: 'qcount', id: 'dkCount', text: '0'})),
        h('input', {type: 'search', id: 'dkQ', placeholder: 'Search CAD, street, type…', 'aria-label': 'Search calls', value: state.q}),
        h('div', {class: 'chips', id: 'dkFilters'})),
      sel,
      h('div', {class: 'callist', id: 'dkList', role: 'list'}),
      h('div', {class: 'queuefoot'}, h('button', {class: 'btn primary', type: 'button', text: '+ New call', onclick: () => A.newCall()}),
        h('p', {class: 'kbdhint'}, h('kbd', {text: 'Ctrl'}), '+', h('kbd', {text: 'S'}), ' save · ', h('kbd', {text: 'Alt'}), '+', h('kbd', {text: '↑'}), h('kbd', {text: '↓'}), ' switch call · ', h('kbd', {text: 'Ctrl'}), '+', h('kbd', {text: '↵'}), ' copy email')));

    const stageSel = h('select', {id: 'dkStage', 'aria-label': 'Report stage'});
    const doc = h('section', {class: 'dkcol dkdoc'},
      h('div', {class: 'dochead'},
        h('div', {class: 'docid'}, h('p', {class: 'eyebrow', text: 'Emergency response report · draft'}), h('div', {class: 'dktitlerow'}, h('span', {class: 'cico big', id: 'dkIco'}), h('h2', {id: 'dkTitle', text: 'No call selected'})), h('p', {class: 'docsub', id: 'dkSub', text: '—'})),
        h('div', {class: 'doctools'}, h('div', {class: 'metrics', id: 'dkChips'}),
          h('div', {class: 'row'}, h('span', {class: 'dksave ok', id: 'dkSave', role: 'status', text: ''}), stageSel,
            h('button', {class: 'btn', type: 'button', id: 'dkOpen', text: 'Call sheet', title: 'Assessment sheet and OK to Complete', onclick: () => d && A.openCall(d.id)}),
            h('button', {class: 'btn', type: 'button', id: 'dkPrint', text: 'Print report', onclick: printSheet}),
            h('button', {class: 'btn danger', type: 'button', id: 'dkDel', text: 'Delete call', title: 'Officers only - your PIN is asked', onclick: () => { if (!d) return; const id = d.id; clearTimeout(saveT); clearTimeout(keepT); saveT = keepT = 0; A.deleteCall(id, () => { if (d && d.id === id) { d = null; state.id = ''; A.store.set('desk_call', ''); } }); }})))),
      h('div', {class: 'dklock', id: 'dkLock', hidden: true}),
      h('nav', {class: 'sectionnav', id: 'dkNav', 'aria-label': 'Report sections'}),
      h('div', {id: 'dkForm', class: 'dkform'},
        card('dk-basics', '01 · Dispatch', 'Call details', 'The CAD # and date come from Bryx. Change the CAD on the call itself.',
          h('div', {class: 'row impbar'}, h('button', {class: 'btn imp', type: 'button', id: 'dkImportCad', text: 'IMPORT CAD / BRYX DATA', title: 'Find this call in the Bryx dispatch emails and the PC\'s Bryx pop-up and fill the report fields you pick; FireWorks data can be asked of Claude', onclick: importData}),
            h('span', {class: 'hint', text: 'Bryx dispatch email · Bryx pop-up · FireWorks (via Claude)'})),
          h('div', {class: 'fgrid'},
            field('CAD #', 'cad', {readonly: true, tabindex: '-1', class: 'locked'}), field('Call #', 'num', {readonly: true, tabindex: '-1', class: 'locked'}), field('Call date', 'date', {type: 'date'}),
            field('Emergency / Non Emergency', 'emergency', {options: [['', '—'], 'Emergency', 'Non Emergency']}),
            field('Risk Category', 'risk', {options: [['', '—'], 'Low', 'Moderate', 'Significant', 'Maximum']}),
            field('Shift', 'shift', {options: [['', '—'], 'Vol-Day', 'Vol-Night']}),
            field('Dispatch call type', 'type', {placeholder: 'Fall (17B02)'}, 'w2'),
            field('District', 'district', {options: [['', '—'], '01', '02', '03', '04', 'ARGYLE', 'OUT']}),
            field('Zone', 'zone', {options: [['', '—'], 'EAST', 'NORTH', 'OUT', 'SOUTH', 'WEST']}),
            field('Mutual Aid', 'aid', {options: [['', '—'], 'Aid Given', 'Aid Received', 'None']}),
            field('Aid agency / unit', 'aid_agency', {placeholder: 'LVFD, WCFR…'}, 'w3')),
          h('section', {class: 'dkresp', id: 'dkResp', 'aria-label': 'Response'})),   // 2.28.0: the response strip sits at the bottom of the Dispatch card
        card('dk-times', '02 · Times', 'Response timeline', '24-hour, from the dispatch log. First look fills in from the dispatch and your response stamps.',
          h('div', {class: 'fgrid'},
            field('Dispatched', 'times.dispatch', {type: 'time'}), field('En route', 'times.enroute', {type: 'time'}), field('On scene', 'times.onScene', {type: 'time'}),
            field('Under control', 'times.controlled', {type: 'time'}), field('Cleared', 'times.cleared', {type: 'time'}),
            h('div', {class: 'w3 metricrow', id: 'dkTimeMetrics'})),
          h('div', {class: 'tl'}, h('div', {id: 'dkTl'}), h('p', {class: 'timewarn', id: 'dkTimeWarn', hidden: true}))),
        card('dk-class', '03 · Classification', 'NERIS incident & location type', 'Same lists as FireWorks. Up to three incident types; the first is primary.',
          h('div', {class: 'fgrid'},
            h('div', {class: 'full'}, h('p', {class: 'eyebrow'}, 'Incident types ', h('span', {class: 'hint', id: 'dkTypeCount'})), h('div', {class: 'ntsel', id: 'dkTypeSel'})),
            h('div', {class: 'full row'}, h('input', {id: 'dkTypeSearch', type: 'search', placeholder: 'Search incident types…', 'aria-label': 'Search incident types', style: 'max-width:320px'}), h('span', {class: 'hint', text: 'Pick a category, then a type.'})),
            h('div', {class: 'full ntcats', id: 'dkTypeCats'}), h('div', {class: 'full ntpanel', id: 'dkTypePanel'})),
          h('div', {class: 'fgrid'},
            h('label', {class: 'f w2'}, 'Location type - category', h('select', {id: 'dkLocCat', 'aria-label': 'Location category'})),
            h('label', {class: 'f w2'}, 'Location type', h('select', {id: 'dkLocType', 'aria-label': 'Location type'}))),
          h('div', {class: 'actgroup'}, h('span', {}, 'Actions taken ', h('span', {class: 'hint', text: '- tap all that apply (they go to FireWorks)'})), h('div', {class: 'actwrap', id: 'dkActions'}))),
        card('dk-location', '04 · Location & detail', 'Where it happened', 'Street only in Area, as FireWorks expects. The coordinates give the district and zone.',
          h('div', {class: 'fgrid'},
            field('Area (street)', 'area', {placeholder: 'Hurley Dr'}, 'w2'), field('Cross street / landmark', 'cross', {placeholder: 'at US 90'}, 'w2'),
            field('Latitude', 'la', {inputmode: 'decimal', placeholder: '30.7665'}), field('Longitude', 'lo', {inputmode: 'decimal', placeholder: '-86.1239'}),
            h('div', {class: 'w2', style: 'display:flex;align-items:flex-end'}, h('button', {class: 'btn', type: 'button', id: 'dkZoneBtn', style: 'width:100%', text: 'Find district & zone', onclick: lookupZone})),
            h('div', {class: 'w2 zonebox', id: 'dkZoneInfo'}),
            field('Occupancy', 'occupancy', {placeholder: 'Single-family dwelling'}), field('Stories', 'stories', {inputmode: 'numeric', placeholder: '1'})),
          h('fieldset', {class: 'fieldset', id: 'dkFireSet', hidden: true}, h('legend', {text: 'Fire detail'}),   // 2.28.1: shown only for a Fire incident type
             h('div', {class: 'fgrid'},
            field('Loss estimate ($)', 'fire.damage', {inputmode: 'numeric'}), field('Acres (wildland)', 'fire.acres', {inputmode: 'decimal'}))),
          h('fieldset', {class: 'fieldset'}, h('legend', {text: 'EMS detail - no names, no date of birth'}), h('div', {class: 'fgrid'},
            field('Patients', 'ems.patients', {inputmode: 'numeric', placeholder: '0'}), field('Patient age', 'ems.age', {inputmode: 'numeric'}),
            field('Vitals at contact', 'ems.vitals', {placeholder: 'BP · HR · RR · SpO2'}, 'w2'),
            field('Transporting unit', 'ems.transport', {placeholder: 'MD4'}, 'w2')),
            h('p', {class: 'hint', text: 'Age, vitals and findings belong in the report. Never a name or date of birth. Like notes, these stay in the locked part of this device and are removed once the report is Completed.'}))),
        card('dk-units', '05 · Resources', 'Units, crew & command', 'Units and crew are the call\'s own - the same list the call sheet uses.',
          h('div', {class: 'unitlist', id: 'dkUnits'}),
          h('div', {class: 'row'}, h('select', {id: 'dkAddUnit', 'aria-label': 'Add a unit', style: 'width:auto'}),
            h('button', {type: 'button', class: 'btn', id: 'dkImport', title: 'Import active units and their crew from the Crew tab', text: 'Import units & crew', onclick: importCrew}), h('span', {class: 'unitsum', id: 'dkUnitSum'})),
          h('div', {class: 'fgrid'}, field("Other agencies' units", 'others', {placeholder: 'MD4'}, 'w2'), field('OIC', 'oic', {list: 'dkRoster', placeholder: 'Bishop'}), h('label', {class: 'f'}, 'Crew total', h('input', {id: 'dkCrewTotal', readonly: true, tabindex: '-1', class: 'locked', 'aria-label': 'Crew total'})),
            h('datalist', {id: 'dkRoster'}))),
        card('dk-narrative', '06 · Narrative', 'The report narrative', 'Dry, chronological, third person: what was dispatched, what was found, what was done, how it ended.',
          h('div', {class: 'fgrid'},
            field('On arrival…', 'findings', {rows: '2', placeholder: 'making contact with the patient inside the home / staged until medics arrived'}, 'full'),
            field('Outcome / disposition', 'outcome_text', {rows: '2', placeholder: 'Medics arrived and took over patient care.'}, 'full')),
          h('div', {class: 'narrwrap'},
            h('div', {class: 'narrbar'}, h('div', {class: 'row'}, h('button', {class: 'btn primary', type: 'button', id: 'dkBuild', text: 'Build narrative from the report', onclick: buildNarrative}), h('span', {class: 'hint', text: 'Uses only the fields above. Gaps show as [?].'})), h('span', {class: 'wc', id: 'dkWc'})),
            h('p', {class: 'genbanner', id: 'dkGen', hidden: true, text: 'Generated - check it. This draft was built from the report fields only. Read every sentence, fill every [?], and fix anything that is not what happened.'}),
            h('textarea', {id: 'dk-narr', 'data-f': 'narrative', spellcheck: 'true', 'aria-label': 'Report narrative', placeholder: 'AVFD was dispatched to…'}),
            h('div', {class: 'narrhints', id: 'dkNarrHints'}),
            h('p', {class: 'hint', text: `The email is built from this text only: To ${TO}, subject = full CAD #, body = narrative, a blank line, AVFD units (apparatus with fire numbers), a blank line, then ${EOR}.`})),
          field('Private notes - not in the report, not emailed (no patient names)', 'notes', {rows: '3'}, 'full'))));

    const side = h('aside', {class: 'dkcol dkside'},
      h('div', {class: 'dkcard'},
        h('div', {class: 'ringwrap'}, h('div', {class: 'ringbox'}, svgRing(), h('b', {id: 'dkScore', text: '0%'})), h('div', {class: 'readytxt'}, h('b', {id: 'dkScoreTitle', text: 'Nothing to check'}), h('span', {id: 'dkScoreNote', text: 'Pick a call from the queue.'}))),
        h('div', {class: 'checks', id: 'dkChecks'}), h('p', {class: 'checksum', id: 'dkChecksSum'})),
      h('div', {class: 'dkcard'}, h('header', {}, h('div', {}, h('p', {class: 'eyebrow', text: 'Report email'}), h('h3', {text: 'Ready to copy'}))),
        h('div', {class: 'emailbox'}, h('div', {class: 'emrow'}, h('b', {text: 'To'}), h('span', {text: TO})), h('div', {class: 'emrow'}, h('b', {text: 'Subject'}), h('span', {id: 'dkSubj', text: '—'})), h('pre', {id: 'dkBody'})),
        h('div', {class: 'sidefoot'}, h('button', {class: 'btn primary', type: 'button', id: 'dkCopyEmail', text: 'Copy email', onclick: () => copy(emailFull(), 'Report email')}), h('button', {class: 'btn', type: 'button', id: 'dkCopyNarr', text: 'Copy narrative', onclick: () => copy(d && d.narrative, 'Narrative')})),
        h('p', {class: 'sidenote', text: 'Copy only. The app never sends the email - that is done in a Neris chat after your OK.'})),
      h('div', {class: 'dkcard'}, h('header', {}, h('div', {}, h('p', {class: 'eyebrow', text: 'Approvals'}), h('h3', {text: '913 or C9'}))),
        h('label', {class: 'apprrow'}, h('input', {type: 'checkbox', id: 'dkA913'}), h('span', {}, h('b', {text: '913'}), ' - Lieutenant approved', h('small', {id: 'dkA913At', text: 'Not yet'}))),
        h('label', {class: 'apprrow'}, h('input', {type: 'checkbox', id: 'dkAC9'}), h('span', {}, h('b', {text: 'C9'}), ' - Chief 9 approved', h('small', {id: 'dkAC9At', text: 'Not yet'}))),
        h('p', {class: 'apprtext', id: 'dkApprText'}),
        h('button', {class: 'btn blue', type: 'button', id: 'dkSendAppr', text: 'Send for approval', onclick: sendAppr}),
        h('button', {class: 'btn go', type: 'button', id: 'dkReady', text: 'Mark Ready to Complete', onclick: markReady})),
      h('div', {class: 'dkcard'}, h('header', {}, h('div', {}, h('p', {class: 'eyebrow', text: 'Hand-off'}), h('h3', {text: 'What FireWorks receives'}))),
        h('div', {class: 'fwlist', id: 'dkFw'}),
        h('div', {class: 'sidefoot'}, h('button', {class: 'btn', type: 'button', text: 'Copy values', onclick: copyFw})),
        h('p', {class: 'sidenote', text: 'In FireWorks order, with your standing defaults. Display only - nothing is sent to FireWorks or Completed from the app.'})));

    host.append(h('div', {class: 'dkgrid'}, queue, doc, side));

    // wiring
    stageSel.addEventListener('change', () => { if (!d || ro) return; d.stage = stageSel.value; touch(); update(); });
    $('#dkQ').addEventListener('input', (e) => { state.q = e.target.value; renderQueue(); });
    sel.addEventListener('change', () => select(sel.value));
    $('#dkTypeSearch').addEventListener('input', renderTypes);
    $('#dkLocCat').addEventListener('change', (e) => { state.locCat = e.target.value; renderLocType(); });
    $('#dkLocType').addEventListener('change', (e) => { if (!d || ro) return; d.loc = e.target.value; touch(); update(); });
    $('#dkAddUnit').addEventListener('change', (e) => { const v = e.target.value; if (!v || !d || ro) return; const u = {unit: v, members: [], role: d.unitcrew.length ? 'Support' : 'Primary', cleared: ''}; const me = Object.values(A.S.crew).find((c) => c.name === A.me()); if (me && A.units(me.assigned).includes(v)) u.members.push(me.name); d.unitcrew.push(u); touch(); renderUnits(); update(); });
    $('#dkA913').addEventListener('change', (e) => setAppr('a913', e.target.checked));
    $('#dkAC9').addEventListener('change', (e) => setAppr('c9', e.target.checked));
    host.addEventListener('input', onField);
    host.addEventListener('change', onField);
  }
  function svgRing() {
    const ns = 'http://www.w3.org/2000/svg'; const s = document.createElementNS(ns, 'svg'); s.setAttribute('class', 'ring'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('aria-hidden', 'true');
    const c1 = document.createElementNS(ns, 'circle'); c1.setAttribute('class', 'bg'); const c2 = document.createElementNS(ns, 'circle'); c2.setAttribute('class', 'fg'); c2.id = 'dkRing';
    [c1, c2].forEach((c) => { c.setAttribute('cx', '50'); c.setAttribute('cy', '50'); c.setAttribute('r', '42'); });
    c2.setAttribute('stroke-dasharray', '263.9'); c2.setAttribute('stroke-dashoffset', '263.9'); s.append(c1, c2); return s;
  }
  function onField(e) {
    const el = e.target.closest('[data-f]'); if (!el || !d || ro) return;
    if (e.type === 'input' && el.tagName === 'SELECT') return;
    if (e.type === 'change' && el.tagName !== 'SELECT' && el.type !== 'time' && el.type !== 'date') return;
    setPath(d, el.dataset.f, el.value);
    if (el.dataset.f === 'narrative' && d.narrative_src === 'generated') d.narrative_src = 'edited';
    touch(); update();
  }

  // ---------- queue ----------
  function rows() {
    const q = state.q.trim().toLowerCase();
    return Object.values(A.S.reports).filter((r) => {
      if (state.filter === 'Tests') { if (!r.test) return false; } else if (r.test) return false;
      if (state.filter === 'open') { if (r.stage === 'Completed' || r.stage === "Other's report") return false; }
      else if (state.filter !== 'Tests' && r.stage !== state.filter) return false;
      if (!q) return true;
      return [r.cad, r.num, r.type, r.area, r.zone, r.district, (r.ntypes || []).map(typeLabel).join(' '), r.units].join(' ').toLowerCase().includes(q);
    }).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || (Number(b.num) || 0) - (Number(a.num) || 0));
  }
  function renderQueue() {
    if (!host) return;
    const filters = [['open', 'All open'], ['Needs info', 'Needs info'], ['Under Review', 'Under Review'], ['Draft staged', 'Draft staged'], ['Awaiting C9', A.SL('Awaiting C9')], ['Ready to Complete', 'Ready'], ['Blocked', 'Blocked'], ['Completed', 'Completed'], ['Tests', 'Tests']];
    $('#dkFilters').replaceChildren(...filters.map(([v, label]) => h('button', {class: 'chip' + (state.filter === v ? ' on' : ''), type: 'button', text: label, onclick: () => { state.filter = v; A.store.set('desk_filter', v); renderQueue(); }})));
    const list = rows(); $('#dkCount').textContent = String(list.length);
    const box = $('#dkList'); box.replaceChildren();
    const sel = $('#dkPick'); sel.replaceChildren(opt('', list.length ? 'Pick a call…' : 'No calls match'), ...list.map((r) => opt(r.id, `${r.test ? r.cad : '#' + (r.num || '')} · ${r.type || 'New call'} · ${A.SL(r.stage || '')}`, d && r.id === d.id)));
    if (!list.length) { box.append(h('p', {class: 'hint', style: 'padding:14px 4px', text: state.q || state.filter !== 'open' ? 'Nothing matches that filter.' : 'No open calls. Everything is Completed.'})); return; }
    for (const r of list) {
      const tone = STAGE_TONE[r.stage] || 'out'; const t = r.times || {};
      const resp = span(t.dispatch || (r.time || '').slice(0, 5), t.onScene || hhmmOf((r.resp || {}).onscene));
      const locked = A.LOCKED_ST(r.stage) || r.locked;
      const ic = window.ST93Icons ? window.ST93Icons.info(r, typeLabel, (k) => A.NT.cats[k.split('@@')[0]] || '') : {kind: 'unknown', group: 'none', title: r.type || 'New call', sub: '', neris: true};
      box.append(h('button', {class: 'callitem' + (d && r.id === d.id ? ' on' : ''), type: 'button', role: 'listitem', style: `--sc:var(--dk-${tone})`, onclick: () => select(r.id)},
        h('span', {class: 'cico g-' + ic.group, title: window.ST93Icons ? window.ST93Icons.NAME[ic.kind] : ''}, window.ST93Icons ? window.ST93Icons.svg(ic.kind, 22) : null),
        h('span', {class: 'cibody'},
          h('span', {class: 'ci-top'}, h('span', {class: 'ci-cad', text: (locked ? '🔒 ' : '') + (r.test ? 'TEST' : r.num ? `#${r.num}` : 'new')}), h('span', {class: 'ci-date', text: (r.date || '').slice(5).replace('-', '/')})),
          h('span', {class: 'ci-type', title: ic.cat ? `${ic.cat} > ${ic.title}` : ic.title, text: ic.title}),
          ic.sub || !ic.neris || ic.level ? h('span', {class: 'ci-disp'}, ic.level ? h('span', {class: 'lvl ' + (ic.level === 'Emergent' ? 'em' : 'ne'), text: ic.level}) : null, [ic.sub ? 'Dispatch: ' + ic.sub : '', ic.neris ? '' : 'NERIS type not set'].filter(Boolean).join(' · ')) : null,
          h('span', {class: 'ci-addr', title: [r.area, r.cross].filter(Boolean).join(' ')}, h('span', {class: 'ci-pin', 'aria-hidden': 'true', text: '⌖'}),
            h('span', {text: [[r.area, r.cross].filter(Boolean).join(' '), r.zone && r.zone !== '—' ? r.zone : ''].filter(Boolean).join(' · ') || 'No address yet'})),
          h('span', {class: 'ci-meta'}, h('span', {class: 'pill ' + tone, text: A.SL(r.stage || '')}), h('span', {class: 'ci-sub', text: [r.test ? r.cad : '', resp != null ? `resp ${fmtDur(resp)}` : ''].filter(Boolean).join(' · ')})))));
    }
  }

  // ---------- selecting ----------
  function select(id) {
    if (d && d.id !== id) flush();
    const r = A.S.reports[id]; if (!r) { d = null; showEmpty(); return; }
    d = draftOf(r);
    ro = !!(r.locked || (A.LOCKED_ST(r.stage) && !A.isUnlocked(id)));
    if (!ro) { const k = A.keepGet('desk:' + id); if (k && k.d && String(k.at) > String(r._mod || '')) { Object.assign(d, draftFromPatch(k.d, k.t || {})); setTimeout(() => { A.toast('Restored desk changes that were not saved yet - saving now'); touch(); }, 0); } }
    lastKept = ''; state.id = id; A.store.set('desk_call', id); state.typeCat = '';
    state.locCat = '';
    fillForm(); update(); renderQueue();
    setSaveState(ro ? 'ro' : 'ok');
  }
  function draftFromPatch(p, t) {
    const x = Object.assign({}, p, t); const out = {};
    ['date', 'type', 'alarm', 'emergency', 'risk', 'shift', 'district', 'zone_note', 'aid', 'aid_agency', 'loc', 'area', 'cross', 'occupancy', 'stories', 'oic', 'findings', 'outcome_text', 'narrative', 'narrative_src', 'notes'].forEach((k) => { if (k in x) out[k] = x[k] == null ? '' : x[k]; });
    if ('zone' in x) out.zone = x.zone === '—' ? '' : String(x.zone || '').replace(/\s*\(OUT\)$/, '');
    if ('la' in x) out.la = x.la == null ? '' : String(x.la); if ('lo' in x) out.lo = x.lo == null ? '' : String(x.lo);
    ['times', 'fire', 'ems', 'approvals'].forEach((k) => { if (x[k]) out[k] = Object.assign({}, d[k], x[k]); });
    if (Array.isArray(x.ntypes)) out.ntypes = x.ntypes; if (Array.isArray(x.actions)) out.actions = x.actions;
    if (Array.isArray(x.unitcrew)) { out.unitcrew = x.unitcrew; const dl = deptList(); out.others = A.units(x.units).filter((u) => !dl.includes(u)).join(', '); }
    return out;
  }
  function showEmpty() {
    $('#dkTitle').textContent = 'No call selected'; $('#dkSub').textContent = Object.keys(A.S.reports).length ? 'Pick a call from the queue.' : 'No calls on this device yet.';
    $('#dkForm').hidden = true; $('#dkNav').hidden = true; $('#dkLock').hidden = true;
    host.querySelector('.dkside').hidden = true; $('#dkChips').replaceChildren(); $('#dkStage').hidden = true; $('#dkOpen').hidden = true; $('#dkPrint').hidden = true; $('#dkDel').hidden = true;
  }

  function fillForm() {
    $('#dkForm').hidden = false; $('#dkNav').hidden = false; host.querySelector('.dkside').hidden = false; $('#dkOpen').hidden = false; $('#dkPrint').hidden = false;
    { const r0 = A.S.reports[d.id] || {}; $('#dkDel').hidden = !A.isOfficer() || (!d.test && (r0.locked || A.LOCKED_ST(r0.stage))); }
    host.querySelectorAll('[data-f]').forEach((el) => { const v = getPath(d, el.dataset.f);
      // 2.28.2: a value no longer on a list (e.g. "Transported by A903") is shown, marked, so it is not silently wiped - pick another to replace it
      if (el.tagName === 'SELECT') { el.querySelectorAll('option.legacy').forEach((o) => o.remove()); if (v && ![...el.options].some((o) => o.value === v)) el.append(h('option', {class: 'legacy', value: v, text: v + ' (no longer a choice)'})); }
      el.value = v == null ? '' : v; });
    $('#dkRoster').replaceChildren(...Object.values(A.S.crew).filter((c) => c.name).map((c) => A.lastName(c.name)).filter((v, i, a) => a.indexOf(v) === i).sort().map((n) => opt(n, n)));
    // stage: officers may change it here, as on the call sheet; Under Review only comes from OK to Complete
    const st = $('#dkStage'); st.hidden = false;
    st.replaceChildren(...A.STAGES.filter((s) => s !== 'Under Review' || d.stage === 'Under Review').map((s) => opt(s, A.SL(s), s === d.stage)));
    st.disabled = ro || !A.isOfficer(); st.title = A.isOfficer() ? 'Report stage' : 'Officers can change the stage';
    // read-only lock
    const form = $('#dkForm'); form.inert = ro; form.classList.toggle('ro', ro);
    const lk = $('#dkLock'); lk.hidden = !ro;
    if (ro) {
      const r = A.S.reports[d.id]; const rev = r.stage === 'Under Review';
      lk.className = 'dklock' + (rev ? ' rev' : '');
      const ap = rev && r.approval_sent_at;
      lk.replaceChildren(h('b', {text: ap ? '🔒 Awaiting approval - read-only' : rev ? '🔒 Under review - read-only' : '🔒 Completed - read-only'}),
        h('span', {class: 'hint', text: ap ? `Sent for approval ${fmtStamp(r.approval_sent_at)}. PIN-locked until the approval status changes - 913 or C9 sent back by Claude, or ticked in Approvals by an Administrator. Only an Administrator can unlock it by hand.` : rev ? 'Claude and the agents are reviewing this report. It unlocks by itself when Claude hands it back with its next status.' : r.locked ? 'Completed in FireWorks. Patient details were removed from the app; FireWorks keeps the report.' : 'This report is Completed. Open the call and unlock it with your PIN if something has to change.'}),
        r.locked || (ap && !A.isAdmin()) ? null : h('button', {class: 'btn primary', type: 'button', text: ap ? 'Administrator unlock' : 'Unlock with PIN', onclick: async () => { const id = d.id; if (await A.unlock(id)) select(id); }}),
        h('button', {class: 'btn', type: 'button', text: 'Call sheet', onclick: () => A.openCall(d.id)}));
    }
    renderTypes(); renderLocType(); renderActions(); renderUnits(); renderResp();
  }

  function renderTypes() {
    if (!d) return;
    const sel = $('#dkTypeSel'); sel.replaceChildren();
    if (!d.ntypes.length) sel.append(h('span', {class: 'hint', text: 'No incident types yet - pick up to three below.'}));
    d.ntypes.forEach((k, i) => sel.append(h('span', {class: 'ntchip' + (i === 0 ? ' primary' : '')},
      h('button', {class: 'ntstar' + (i === 0 ? ' on' : ''), type: 'button', title: i === 0 ? 'Primary type' : 'Make primary', text: i === 0 ? '★' : '☆', onclick: () => { d.ntypes.splice(d.ntypes.indexOf(k), 1); d.ntypes.unshift(k); touch(); renderTypes(); update(); }}),
      h('span', {class: 'lbl', text: typeLabel(k), title: A.ntLabel(k)}),
      h('button', {class: 'ntx', type: 'button', title: 'Remove', 'aria-label': 'Remove ' + typeLabel(k), text: '✕', onclick: () => { d.ntypes = d.ntypes.filter((y) => y !== k); touch(); renderTypes(); update(); }}))));
    $('#dkTypeCount').textContent = `${d.ntypes.length} of 3`;
    const cats = $('#dkTypeCats');
    cats.replaceChildren(h('button', {class: 'ntcat' + (state.typeCat === '' ? ' on' : ''), type: 'button', text: 'All', onclick: () => { state.typeCat = ''; renderTypes(); }}),
      ...Object.entries(A.NT.cats).map(([k, v]) => h('button', {class: 'ntcat' + (state.typeCat === k ? ' on' : ''), type: 'button', text: v, onclick: () => { state.typeCat = k; renderTypes(); }})));
    const q = ($('#dkTypeSearch').value || '').toLowerCase(); const panel = $('#dkTypePanel'); panel.replaceChildren();
    const chosen = new Set(d.ntypes); let n = 0;
    for (const [key, label] of A.NT.types) {
      const [c, g] = key.split('@@');
      if (state.typeCat && c !== state.typeCat) continue;
      if (q && !`${label} ${A.NT.groups[g] || g} ${A.NT.cats[c] || c}`.toLowerCase().includes(q)) continue;
      panel.append(h('button', {class: 'ntbtn' + (chosen.has(key) ? ' on' : ''), type: 'button', text: label, disabled: chosen.has(key) || d.ntypes.length >= 3, title: `${A.NT.cats[c] || c}${g ? ' · ' + (A.NT.groups[g] || g) : ''}`,
        onclick: () => { if (d.ntypes.length >= 3) return; d.ntypes.push(key); touch(); renderTypes(); update(); }}));
      if (++n >= 120) break;
    }
    if (!n) panel.append(h('span', {class: 'hint', text: 'No types match that search.'}));
  }
  function renderLocType() {
    if (!d) return;
    const catSel = $('#dkLocCat'), typeSel = $('#dkLocType'); const cur = d.loc ? d.loc.split('@@')[0] : '';
    catSel.replaceChildren(opt('', 'All categories'), ...Object.entries(A.LT.cats).map(([k, v]) => opt(k, v)));
    catSel.value = state.locCat || cur;
    typeSel.replaceChildren(opt('', '— choose one —'), ...A.LT.types.filter(([k]) => !catSel.value || k.split('@@')[0] === catSel.value).map(([k, v]) => opt(k, v)));
    typeSel.value = d.loc || '';
  }
  // 2.31.0: actions are dropdowns grouped by the incident type - the groups that fit the call's NERIS type come first,
  // everything else is under "Other actions". A group with a ticked action always shows.
  const ACT_FOR = {
    MEDICAL: ['Emergency Medical Care', 'No Action', 'Provide Services', 'Command And Control'],
    FIRE: ['Suppression', 'Command And Control', 'Containment', 'Ventilation', 'Search Structure', 'Salvage And Overhaul', 'Forcible Entry', 'Ladders', 'Control Utilities', 'Investigation', 'Provide Evacuation Support', 'Personnel Contamination Reduction', 'No Action'],
    HAZSIT: ['Hazardous Situation Mitigation', 'Control Utilities', 'Provide Evacuation Support', 'Command And Control', 'Provide Services', 'Information Enforcement', 'No Action'],
    RESCUE: ['Hazardous Situation Mitigation', 'Emergency Medical Care', 'Non Structure Search', 'Forcible Entry', 'Provide Equipment', 'Command And Control', 'Provide Services', 'No Action'],
    PUBSERV: ['Provide Services', 'Information Enforcement', 'Emergency Medical Care', 'Provide Equipment', 'No Action'],
    NOEMERG: ['No Action', 'Provide Services', 'Information Enforcement'],
    LAWENFORCE: ['Provide Services', 'Information Enforcement', 'Command And Control', 'No Action']};
  const actOpen = new Set();
  function renderActions() {
    if (!d) return;
    const cats = [...new Set(d.ntypes.map((k) => String(k).split('@@')[0]))];
    const fit = cats.length ? [...new Set([].concat(...cats.map((c) => ACT_FOR[c] || [])))] : [];
    const has = (g) => ACTIONS[g].some((a) => d.actions.includes(a));
    const groups = Object.keys(ACTIONS); const top = fit.length ? fit.filter((g) => ACTIONS[g]) : groups; const rest = fit.length ? groups.filter((g) => !top.includes(g)) : [];
    const grp = (g) => { const n = ACTIONS[g].filter((a) => d.actions.includes(a)).length;
      const det = h('details', {class: 'actgroup' + (n ? ' has' : ''), open: actOpen.has(g) || undefined}, h('summary', {}, h('span', {text: g}), n ? h('b', {class: 'actn', text: String(n)}) : null),
        h('div', {class: 'actgrid'}, ACTIONS[g].map((a) => h('button', {class: 'act' + (d.actions.includes(a) ? ' on' : ''), type: 'button', text: a, 'aria-pressed': d.actions.includes(a) ? 'true' : 'false',
          onclick: () => { d.actions = d.actions.includes(a) ? d.actions.filter((x) => x !== a) : d.actions.concat([a]); actOpen.add(g); touch(); renderActions(); update(); }}))));
      det.addEventListener('toggle', () => { if (det.open) actOpen.add(g); else actOpen.delete(g); }); return det; };
    const kids = [h('p', {class: 'hint acthint', text: fit.length ? `Actions for ${cats.map((c) => (window.NERIS_TYPES && window.NERIS_TYPES.cats[c]) || c).join(' / ')} - tap a group to open it.` : 'Pick a NERIS incident type to see the actions that fit it. Tap a group to open it.'})].concat(top.map(grp));
    const restHas = rest.filter(has);
    if (rest.length) { const o = h('details', {class: 'actother', open: actOpen.has('__other') || undefined}, h('summary', {text: `Other actions (${rest.length} groups)${restHas.length ? ' · ' + restHas.length + ' in use' : ''}`}), ...rest.map(grp));
      o.addEventListener('toggle', () => { if (o.open) actOpen.add('__other'); else actOpen.delete('__other'); }); kids.push(o); }
    $('#dkActions').replaceChildren(...kids);
  }
  // 2.27.0: Import - pick active units and their crew from the Crew tab, merged into this draft (nothing removed)
  function importCrew() {
    if (!d || ro) return; if (!A.importCrew) { A.toast('Update the app to use Import'); return; }
    const id = d.id;
    A.importCrew(id, d.unitcrew, (pk) => {
      if (!d || d.id !== id) return;
      for (const p of pk) {
        let u = d.unitcrew.find((x) => x.unit === p.unit);
        if (!u) { u = {unit: p.unit, members: [], role: d.unitcrew.length ? 'Support' : 'Primary', cleared: ''}; d.unitcrew.push(u); }
        for (const m of p.members) if (!u.members.includes(m)) u.members.push(m);
      }
      touch(); renderUnits(); update(); A.toast('Imported: ' + pk.map((p) => p.unit + (p.members.length ? ` (${p.members.length})` : '')).join(', '));
    });
  }
  const crewCount = () => d ? d.unitcrew.reduce((n, u) => n + (u.unit ? u.members.length : 0), 0) : 0;
  function renderUnits() {
    if (!d) return;
    const box = $('#dkUnits'); box.replaceChildren();
    if (!d.unitcrew.length) box.append(h('p', {class: 'hint', text: 'No units yet - add the first one below.'}));
    d.unitcrew.forEach((u, i) => {
      // 2.28.2: no unit role - FireWorks has no such question
      const add = h('select', {'aria-label': 'Add a member to ' + u.unit, style: 'width:auto'}, opt('', '+ Add member'), Object.values(A.S.crew).filter((c) => c.name && !u.members.includes(c.name)).sort((a, b) => a.name.localeCompare(b.name)).map((c) => opt(c.name, c.name + (c.number && c.number !== '—' ? ` (#${c.number})` : ''))));
      add.addEventListener('change', () => { if (add.value) { u.members.push(add.value); touch(); renderUnits(); update(); } });
      const clr = h('input', {type: 'time', 'aria-label': u.unit + ' cleared', value: u.cleared || '', style: 'width:auto'});
      clr.addEventListener('input', () => { u.cleared = clr.value; touch(); });
      box.append(h('div', {class: 'unitrow'},
        h('button', {type: 'button', class: 'unitchip', title: 'Remove unit', text: u.unit + ' ×', onclick: () => { d.unitcrew.splice(i, 1); touch(); renderUnits(); update(); }}),
        u.members.map((m) => h('button', {type: 'button', class: 'member', title: 'Remove', text: m + ' ×', onclick: () => { u.members = u.members.filter((x) => x !== m); touch(); renderUnits(); update(); }})), add,
        h('label', {class: 'clrlbl'}, 'Cleared', clr)));
    });
    $('#dkAddUnit').replaceChildren(opt('', '+ Add unit'), ...deptList().filter((u) => !d.unitcrew.some((x) => x.unit === u)).sort().map((u) => opt(u, u)));
    $('#dkUnitSum').textContent = `${d.unitcrew.filter((u) => u.unit).length} units · ${crewCount()} personnel`;
    $('#dkCrewTotal').value = crewCount() || '';
  }

  // ---------- response (2.23.0): En route / On scene / Clear call, on the call's own record ----------
  const RSTAMPS = [['enroute', 'En route', 'enroute'], ['onscene', 'On scene', 'onScene']];
  // 2.28.0: response strip (approved design A) - En route -> On scene -> Clear call as steps, only the next one lit,
  // a running clock, Cancelled / Cleared kept apart; once cleared it shrinks to a one-line summary.
  let respTick = 0;
  const clockOf = (ms) => { if (!(ms >= 0)) return '--:--'; const t = Math.floor(ms / 1000), hh = Math.floor(t / 3600), mm = Math.floor(t / 60) % 60, ss = t % 60; return (hh ? hh + ':' + String(mm).padStart(2, '0') : String(mm).padStart(2, '0')) + ':' + String(ss).padStart(2, '0'); };
  function renderResp() {
    clearInterval(respTick); respTick = 0;
    const box = $('#dkResp'); if (!box || !d) return;
    const r = A.S.reports[d.id] || {}; const resp = r.resp || {}; const active = A.activeResp() === d.id;
    const cleared = resp.cleared || r.cleared_at; const cancelled = !!resp.cancelled;
    const label = d.test ? 'Test ' + d.cad : '#' + (d.num || '—');
    const c = window.ST93Icons ? window.ST93Icons.code(d.type) : null; const lvl = c && c.level;
    const lvlEl = lvl ? h('span', {class: 'rlvl ' + (lvl === 'Emergent' ? 'em' : 'ne'), text: lvl}) : null;
    box.className = 'dkresp' + (active ? ' on' : '') + (cleared ? (cancelled ? ' done cancel' : ' done') : '');
    if (cleared) {
      const t = (iso) => iso ? hhmmOf(iso) : '—';
      const dispIso = d.times.dispatch && d.date ? new Date(d.date + 'T' + d.times.dispatch + ':00') : null;
      const mins = dispIso && !isNaN(dispIso) ? Math.round((new Date(cleared) - dispIso) / 60000) : null;
      const bits = [resp.enroute ? 'En route ' + t(resp.enroute) : '', resp.onscene ? 'On scene ' + t(resp.onscene) : '', (cancelled ? 'Cancelled ' : 'Clear ') + t(cleared),
        mins != null && mins >= 0 ? mins + ' min' : '', !cancelled && r.cleared_unit ? r.cleared_unit + (r.cleared_miles ? ' ' + r.cleared_miles : '') : '', cancelled && d.test ? '' : cancelled ? 'no mileage change' : ''].filter(Boolean);
      box.replaceChildren(h('div', {class: 'rsum'}, h('span', {class: 'rdot'}), h('b', {text: `${label} · ${cancelled ? 'Cancelled' : 'Cleared'} ${t(cleared)}`}), lvlEl, h('span', {class: 'rsumtx', text: bits.join(' · ')})));
      return;
    }
    const steps = [['enroute', 'En route', 'enroute'], ['onscene', 'On scene', 'onScene']];
    const next = !resp.enroute && !resp.onscene ? 'enroute' : !resp.onscene ? 'onscene' : 'clear';
    const stepBtn = (k, lab) => { const set = resp[k]; const isNext = next === k;
      return h('button', {type: 'button', class: 'rstep' + (set ? ' done' : isNext ? ' next' : ' later'), disabled: ro, onclick: () => stamp(k, lab), title: set ? `${lab} ${hhmmOf(set)} - tap to change` : `Stamp ${lab} now`},
        h('b', {text: (set ? '✓ ' : '') + lab}), h('small', {text: set ? hhmmOf(set) : isNext ? 'tap' : '—'})); };
    const clockEl = h('div', {class: 'rclock'}, h('b', {text: '--:--'}), h('small', {text: resp.onscene ? 'On scene' : active || resp.enroute ? 'On call' : 'Since dispatch'}));
    box.replaceChildren(
      h('div', {class: 'rhead'}, h('b', {text: active ? `On call · ${label}` : `Response · ${label}`}), lvlEl,
        active ? h('button', {type: 'button', class: 'rend', text: 'Clear response', title: 'Stop showing this call as your response. The call, its times and its stage are not changed.', onclick: () => { A.endResp(d.id); renderResp(); }}) : null,
        h('span', {class: 'hint', text: d.test ? 'Practice run - Clear adds no mileage and does not change your service status.' : 'Tap the lit step to stamp the time. Clear call adds the mileage row and puts you back in service.'})),
      h('div', {class: 'rrow'}, clockEl,
        h('div', {class: 'rtrack'},
          stepBtn('enroute', 'En route'), h('i', {class: 'rlink' + (resp.enroute ? ' done' : '')}),
          stepBtn('onscene', 'On scene'), h('i', {class: 'rlink' + (resp.onscene ? ' done' : '')}),
          h('button', {type: 'button', class: 'rstep clear' + (next === 'clear' ? ' next' : ' later'), disabled: ro, onclick: () => clearCall(false)}, h('b', {text: 'Clear call'}), h('small', {text: d.test ? 'no mileage' : '+ mileage'}))),
        h('button', {type: 'button', class: 'rcancel', disabled: ro, onclick: () => clearCall(true), title: 'The call was cancelled - clears it without a run'}, 'Cancelled / Cleared')));
    const base = resp.onscene || resp.enroute || (d.times.dispatch && d.date ? d.date + 'T' + d.times.dispatch + ':00' : '');
    const tick = () => { const b = clockEl.querySelector('b'); if (!b || !b.isConnected) { clearInterval(respTick); return; } const t0 = base ? new Date(base) : null; b.textContent = t0 && !isNaN(t0) ? clockOf(Date.now() - t0) : '--:--'; };
    tick(); if (base) respTick = setInterval(tick, 1000);
  }
  async function stamp(k, label) {
    if (!d || ro) return;
    const r = A.S.reports[d.id] || {}; const prev = (r.resp || {})[k];
    const go = async () => {
      if (saveT || keepT) await saveNow(true);
      const at = await A.respStamp(d.id, k); if (!at) return;
      const tk = RSTAMPS.find((x) => x[0] === k)[2]; d.times[tk] = hhmmOf(at);
      const inp = host.querySelector(`[data-f="times.${tk}"]`); if (inp) inp.value = d.times[tk];
      touch(); update(); renderResp(); renderQueue(); A.toast(`${label} ${fmt12(d.times[tk])}`);
    };
    if (prev) A.confirm(`Change ${label}?`, `${label} is set to ${fmt12(hhmmOf(prev))}. Set it to now instead?`, 'Set to now', go); else go();
  }
  async function clearCall(cancelled) {
    if (!d || ro) return;
    if (saveT || keepT) await saveNow(true);
    const id = d.id;
    A.respClear(id, (at) => {
      if (!d || d.id !== id) return;
      d.times.cleared = hhmmOf(at); const inp = host.querySelector('[data-f="times.cleared"]'); if (inp) inp.value = d.times.cleared;
      const r1 = A.S.reports[id] || {}; if (cancelled && (r1.ntypes || []).length && !d.ntypes.length) { d.ntypes = r1.ntypes.slice(0, 3); renderTypes(); }
      touch(); update(); renderResp(); renderQueue();
    }, {cancelled: !!cancelled});
  }

  // ---------- derived panels ----------
  const isFire = () => !!d && d.ntypes.some((k) => k.startsWith('FIRE@@'));
  function update() {
    if (!d) return;
    const fs = $('#dkFireSet'); if (fs) fs.hidden = !isFire();
    renderHead(); renderTimeline(); renderZone(); renderChecks(); renderEmail(); renderFw(); renderNav(); renderAppr(); renderNarrMeta();
    $('#dkCrewTotal').value = crewCount() || ''; $('#dkUnitSum').textContent = `${d.unitcrew.filter((u) => u.unit).length} units · ${crewCount()} personnel`;
  }
  function renderHead() {
    const ic = window.ST93Icons ? window.ST93Icons.info({ntypes: d.ntypes, type: d.type}, typeLabel, (k) => A.NT.cats[k.split('@@')[0]] || '') : null;
    $('#dkTitle').textContent = `${d.test ? 'Test · ' : d.num ? '#' + d.num + ' · ' : ''}${ic ? ic.title : d.type || 'New call'}`;
    const io = $('#dkIco'); if (io) { io.className = 'cico big' + (ic ? ' g-' + ic.group : ''); io.title = ic ? window.ST93Icons.NAME[ic.kind] : ''; io.replaceChildren(...(ic ? [window.ST93Icons.svg(ic.kind, 26)] : [])); }
    $('#dkSub').textContent = [d.cad || 'CAD pending', fmtDate(d.date), [d.area, d.cross].filter(Boolean).join(' '), d.zone ? `${d.district} · ${d.zone}` : '', A.SL(d.stage)].filter(Boolean).join(' · ');
    const t = d.times;
    $('#dkChips').replaceChildren(...[['Response', span(t.dispatch, t.onScene)], ['On scene', span(t.onScene, t.cleared)], ['Total', span(t.dispatch, t.cleared)]].map(([l, v]) => h('div', {class: 'metric'}, h('b', {text: v == null ? '—' : fmtDur(v)}), h('span', {text: l}))));
  }
  function renderTimeline() {
    const t = d.times; const segs = [];
    // 2.29.2: two segments only - Response (dispatch to on scene) and On scene (on scene to cleared). No Turnout / Overhaul.
    for (const [a, b, label, cls] of [['dispatch', 'onScene', 'Response', 's2'], ['onScene', 'cleared', 'On scene', 's3']]) {
      const x = span(t[a], t[b]); if (x != null && x > 0) segs.push({x, label, cls});
    }
    const total = segs.reduce((n, s) => n + s.x, 0); const bar = $('#dkTl');
    if (!total) bar.replaceChildren(h('div', {class: 'tlempty', text: 'Add dispatch, on scene and cleared times to draw the timeline.'}));
    else bar.replaceChildren(h('div', {class: 'tlseg', role: 'img', 'aria-label': segs.map((s) => `${s.label} ${fmtDur(s.x)}`).join(', ')}, segs.map((s) => { const pct = s.x / total * 100; return h('span', {class: s.cls, style: `width:${pct.toFixed(1)}%`, title: `${s.label} · ${fmtDur(s.x)}`}, pct > 15 ? `${s.label} ${fmtDur(s.x)}` : fmtDur(s.x)); })));
    const issue = chronoIssue(t); const w = $('#dkTimeWarn'); w.hidden = !issue; w.textContent = issue;
    $('#dkTimeMetrics').replaceChildren(...[['Response', span(t.dispatch, t.onScene)], ['On scene', span(t.onScene, t.cleared)], ['Total', span(t.dispatch, t.cleared)]].filter(([, v]) => v != null && v > 0).map(([l, v]) => h('span', {class: 'nh ok', text: `${l} ${fmtDur(v)}`})));
  }
  function renderZone() {
    const box = $('#dkZoneInfo');
    box.className = 'w2 zonebox' + (d.zone ? ' ok' : '');
    box.replaceChildren(h('b', {text: d.zone ? `${d.district} · ${d.zone}` : 'No zone yet'}), h('span', {class: 'hint', text: d.zone ? (d.zone_note || `${d.district} district`) : 'Paste the coordinates from Bryx and press Find district & zone.'}));
  }
  function renderChecks() {
    const x = score(); const ring = host.querySelector('#dkRing');
    ring.style.strokeDashoffset = String(263.9 * (1 - x.pct / 100));
    ring.style.stroke = x.pct >= 90 ? 'var(--ok)' : x.pct >= 65 ? 'var(--dk-s)' : 'var(--bad)';
    $('#dkScore').textContent = `${x.pct}%`;
    $('#dkScoreTitle').textContent = x.reqLeft ? 'Required items open' : x.pct === 100 ? 'Ready to hand off' : x.pct >= 90 ? 'Nearly ready' : 'Draft in progress';
    $('#dkScoreNote').textContent = x.reqLeft ? `${x.reqLeft} required item${x.reqLeft === 1 ? '' : 's'} still open` : x.qLeft || x.nLeft ? 'Required items done - polish the rest' : 'Every check passes';
    const box = $('#dkChecks'); box.replaceChildren();
    for (const [sev, title] of [['req', 'Required to Complete'], ['quality', 'Report quality'], ['neris', 'FireWorks detail']]) {
      const list = x.list.filter((c) => c.sev === sev); if (!list.length) continue;
      box.append(h('div', {class: 'chkhead', text: title}));
      list.forEach((c) => box.append(h('button', {class: 'chk ' + (c.ok ? 'ok' : 'no'), type: 'button', title: c.detail || c.label, onclick: () => jump(c.sec)},
        h('span', {class: 'ic', text: c.ok ? '✓' : '✕'}), h('span', {}, c.label, c.detail && !c.ok ? h('small', {text: c.detail}) : null))));
    }
    $('#dkChecksSum').textContent = `${x.list.filter((c) => c.ok).length} of ${x.list.length} checks pass · ${x.reqLeft} required · ${x.qLeft} quality · ${x.nLeft} detail`;
  }
  function renderNav() {
    const bad = checks().filter((c) => !c.ok);
    $('#dkNav').replaceChildren(...SECTIONS.map(([id, label]) => { const n = bad.filter((c) => c.sec === id).length;
      return h('a', {class: 'secnav' + (n ? ' has' : ''), href: '#' + id, onclick: (e) => { e.preventDefault(); jump(id); }}, label, n ? h('span', {class: 'n', text: String(n)}) : null); }));
  }
  const jump = (id) => { const el = host.querySelector('#' + id); if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'}); };
  // 2.33.0: email body = narrative, blank line, "AVFD units: <apparatus with fire numbers>", blank line, EOR
  function unitsLine() {
    const us = d.unitcrew.filter((u) => u.unit).map((u) => { const tags = u.members.map(tagOf).filter(Boolean); return unitName(u.unit) + (tags.length > 1 ? ' ' : '') + tags.join(''); });
    return 'AVFD units: ' + (us.length ? us.join(', ') : '[?]');
  }
  function emailText() { return {to: TO, subject: d.cad || 'CAD # pending', body: d.narrative.trim() ? `${d.narrative.trim()}\n\n${unitsLine()}\n\n${EOR}` : ''}; }
  const emailFull = () => { if (!d) return ''; const e = emailText(); return e.body ? `To: ${e.to}\nSubject: ${e.subject}\n\n${e.body}` : ''; };
  function renderEmail() {
    const e = emailText(); $('#dkSubj').textContent = e.subject; $('#dkBody').textContent = e.body || 'The narrative is empty - nothing to copy yet.';
    const hits = phi(d.narrative); const gaps = /\[[^\]]*\?\]/.test(d.narrative);
    $('#dkCopyEmail').disabled = !e.body || hits.length > 0 || gaps; $('#dkCopyEmail').title = hits.length ? 'Take the patient name / date of birth out first' : gaps ? 'Fill every [?] first' : '';
    $('#dkCopyNarr').disabled = !d.narrative.trim();
  }
  // 2.35.1: the hand-off follows the FireWorks pages top to bottom (Incident Info, then Response) with every field Alex fills,
  // his standing defaults, and the full narrative. Display only - nothing is sent to FireWorks.
  function fwRows() {
    const t = d.times; const r = A.S.reports[d.id] || {}; const S = (x) => ['§', x];
    const cadN = /^2026-\d{8}$/.test(d.cad || '') ? d.cad.replace(/^2026-00/, '2026-') : '';
    const mds = A.units(d.others).filter((u) => /^MD\d+/i.test(u));
    const aid = d.aid || (mds.length ? 'Aid Received' : '');
    const crewOn = (u) => u.members.map((m) => { const c = Object.values(A.S.crew).find((x) => x.name === m); return m + (c && c.number && c.number !== '—' ? ` (#${String(c.number).replace(/^#/, '')})` : ''); }).join(', ');
    const chief = d.unitcrew.find((u) => /^AS?904$/i.test(u.unit) && u.members.some((m) => /jonathan day/i.test(m)));
    const lab = (k) => typeLabel(k);
    const rows = [
      S('Incident Info · General'),
      ['Internal Incident #', cadN, !!cadN, 'CAD # with two zeros removed'], ['Station', 'Argyle Fire', true], ['Shift', d.shift, !!d.shift],
      ['Risk Category', d.risk || 'Low (default)', true], ['Population Density', 'leave as is', true],
      ['Mutual Aid', aid + (!d.aid && aid ? ' (MD on the call)' : ''), !!aid], ['Emergency / Non Emergency', d.emergency || 'Emergency (default)', true], ['FSRS Incident', 'leave blank', true],
      S('Incident Types'),
      ['Primary type', d.ntypes[0] ? lab(d.ntypes[0]) : '', d.ntypes.length > 0], ...d.ntypes.slice(1).map((k, i) => [`Type ${i + 2}`, lab(k), true]),
      ['Incident flags', 'Artery closed: No · Consumer product: No', true],
      S('Action & Tactics'),
      ['Actions taken', d.actions.length ? d.actions.join(' · ') : '', d.actions.length > 0],
      S('Address & Location'),
      ['Street', [d.area, d.cross].filter(Boolean).join(' '), !!String(d.area || '').trim()], ['District / zone', [d.district, d.zone].filter(Boolean).join(' / '), !!(d.district && d.zone)],
      ['Location type', d.loc ? A.ltLabel(d.loc) : '', !!d.loc], ['In use / people present', 'Yes · Yes (default)', true],
      S('Narrative'),
      ['Incident Narrative', String(d.narrative || '').trim(), !!String(d.narrative || '').trim(), 'block'],
      S('Authorization'),
      ['Member Making Report', 'Trey (Alex) Bishop · ' + (chief ? 'Fire Responder' : 'Officer in Charge - Acting Lieutenant'), true],
      ['Officer In Charge', chief ? 'Jonathan Day · Fire Chief' : (d.oic && !/bishop/i.test(d.oic) ? d.oic : 'Trey (Alex) Bishop · Officer in Charge - Acting Lieutenant'), true],
      S('Response tab'),
      ['Times', [t.dispatch, t.enroute, t.onScene, t.cleared].filter(Boolean).map(fmt12).join(' · '), !!(t.dispatch && t.onScene), 'dispatch · en route · on scene · cleared'],
      ...(d.unitcrew.filter((u) => u.unit).length ? d.unitcrew.filter((u) => u.unit).map((u) => [`Apparatus ${u.unit}`, crewOn(u) || 'no crew listed', u.members.length > 0]) : [['Apparatus', '', false]]),
      ...mds.map((m) => [`Mutual aid ${m}`, 'Walton County Fire Rescue (36161) · Mutual / Automatic Aid · agency incident # = last 4 of the WCFR CAD #', true])];
    return rows;
  }
  function renderFw() {
    $('#dkFw').replaceChildren(...fwRows().map(([k, v, ok, note]) => k === '§' ? h('div', {class: 'fwsec', text: v})
      : note === 'block' ? h('div', {class: 'fwrow fwblock' + (ok ? '' : ' miss')}, h('span', {text: k}), h('p', {text: v || 'missing'}))
      : h('div', {class: 'fwrow' + (ok ? '' : ' miss')}, h('span', {text: k, title: note || ''}), h('b', {text: v || 'missing', title: v || 'missing'}))));
  }
  function copyFw() { if (!d) return; copy(fwRows().map(([k, v]) => k === '§' ? `\n== ${v} ==` : `${k}: ${v || ''}`).join('\n').trim(), 'FireWorks values'); }
  const approved = () => !!(d && (d.approvals.a913 || d.approvals.c9));
  function renderAppr() {
    const r = A.S.reports[d.id] || {}; d.approvals = Object.assign({a913: false, c9: false}, r.approvals || {}); const a = d.approvals; const adm = A.isAdmin();
    $('#dkA913').checked = !!a.a913; $('#dkAC9').checked = !!a.c9;
    const awaiting = r.stage === 'Under Review' && !!r.approval_sent_at; const apLock = (ro && !awaiting) || !adm;   // 2.30.0: approvable while awaiting approval
    [['#dkA913', 'a913'], ['#dkAC9', 'c9']].forEach(([sel, k]) => { const cb = $(sel); cb.disabled = apLock; cb.closest('label').classList.toggle('locked', apLock); cb.closest('label').title = adm ? 'Administrator: change it with your PIN' : 'Set when Claude sends the approval back - only an Administrator can change it'; });
    const st = (k) => a[k] ? `Approved ${fmtStamp(a[k + '_at'])}${a[k + '_by'] ? (a[k + '_by'] === 'Claude' ? ' · from Claude' : ' · set by ' + a[k + '_by']) : ''}` : 'Not yet';
    $('#dkA913At').textContent = st('a913'); $('#dkAC9At').textContent = st('c9');
    $('#dkApprText').textContent = (approved() ? `Approved by ${[a.a913 ? '913' : '', a.c9 ? 'C9' : ''].filter(Boolean).join(' and ')}. One of 913 or C9 is enough - it can be Completed in FireWorks after your OK in a chat.` : 'Waiting on 913 or C9. One approval from either is enough.') + ' 🔒 These are set when Claude sends the approval back' + (adm ? '; as Administrator you can change them with your PIN.' : '; only an Administrator can change them.');
    const left = checks().filter((c) => c.sev === 'req' && !c.ok).length; const b = $('#dkReady');
    { const sb = $('#dkSendAppr'); const sent = r.stage === 'Under Review' && r.approval_sent_at; const done = ['Under Review', 'Awaiting C9', 'Ready to Complete', 'Completed'].includes(d.stage);
      sb.textContent = sent ? 'Under Review' : 'Send for approval'; sb.className = 'btn ' + (sent ? 'review' : 'blue');
      sb.disabled = ro || left > 0 || approved() || done || !String(d.narrative || '').trim() || !A.isOfficer();
      sb.title = sent ? `Sent for approval ${fmtStamp(r.approval_sent_at)} - waiting on 913 or C9` : ro ? 'Read-only' : !A.isOfficer() ? 'Officers send reports for approval' : approved() ? 'Already approved' : done ? `Stage is ${d.stage}` : !String(d.narrative || '').trim() ? 'Write the narrative first' : left ? `${left} required item${left === 1 ? '' : 's'} still open` : 'Put the report in review (read-only) while it waits on 913 or C9'; }
    b.disabled = ro || left > 0 || !approved() || d.stage === 'Ready to Complete' || !A.isOfficer();
    b.title = ro ? 'Read-only' : !A.isOfficer() ? 'Officers set the stage' : left ? `${left} required item${left === 1 ? '' : 's'} still open` : !approved() ? '913 or C9 approval is needed first' : d.stage === 'Ready to Complete' ? 'Already Ready to Complete' : 'Set the stage to Ready to Complete';
  }
  async function setAppr(k, on) {
    const r0 = d && A.S.reports[d.id]; const awaiting = r0 && r0.stage === 'Under Review' && r0.approval_sent_at;
    if (!d || (ro && !awaiting)) return; const id = d.id;
    if (!ro && (saveT || keepT)) await saveNow(true);
    const ok = await A.setApproval(id, k, on);
    if (d && d.id === id) { if (ok && awaiting) select(id); else { renderAppr(); update(); } }
  }
  // 2.32.0: Import CAD / Bryx data - fills the fields you pick from the Bryx email / pop-up; FireWorks via a request to Claude
  async function importData() {
    if (!d || ro) return; if (!A.importCad) { A.toast('Update the app to use Import'); return; }
    if (saveT || keepT) await saveNow(true);
    const id = d.id; const p = await A.importCad(id, d); if (!p || !d || d.id !== id) return;
    const rec = p._rec || {}; const n = p._n || 0; delete p._rec; delete p._n;
    if (p.times) { Object.assign(d.times, p.times); delete p.times; }
    if (p.cad) { rec.cad = p.cad; d.cad = p.cad; delete p.cad; }
    Object.assign(d, p); fillForm(); touch(); update(); renderUnits();
    if (Object.keys(rec).length) await A.putRec(id, rec);
    A.toast(`Imported ${n} item${n === 1 ? '' : 's'}${rec.requests ? ' - FireWorks asked of Claude' : ''}`);
  }
  // 2.30.0: Send for approval - Under Review (read-only) until 913 or C9 approves; nothing is emailed
  async function sendAppr() {
    if (!d || ro) return;
    const left = checks().filter((c) => c.sev === 'req' && !c.ok);
    if (left.length) { A.toast(left[0].detail || `Still open: ${left[0].label}`); jump(left[0].sec); return; }
    if (!String(d.narrative || '').trim()) { A.toast('Write the narrative first'); jump('dk-narrative'); return; }
    if (saveT || keepT) await saveNow(true);
    const id = d.id; const ok = await A.sendForApproval(id, patchOf(d), emailText());
    if (ok && d && d.id === id) { A.keepDel('desk:' + id); select(id); }
  }
  async function markReady() {
    if (!d || ro) return;
    const left = checks().filter((c) => c.sev === 'req' && !c.ok);
    if (left.length) { A.toast(left[0].detail || `Still open: ${left[0].label}`); jump(left[0].sec); return; }
    if (!approved()) { A.toast('913 or C9 needs to approve first'); return; }
    d.stage = 'Ready to Complete'; d.needs = `Approved by ${d.approvals.a913 ? '913' : 'C9'} - Complete in FireWorks after your OK in a chat`;
    const p = patchOf(d); p.stage = d.stage; p.needs = d.needs;
    const saved = await A.saveReport(d.id, p, false);
    if (saved) { A.keepDel('desk:' + d.id); fillForm(); update(); renderQueue(); A.toast('Ready to Complete - nothing was sent or Completed'); }
  }
  function renderNarrMeta() {
    const w = words(d.narrative);
    $('#dkWc').replaceChildren(h('b', {text: String(w)}), ` words · ~${Math.max(1, Math.round(w / 200 * 60))}s read`);
    $('#dkGen').hidden = d.narrative_src !== 'generated';
    const flags = [['Arrival findings', /on arrival|arrived|found/i.test(d.narrative)], ['Actions', d.actions.length > 0], ['Outcome', /no (civilian|firefighter|patient)|refus|transport|turned over|released|advised|cleared/i.test(d.narrative)],
      ['No names / DOB', !phi(d.narrative).length], ['No [?] gaps', !/\[[^\]]*\?\]/.test(d.narrative)], ['Times in text', !!(d.times.dispatch && d.narrative.includes(fmt12(d.times.dispatch)))]];
    $('#dkNarrHints').replaceChildren(...flags.map(([l, ok]) => h('span', {class: 'nh ' + (ok ? 'ok' : 'no'), text: `${ok ? '✓' : '·'} ${l}`})));
    // the stage select mirrors the record
    const st = $('#dkStage'); if (st && st.value !== d.stage) st.value = d.stage;
  }
  function lookupZone() {
    if (!d || ro) return;
    const la = parseFloat(d.la), lo = parseFloat(d.lo);
    if (!isFinite(la) || !isFinite(lo)) { A.toast('Paste the latitude and longitude from Bryx first'); return; }
    if (!window.NerisZones) { A.toast('The zone rules did not load'); return; }
    const z = window.NerisZones.lookup(la, lo, d.area || '');
    d.zone = z.district === 'OUT' ? z.zone + ' (OUT)' : z.zone; d.district = z.district; d.zone_note = `${z.district} · ${z.zone} - ${z.why}`;
    $('#dkf-zone').value = d.zone; $('#dkf-district').value = d.district;
    touch(); update(); A.toast(`${z.district} · ${z.zone}`);
  }
  async function copy(text, label) {
    if (!text) { A.toast('Nothing to copy yet'); return; }
    try { await navigator.clipboard.writeText(text); A.toast(`${label} copied`); return; } catch (e) { /* fall back */ }
    const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); A.toast(`${label} copied`); } catch (e) { A.toast('Could not copy - select the text and copy it'); } ta.remove();
  }

  // ---------- print: the official-style report sheet ----------
  function printSheet() {
    if (!d) return;
    const row = (k, v) => h('tr', {}, h('th', {text: k}), h('td', {text: v || '—'}));
    const t = d.times;
    const times = [['Dispatched', t.dispatch], ['En route', t.enroute], ['On scene', t.onScene], ['Under control', t.controlled], ['Cleared', t.cleared]].map(([k, v]) => row(k, v ? `${fmt12(v)}${span(t.dispatch, v) ? `  (${fmtDur(span(t.dispatch, v))} from dispatch)` : ''}` : ''));
    const ucs = d.unitcrew.filter((u) => u.unit);
    const ems = [d.ems.patients, d.ems.age, d.ems.vitals, d.ems.outcome, d.ems.transport].some((v) => String(v || '').trim()) ? [h('h2', {text: 'Patient care'}), h('table', {}, h('tbody', {}, row('Patients', d.ems.patients), row('Age', d.ems.age), row('Vitals', d.ems.vitals), row('Disposition', d.ems.outcome), row('Transporting unit', d.ems.transport)))] : [];
    const fire = d.ntypes.some((k) => k.startsWith('FIRE@@')) ? [h('h2', {text: 'Fire detail'}), h('table', {}, h('tbody', {}, row('Cause', d.fire.cause), row('Area of origin', d.fire.origin), row('Loss estimate', d.fire.damage ? '$' + Number(d.fire.damage).toLocaleString() : ''), row('Detectors', d.fire.detectors), row('Acres', d.fire.acres)))] : [];
    let ps = document.getElementById('dkPrintSheet'); if (!ps) { ps = h('section', {id: 'dkPrintSheet', 'aria-hidden': 'true'}); document.body.append(ps); }
    ps.replaceChildren(h('div', {class: 'ps'},
      h('div', {class: 'phead'}, h('div', {}, h('div', {class: 'pdept', text: 'Argyle Fire District'}), h('div', {class: 'pstation', text: 'Station 93 · Emergency Response Report'})),
        h('div', {}, h('div', {class: 'ptitle', text: d.test ? 'Test call - not a report' : 'Emergency Response Report'}), h('div', {class: 'pmeta', text: `CAD ${d.cad || '—'} · ${fmtDate(d.date)}`}))),
      h('h2', {text: 'Incident'}),
      h('table', {}, h('tbody', {}, row('Dispatch type', d.type), row('Incident types', d.ntypes.map(typeLabel).join('; ')), row('Location type', d.loc ? A.ltLabel(d.loc) : ''), row('Emergency', d.emergency), row('Risk Category', d.risk), row('Shift', d.shift),
        row('District / zone', [d.district, d.zone].filter(Boolean).join(' / ')), row('Location', [d.area, d.cross].filter(Boolean).join(' ')),
        row('Occupancy', [d.occupancy, d.stories ? d.stories + ' story' : ''].filter(Boolean).join(' · ')), row('OIC', d.oic),
        row('Units', ucs.map((u) => `${u.unit}: ${u.members.join(', ') || 'no crew'}${u.cleared ? ' · cleared ' + fmt12(u.cleared) : ''}`).join('; ')),
        row('Other agencies', d.others), row('Aid', [d.aid, d.aid_agency].filter(Boolean).join(' - ')))),
      h('h2', {text: 'Times'}), h('table', {}, h('tbody', {}, ...times)), ...fire, ...ems,
      h('h2', {text: 'Actions taken'}), h('div', {text: d.actions.join(' · ') || '—'}),
      h('h2', {text: 'Narrative'}), h('div', {class: 'pnarr', text: d.narrative || '—'}),
      h('div', {class: 'psig'}, h('div', {text: `Officer in charge - ${d.oic || ''}`}), h('div', {text: `Approval (913 or C9) - 913 ${d.approvals.a913 ? '✔' : '—'}   C9 ${d.approvals.c9 ? '✔' : '—'}`})),
      h('div', {class: 'pfoot', text: `Drafted in Station 93 · ${EOR} · This sheet is a draft until the report is Completed in FireWorks.`})));
    document.body.classList.add('dk-printing');
    const done = () => { document.body.classList.remove('dk-printing'); removeEventListener('afterprint', done); };
    addEventListener('afterprint', done); window.print(); setTimeout(done, 60000);
  }

  // ---------- keys (only while the desk is showing) ----------
  function onKey(e) {
    if (!host || host.hidden || !host.isConnected || document.body.classList.contains('locked') || document.querySelector('#sheetHost .sheet, #modalHost .modal')) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); saveNow(false).then((s) => s && A.toast('Saved')); }
    else if (mod && e.key === 'Enter') { e.preventDefault(); copy(emailFull(), 'Report email'); }
    else if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); const list = rows(); if (!list.length) return; const i = d ? list.findIndex((r) => r.id === d.id) : -1; select(list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length].id); }
  }

  // ---------- public ----------
  let keysOn = false;
  window.ST93Drafting = {
    // render the desk into the view; call again after a sync to pick up new data
    render(view, api, wantId) {
      A = api;
      if (host !== view || !view.querySelector('.dkgrid')) { host = view; state.filter = A.store.get('desk_filter', 'open'); build(); }
      if (!keysOn) { document.addEventListener('keydown', onKey); addEventListener('pagehide', flush); A.keepers.add(keepNow); keysOn = true; }
      const id = wantId || (d && d.id) || A.store.get('desk_call', '') || (rows()[0] || {}).id;
      if (id && A.S.reports[id]) {
        // a newer record from a sync replaces the working copy unless you have unsaved changes here
        const r = A.S.reports[id];
        if (!d || d.id !== id || (!saveT && !keepT && JSON.stringify(patchOf(draftOf(r))) !== JSON.stringify(patchOf(d)))) select(id); else { renderQueue(); update(); renderResp(); }
      } else { d = null; renderQueue(); showEmpty(); }
    },
    leave() { flush(); },
    current: () => (d ? d.id : '')
  };
})();
