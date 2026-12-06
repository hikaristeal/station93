// Station 93 - call type icons (2.25.0). Small original line icons that follow the theme colour (currentColor).
// kindOf(r) picks an icon from the call's NERIS incident type, or from the dispatch type when no NERIS type is set yet
// (a dispatch code such as 10D01 marks a medical call; its letter gives the response level). info(r) also gives a readable incident type.
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  // each icon: list of [tag, attrs]; viewBox 0 0 24 24, stroked
  const P = (d) => ['path', {d}];
  const C = (cx, cy, r) => ['circle', {cx, cy, r}];
  const ICONS = {
    fire: [P('M12 3c.8 2.8 4.5 4.6 4.5 9a4.5 4.5 0 0 1-9 0c0-2.3 1.1-3.6 2.2-4.6-.1 1.9.7 3 1.8 3.1.1-2.8-.9-4.8.5-7.5z')],
    house: [P('M3.5 11.5 12 4.5l8.5 7'), P('M5.5 10v10h13V10'), P('M12 18.5c-1.6 0-2.5-1-2.5-2.2 0-1.5 1.1-2.1 1.7-3.3.5 1 .5 1.6 1.3 2 .3-.6.4-1.1.4-1.6 1 .9 1.6 1.8 1.6 2.9 0 1.2-1 2.2-2.5 2.2z')],
    brush: [P('M3 20h18'), P('M6 20c0-2.5.6-4 1.6-5.2'), P('M18 20c0-2.5-.6-4-1.6-5.2'), P('M12 17.5c-2.2 0-3.5-1.4-3.5-3.2 0-2.3 1.8-3.3 2.6-5.3.8 1.6.8 2.5 2 3.1.5-.9.6-1.7.6-2.5 1.5 1.4 2.3 2.8 2.3 4.5 0 2-1.6 3.4-4 3.4z')],
    carfire: [P('M4.5 17h15v-3.5l-1.8-4.5H6.3L4.5 13.5z'), C(8, 17.5, 1.6), C(16, 17.5, 1.6), P('M12 7.5c-1.2 0-1.9-.8-1.9-1.8 0-1.2.9-1.7 1.4-2.7.4.8.4 1.3 1 1.6.3-.5.3-.9.3-1.3.8.7 1.2 1.4 1.2 2.3 0 1.1-.8 1.9-2 1.9z')],
    mvc: [P('M3 17h11v-3l-1.4-3.5H5.2L3.8 14z'), C(6, 17.5, 1.5), C(11, 17.5, 1.5), P('M17 6l1.5 3M21 8.5l-2.5 1.5M20.5 13l-2-.8M15.5 4.5l.5 2.5')],
    medical: [P('M12 20s-7.5-4.4-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.6 12 20 12 20z'), P('M6 12h3l1.3-2.3 2 4.6 1.4-2.3H18')],
    injury: [P('M4.6 14.8 14.8 4.6a2.8 2.8 0 0 1 4 4L8.6 18.8a2.8 2.8 0 0 1-4-4z'), P('M9.5 9.5l5 5'), C(11.2, 12.8, .4), C(12.8, 11.2, .4)],
    rescue: [C(12, 12, 8), C(12, 12, 3.5), P('M14.5 9.5l3.2-3.2M9.5 14.5l-3.2 3.2M14.5 14.5l3.2 3.2M9.5 9.5 6.3 6.3')],
    water: [P('M3 9c1.5 0 1.5-1.5 3-1.5S7.5 9 9 9s1.5-1.5 3-1.5S13.5 9 15 9s1.5-1.5 3-1.5S19.5 9 21 9'), P('M3 13.5c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5'), P('M3 18c1.5 0 1.5-1.5 3-1.5S7.5 18 9 18s1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5')],
    hazmat: [P('M12 3.5 21 19.5H3z'), P('M12 10v4.5'), C(12, 17, .5)],
    smoke: [P('M7 18h10a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6-1.2A3.6 3.6 0 0 0 7 18z'), P('M9 21h6')],
    alarm: [P('M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z'), P('M10 20.5a2 2 0 0 0 4 0'), P('M3.5 8.5a9 9 0 0 1 2-4M20.5 8.5a9 9 0 0 0-2-4')],
    tree: [P('M12 3l5.5 7.5h-3l4 5.5H5.5l4-5.5h-3z'), P('M12 16v5'), P('M8 21h8')],
    assist: [C(12, 5.5, 2), P('M12 8v7M8.5 11h7M10 21l2-6 2 6'), P('M18.5 9V4.5M16.8 6.2l1.7-1.7 1.7 1.7')],
    cancel: [C(12, 12, 8.5), P('M8.3 12.3l2.5 2.5 5-5.3')],
    law: [P('M12 3 19 6v5.5c0 4.5-3 7.6-7 9.5-4-1.9-7-5-7-9.5V6z'), P('M12 8.5l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z')],
    unknown: [C(12, 12, 8.5), P('M9.7 9.5a2.4 2.4 0 0 1 4.6.9c0 1.7-2.3 2-2.3 3.6'), C(12, 16.8, .4)]
  };
  // colour group per icon (CSS: .cico.g-<group>)
  const GROUP = {fire: 'fire', house: 'fire', brush: 'fire', carfire: 'fire', medical: 'med', injury: 'med', rescue: 'rescue', mvc: 'rescue', water: 'rescue',
    hazmat: 'haz', smoke: 'haz', alarm: 'alarm', tree: 'serv', assist: 'serv', cancel: 'none', law: 'law', unknown: 'none'};
  const NAME = {fire: 'Fire', house: 'Structure fire', brush: 'Brush / outside fire', carfire: 'Vehicle fire', medical: 'Medical', injury: 'Medical - injury', rescue: 'Rescue',
    mvc: 'Motor vehicle crash', water: 'Water rescue', hazmat: 'Hazardous situation', smoke: 'Smoke / odor / CO', alarm: 'Alarm', tree: 'Tree / obstruction', assist: 'Public assist',
    cancel: 'Cancelled / no emergency', law: 'Law enforcement support', unknown: 'Call type not set'};
  // Dispatch codes such as 10D01 / 17B02 give the response level from the letter (Alex, 12/06): A, B and Ω = non-emergent; C, D, E = emergent.
  const LEVEL = {A: 'Non-emergent', B: 'Non-emergent', 'Ω': 'Non-emergent', O: 'Non-emergent', C: 'Emergent', D: 'Emergent', E: 'Emergent'};
  const code = (t) => { const m = /(?:^|[\s(])(\d{1,2})([A-EOΩ])(\d{1,2})?\b/i.exec(String(t || '')); if (!m) return null; const L = m[2].toUpperCase(); return {code: (m[1] + m[2] + (m[3] || '')).toUpperCase(), level: LEVEL[L] || ''}; };
  const WORDS = [
    [/structure fire|house fire|building fire|residential fire|commercial fire/i, 'house'], [/brush|grass|wildland|woods fire|outside fire|debris fire|controlled burn|illegal burn/i, 'brush'],
    [/vehicle fire|car fire|truck fire/i, 'carfire'], [/\bmvc\b|mva|crash|collision|wreck|accident|rollover|traffic/i, 'mvc'], [/water|drown|boat|dive/i, 'water'],
    [/extricat|entrap|rescue|trapped/i, 'rescue'], [/alarm/i, 'alarm'], [/hazmat|hazardous|spill|leak|gas odor|natural gas|propane|fuel/i, 'hazmat'], [/smoke|odor|\bco\b|carbon monoxide|investigat/i, 'smoke'],
    [/tree|limb|power ?line|line down|wires? down|storm|debris|obstruct|roadway/i, 'tree'], [/lift assist|assist|welfare|public service|lockout|standby/i, 'assist'],
    [/fire/i, 'fire'], [/fall|injur|trauma|lacerat|bleed/i, 'injury'], [/\bems\b|medic|sick|chest|breath|pain|unresponsive|uncons|seiz|stroke|diabet|overdose|cardiac|psych/i, 'medical'],
    [/cancel|no emergency|false/i, 'cancel'], [/police|law|sheriff/i, 'law']];
  function fromNeris(key) {
    const [c, g, t] = String(key || '').split('@@'); const tt = (t || '') + ' ' + (g || '');
    if (c === 'FIRE') return g === 'STRUCTURE_FIRE' ? 'house' : g === 'OUTSIDE_FIRE' ? 'brush' : g === 'TRANSPORTATION_FIRE' ? 'carfire' : 'fire';
    if (c === 'MEDICAL') return g === 'INJURY' ? 'injury' : 'medical';
    if (c === 'RESCUE') return g === 'WATER' ? 'water' : g === 'TRANSPORTATION' ? 'mvc' : 'rescue';
    if (c === 'HAZSIT') return /ODOR|SMOKE|CO_|CARBON|INVESTIGATION/.test(tt) ? 'smoke' : 'hazmat';
    if (c === 'PUBSERV') return g === 'ALARMS_NONMED' ? 'alarm' : g === 'DISASTER_WEATHER' || /OBSTRUCT|DEBRIS|TREE|WIRE|POWER/.test(tt) ? 'tree' : 'assist';
    if (c === 'NOEMERG') return /ALARM/.test(tt) ? 'alarm' : 'cancel';
    if (c === 'LAWENFORCE') return 'law';
    return null;
  }
  function fromText(t) { for (const [re, k] of WORDS) if (re.test(t || '')) return k; return code(t) ? 'medical' : 'unknown'; }   // a bare dispatch code is a medical call
  // {kind, group, title, cat, sub, level, code, neris}: title = what it is; sub = the dispatch text when it says something else
  function info(r, labelOf, catOf) {
    const key = (r.ntypes || [])[0]; const t = String(r.type || '').trim(); const c = code(t);
    const lvl = {level: c ? c.level : '', code: c ? c.code : ''};
    if (key) {
      const kind = fromNeris(key) || fromText(t); const title = labelOf ? labelOf(key) : key.split('@@').pop().replace(/_/g, ' ').toLowerCase();
      return Object.assign({kind, group: GROUP[kind], title, cat: catOf ? catOf(key) : '', sub: t && t.toLowerCase() !== String(title).toLowerCase() ? t : '', neris: true}, lvl);
    }
    const kind = fromText(t); const title = kind === 'unknown' ? (t || 'Call type not set') : NAME[kind];
    return Object.assign({kind, group: GROUP[kind], title, cat: '', sub: t && t.toLowerCase() !== title.toLowerCase() ? t : '', neris: false}, lvl);
  }
  function svg(kind, size) {
    const s = document.createElementNS(NS, 'svg'); const px = String(size || 22);
    for (const [k, v] of Object.entries({viewBox: '0 0 24 24', width: px, height: px, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false'})) s.setAttribute(k, v);
    for (const [tag, at] of ICONS[kind] || ICONS.unknown) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, String(v)); s.append(e); }
    return s;
  }
  window.ST93Icons = {info, svg, kinds: Object.keys(ICONS), NAME, GROUP, code};
})();
