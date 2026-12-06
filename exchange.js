// Station 93 - Exchange tab (2.22.0; 2.22.1: every platform, Administrator profiles only).
// Adapted from the PC app's Exchange tab (app/bridge.js). This app already reads and writes the shared file
// (sync/station93-data.json) itself on every sync, so there is no separate Pull / Push: "Sync now" is the exchange.
// Dry run and the conflict list use the app's OWN merge rules (takeIn / recKey / stable) on copies - nothing is
// written until you press a button that says so. Nothing is emailed, sent or Completed from here.
(function () {
  'use strict';
  let A = null, host = null, plan = null, planErr = '', busy = false, stampOpen = false;
  const DONE = /^(done|closed|cancelled|declined|superseded)$/;
  const h = (...a) => A.el(...a);
  const pill = (t, cls) => h('span', {class: 'pill ' + (cls || ''), text: t});
  function table(heads, rows) {
    return h('div', {class: 'xtw'}, h('table', {class: 'xgrid'}, h('thead', {}, h('tr', {}, heads.map((x) => h('th', {text: x})))),
      h('tbody', {}, rows.length ? rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, c == null || c === '' ? '—' : c))))
        : h('tr', {}, h('td', {colspan: String(heads.length), class: 'note', text: 'Nothing here.'})))));
  }
  const hrow = (k, v) => h('div', {class: 'xhrow'}, h('span', {text: k}), h('b', {}, v));
  const when = (s) => (s ? A.fmtWhen(s) : 'never');
  const label = (c, r, id) => c === 'reports' ? `${r.test ? 'Test ' + r.cad : 'Call ' + (r.num || id)}${r.type ? ' · ' + r.type : ''}` : c === 'crew' ? (r.name || id) : c === 'apparatus' ? (r.unit || id) : c === 'mileage' ? `${id} mileage log` : `${c} ${id}`;
  function diffFields(a, b) {
    const ks = [...new Set(Object.keys(a || {}).concat(Object.keys(b || {})))].filter((k) => !['history', '_by', '_by_name'].includes(k)).sort();
    return ks.filter((k) => JSON.stringify((a || {})[k] ?? null) !== JSON.stringify((b || {})[k] ?? null));
  }
  const PRIV = ['notes', 'narrative', 'ems', 'findings', 'outcome_text'];
  const showFields = (fs) => fs.map((f) => (PRIV.includes(f) ? f + ' (private)' : f)).slice(0, 8).join(', ') + (fs.length > 8 ? ` +${fs.length - 8}` : '');

  // ---------- dry run: the next sync on copies, with the app's own rules ----------
  function dryRun(file) {
    const S = A.S, out = {in: [], out: [], conflicts: [], tombs: 0};
    const since = A.cfg.last_sync || '';
    for (const c of A.COLLS) {
      const inc = A.asMap(file[c], (r) => c === 'mileage' ? (r.vehicle || r.id) : r.id); const loc = S[c] || {};
      for (const [id, r] of Object.entries(inc)) {
        if (!r || (c === 'reports' && r.test)) continue;
        const cur = loc[id];
        if (c === 'devices') { if (!cur || String(r.last_seen || '') > String(cur.last_seen || '')) out.in.push({c, id, kind: cur ? 'update' : 'new', label: label(c, r, id), fields: cur ? diffFields(cur, r) : []}); continue; }
        if (A.takeIn(c, cur, r)) out.in.push({c, id, kind: cur ? 'update' : 'new', label: label(c, r, id), fields: cur ? diffFields(cur, r) : []});
        // both sides changed since this device's last sync and they still differ: the merge keeps the newer one - list it so it can be settled by hand
        if (cur && ['reports', 'crew', 'apparatus'].includes(c) && A.stable(cur) !== A.stable(r) && since && A.recKey(c, cur) > since && A.recKey(c, r) > since)
          out.conflicts.push({c, id, label: label(c, cur, id), mine: A.recKey(c, cur), theirs: A.recKey(c, r), keeps: A.takeIn(c, cur, r) ? 'file' : 'device', file: r, fields: diffFields(cur, r)});
      }
      for (const [id, r] of Object.entries(loc)) {
        if (!r || (c === 'reports' && r.test) || c === 'devices') continue;
        const f = inc[id];
        if (!f) out.out.push({c, id, kind: 'new', label: label(c, r, id), fields: []});
        else if (A.takeIn(c, f, r)) out.out.push({c, id, kind: 'update', label: label(c, r, id), fields: diffFields(f, r)});
      }
    }
    const fd = A.asMap(file.deleted, (r) => r.id); out.tombs = Object.keys(S.deleted || {}).filter((id) => !fd[id]).length;
    out.file_at = file.updated_at || ''; out.file_from = file.device_name || file.updated_by || '';
    out.calls_file = Object.values(A.asMap(file.reports, (r) => r.id)).filter((r) => r && !r.test).length;
    return out;
  }
  async function runDry() {
    if (busy) return; busy = true; planErr = ''; render();
    try { const f = await A.readShared(); if (!f) { planErr = 'The shared file has not been created yet - the first sync will create it.'; plan = null; } else plan = dryRun(f); }
    catch (e) { planErr = e.message || String(e); plan = null; }
    busy = false; render();
    A.toast(planErr ? 'Dry run: ' + planErr : (plan.in.length + plan.out.length ? 'Dry run done - see the list. Nothing was written.' : 'Dry run done - the next sync would change nothing'));
  }

  // ---------- date stamps ----------
  function stampPreview() {
    return Object.values(A.S.reports).filter((r) => r && !r.test && !r._mod).map((r) => {
      const hs = (r.history || []).map((x) => x && x.at).filter(Boolean).sort(); const last = hs[hs.length - 1];
      const to = last || (r.date ? r.date + 'T12:00:00.000Z' : '2025-01-01T00:00:00.000Z');
      return {id: r.id, num: r.num, cad: r.cad, date: r.date, to, from: last ? 'last history entry' : r.date ? 'the call date' : 'the 2025-01-01 safety date'};
    });
  }
  async function stampNow() {
    const rows = stampPreview(); if (!rows.length) return;
    for (const x of rows) await A.put('reports/' + x.id, {_mod: x.to, _by: 'stamp'}, true);
    A.logSync({mode: 'stamp', got: rows.length, note: `stamped ${rows.length} call${rows.length === 1 ? '' : 's'}`});
    stampOpen = false; A.toast(`Stamped ${rows.length} call${rows.length === 1 ? '' : 's'} - each now has a date the sync can compare`); render();
  }

  // ---------- conflicts ----------
  async function keepMine(x) {
    const cur = (A.S[x.c] || {})[x.id]; if (!cur) return;
    if (x.c === 'reports' && (cur.locked || A.LOCKED_ST(cur.stage))) { A.toast('That report is locked (Under Review or Completed) - open it to change anything'); return; }
    await A.put(x.c + '/' + x.id, Object.assign({}, cur, {_mod: A.nowISO()}));
    plan.conflicts = plan.conflicts.filter((y) => y !== x); A.toast('Kept this device\'s copy - it wins on the next sync'); render();
  }
  async function takeFile(x) {
    A.confirm('Take the shared file\'s copy?', `${x.label}: this device's copy is replaced by the one in the shared file. Fields that differ: ${showFields(x.fields) || 'none'}.`, 'Take the file\'s', async () => {
      await A.put(x.c + '/' + x.id, JSON.parse(JSON.stringify(x.file)));
      plan.conflicts = plan.conflicts.filter((y) => y !== x); A.toast('Took the shared file\'s copy'); render();
    });
  }

  // ---------- requests to Claude ----------
  function answer(r, status, note) {
    A.confirm(status === 'done' ? 'Mark this request done?' : 'Decline this request?', `${r.cad || r.report || r.id} · ${String(r.action || '').replace(/_/g, ' ')}. Claude sees the answer on the next sync. Nothing is sent or Completed.`, status === 'done' ? 'Mark done' : 'Decline', async () => {
      const t = A.nowISO();
      await A.put('requests/' + r.id, Object.assign({}, r, {status, done_at: t, closed_by: A.me(), reply: note || undefined}));
      A.logSync({mode: 'request', got: 1, note: `${status}: ${r.cad || r.report || r.id}`}); render();
    });
  }

  function render() {
    if (!host || !A) return;
    const S = A.S, cfg = A.cfg;
    const connected = !!cfg.connected;
    const wait = A.outbox().length;
    const notesHere = Object.values(S.reports).filter((r) => r && !r.test && String(r.notes || '').trim()).length;
    const head = h('div', {class: 'xhead'},
      h('div', {}, h('h2', {text: 'Exchange'}), h('p', {class: 'note', text: 'This device and every other Station 93 device keep one file in your Google Drive: sync\\station93-data.json. Newest record wins. This app reads and writes that file itself on every sync, so "Sync now" is the exchange. Shown to Administrators only.'})),
      h('div', {class: 'row'},
        h('button', {class: 'btn primary', type: 'button', text: A.syncing() ? 'Syncing…' : 'Sync now', disabled: A.syncing(), onclick: async () => { await A.syncNow(true); plan = null; render(); }}),
        h('button', {class: 'btn', type: 'button', text: busy ? 'Reading the file…' : 'Dry run', disabled: busy, title: 'Read the shared file and list what the next sync would change - nothing is written', onclick: runDry}),
        h('button', {class: 'btn', type: 'button', text: 'Refresh view', onclick: render})));

    const state = h('div', {class: 'xcard'},
      h('div', {class: 'row'}, h('span', {class: 'xdot ' + (connected ? 'ok' : 'bad')}), h('b', {text: connected ? 'Google Drive connected' : 'Google Drive not connected - connect it in Settings'})),
      hrow('This device', `${cfg.device_name || 'Not named (Settings)'} · ${A.DEV}`),
      hrow('Shared file last written', cfg.shared_at ? `${when(cfg.shared_at)}${cfg.shared_by ? ' · ' + cfg.shared_by : ''}` : 'never'),
      hrow('Last sync', when(cfg.last_sync)),
      hrow('Changes waiting to sync', String(wait)),
      cfg.last_err ? hrow('Last error', h('span', {class: 'warn', text: cfg.last_err})) : null,
      hrow('Calls with notes on this device', `${notesHere} (shared with Claude through the file until the report is Completed)`));

    const sp = stampPreview();
    const stamp = h('div', {class: 'xcard'},
      h('div', {class: 'row between'}, h('h3', {text: `Calls with no date stamp${sp.length ? ' (' + sp.length + ')' : ''}`}),
        sp.length ? h('button', {class: 'btn' + (stampOpen ? '' : ' primary'), type: 'button', text: stampOpen ? 'Hide the preview' : 'Preview the stamps', onclick: () => { stampOpen = !stampOpen; render(); }}) : null),
      sp.length ? h('p', {class: 'note', text: 'These calls were saved before the app wrote a _mod date, so the sync cannot compare them (newest record wins). Nothing changes until you press Stamp, and only the _mod date is written.'})
        : h('p', {class: 'note', text: 'Every call already has a date stamp, so nothing here needs doing.'}),
      stampOpen && sp.length ? h('div', {},
        table(['Call', 'Call date', 'Would be stamped', 'Where the date comes from'], sp.slice(0, 60).map((r) => [String(r.cad || r.num || r.id), r.date || '', String(r.to).slice(0, 19).replace('T', ' '), r.from])),
        sp.length > 60 ? h('p', {class: 'note', text: `+ ${sp.length - 60} more, all stamped the same way`}) : null,
        h('div', {class: 'row', style: 'margin-top:10px'}, h('button', {class: 'btn primary', type: 'button', text: `Stamp ${sp.length} call${sp.length === 1 ? '' : 's'}`, onclick: stampNow}),
          h('button', {class: 'btn', type: 'button', text: 'Cancel', onclick: () => { stampOpen = false; render(); }}))) : null);

    const word = {new: 'new', update: 'update'};
    const drRows = plan ? [['in', plan.in], ['out', plan.out]].flatMap(([dir, list]) => list.map((d) => [pill(dir, dir === 'in' ? 'c-c9' : 'c-ready'), word[d.kind], d.label, showFields(d.fields)])) : [];
    const dry = h('div', {class: 'xcard'},
      h('div', {class: 'row between'}, h('h3', {text: 'Dry run - nothing written'}), h('button', {class: 'btn', type: 'button', text: plan ? 'Run it again' : 'Dry-run the next sync', disabled: busy, onclick: runDry})),
      planErr ? h('p', {class: 'warn', text: planErr}) : null,
      plan ? h('div', {},
        h('p', {class: 'note', text: `Read the shared file as it is now${plan.file_at ? ' (written ' + when(plan.file_at) + (plan.file_from ? ' by ' + plan.file_from : '') + ')' : ''} and compared it with this device using the app's own merge rules. Nothing was changed on this device or in the file.`}),
        hrow('Would change', `in ${plan.in.length} · out ${plan.out.length}${plan.tombs ? ` · ${plan.tombs} deleted call${plan.tombs === 1 ? '' : 's'} out` : ''} · ${plan.conflicts.length} conflict${plan.conflicts.length === 1 ? '' : 's'}`),
        hrow('Calls', `${Object.values(S.reports).filter((r) => r && !r.test).length} on this device · ${plan.calls_file} in the file`),
        hrow('Test calls', 'never written to the file'),
        drRows.length ? table(['Direction', 'Change', 'Call / record', 'Fields that differ'], drRows.slice(0, 40)) : h('p', {class: 'note', text: 'Both sides already match - the next sync would change nothing.'}),
        drRows.length > 40 ? h('p', {class: 'note', text: `+ ${drRows.length - 40} more rows`}) : null)
        : !planErr ? h('p', {class: 'note', text: 'Reads sync\\station93-data.json and lists every record the next sync would bring in or send out, with the fields that differ. Nothing is saved until you press Sync now.'}) : null);

    const reqs = Object.values(S.requests || {}).filter((r) => r && !DONE.test(String(r.status || ''))).sort((a, b) => String(b.updated_at || b.at || '').localeCompare(String(a.updated_at || a.at || '')));
    const tiles = h('div', {class: 'xtiles'}, [
      [Object.values(S.reports).filter((r) => r && !r.test).length, 'calls on this device'], [plan ? plan.calls_file : '—', 'calls in the shared file'], [Object.keys(S.crew).length, 'crew'],
      [reqs.length, 'open requests to Claude'], [Object.keys(S.devices || {}).length, 'devices on the file'], [Object.values(S.tasks || {}).filter((t) => t && !/^(done|rejected|cancelled)$/.test(t.status || '')).length, 'open orders']
    ].map(([n, l]) => h('div', {class: 'xtile'}, h('b', {text: String(n)}), h('span', {text: l}))));

    const conf = plan ? plan.conflicts : [];
    const confCard = h('div', {class: 'xcard'}, h('h3', {text: `Conflicts to settle${conf.length ? ' (' + conf.length + ')' : ''}`}),
      !plan ? h('p', {class: 'note', text: 'Run a dry run to check. A conflict is a record changed both here and in the file since this device last synced.'})
        : conf.length ? h('div', {}, conf.map((x) => h('div', {class: 'xhrow'},
          h('div', {}, h('b', {text: x.label}), h('div', {class: 'note', text: `${x.c} · file ${when(x.theirs)} vs this device ${when(x.mine)} · the sync would keep the ${x.keeps}'s · differs in ${showFields(x.fields)}`})),
          h('div', {class: 'row'}, h('button', {class: 'btn', type: 'button', text: 'Keep this device\'s', onclick: () => keepMine(x)}), h('button', {class: 'btn', type: 'button', text: 'Take the file\'s', onclick: () => takeFile(x)})))))
          : h('p', {class: 'note', text: 'Nothing to settle.'}));

    const reqCard = h('div', {class: 'xcard'}, h('h3', {text: 'Open requests to Claude'}),
      reqs.length ? h('div', {}, reqs.slice(0, 40).map((r) => {
        const inp = h('input', {type: 'text', placeholder: 'Reply note (optional, no patient details)', 'aria-label': 'Reply note', style: 'flex:1;min-width:170px'});
        return h('div', {class: 'xreq'}, h('div', {class: 'row between'}, h('b', {text: `${r.cad || r.report || '—'} · ${String(r.action || '').replace(/_/g, ' ')}`}), pill(String(r.status || 'open'), 'c-c9')),
          r.note ? h('p', {class: 'note', text: String(r.note).slice(0, 300)}) : null,
          h('div', {class: 'row'}, inp, h('button', {class: 'btn primary', type: 'button', text: 'Mark done', onclick: () => answer(r, 'done', inp.value.trim())}), h('button', {class: 'btn', type: 'button', text: 'Decline', onclick: () => answer(r, 'declined', inp.value.trim())})));
      })) : h('p', {class: 'note', text: 'No open requests.'}),
      h('p', {class: 'note', text: 'Marking one done or declined goes into the shared file with the next sync, so Claude sees the answer. Nothing is sent or Completed from here.'}));

    const agents = h('div', {class: 'xcard'}, h('h3', {text: 'Agents'}), table(['Agent', 'Status', 'Last note', 'When'], Object.entries(S.agent_status || {}).sort().map(([id, a]) => [String(a.id || id), pill(String(a.status || '—'), a.status === 'waiting' ? 'c-needs' : a.status === 'working' ? 'c-c9' : 'c-done'), h('span', {class: 'note', text: String(a.note || '').slice(0, 160)}), when(a.at)])));
    const devices = h('div', {class: 'xcard'}, h('h3', {text: 'Devices on the shared file'}), table(['Device', 'User', 'Last seen', 'State'], Object.values(S.devices || {}).sort((a, b) => String(b.last_seen || '').localeCompare(String(a.last_seen || ''))).slice(0, 12).map((d) => [
      (d.name || d.id) + (d.id === A.DEV ? ' · this device' : ''), d.user || '', when(d.last_seen), d.revoked ? pill('revoked', 'c-blocked') : d.retired ? pill('retired', 'c-done') : pill('active', 'c-ready')])));
    const log = h('div', {class: 'xcard'}, h('h3', {text: 'Sync log'}), table(['When', 'Mode', 'Result', 'Waiting after'], A.syncLog().map((l) => [when(l.at), l.mode || '', l.error ? h('span', {class: 'warn', text: 'failed: ' + l.error}) : (l.note || (l.got ? `${l.got} update${l.got === 1 ? '' : 's'} received` : 'nothing new')), l.error ? '' : String(l.waiting ?? '')])),
      h('p', {class: 'note', text: 'The newest 24 syncs on this device. Test calls never leave this device.'}));

    host.replaceChildren(h('div', {class: 'xwrap'}, head, state, stamp, dry, tiles, confCard, reqCard, agents, devices, log));
  }

  window.ST93Exchange = {
    render(view, api) { A = api; host = view; render(); },
    plan: () => plan
  };
})();
