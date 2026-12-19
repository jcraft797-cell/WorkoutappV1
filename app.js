{
// ---------- Starting program (Greek God style template; edit it in the Program tab) ----------
const RPT = [[4, 6], [6, 8], [8, 10]];
const DEFAULT_PROGRAM = {
  days: [
    { id: 'A', name: 'Chest, back & arms', ex: [
      { id: 'incline-bench', name: 'Incline barbell bench press', type: 'rpt', reps: RPT, inc: 5, note: 'Main lift. Warm up, then hit your heaviest set first.' },
      { id: 'weighted-chins', name: 'Weighted chin-ups', type: 'rpt', reps: RPT, inc: 5, bw: true, note: 'Log the added weight. 0 means bodyweight.' },
      { id: 'lateral-raise', name: 'Cable lateral raises', type: 'straight', reps: [[10, 12], [10, 12], [10, 12]], inc: 2.5 },
      { id: 'rope-pushdown', name: 'Triceps rope pushdowns', type: 'straight', reps: [[8, 12], [8, 12]], inc: 5 }
    ] },
    { id: 'B', name: 'Legs & mobility', ex: [
      { id: 'leg-extension', name: 'Leg extensions', type: 'rpt', reps: [[8, 10], [10, 12], [12, 15]], inc: 5, note: 'Pause for a second at the top of each rep.' },
      { id: 'hamstring-curl', name: 'Seated hamstring curls', type: 'rpt', reps: [[8, 10], [10, 12], [12, 15]], inc: 5, note: 'Control the way back up. Strong hamstrings protect your back in the golf swing.' },
      { id: 'hip-abduction', name: 'Hip abduction machine', type: 'straight', reps: [[12, 15], [12, 15], [12, 15]], inc: 5, note: 'Lean slightly forward. Strong glutes keep your lead hip stable as you turn through the ball.' },
      { id: 'pallof-press', name: 'Pallof press', type: 'straight', reps: [[10, 12], [10, 12]], inc: 2.5, note: 'Reps per side. Resist the cable pulling you round: core control for the swing.' },
      { id: 'mobility', name: 'Hip & upper back mobility', type: 'time', reps: [[10, 15]], note: '90/90 hip switches, half-kneeling hip flexor stretch, open books, and cat-cow. Easy and slow.' },
      { id: 'incline-walk', name: 'Incline walk', type: 'time', reps: [[20, 30]], dist: true, note: 'Treadmill at a steady pace you could talk at, or walk outside. Log the miles if you know them.' }
    ] },
    { id: 'C', name: 'Chest, back & shoulders', ex: [
      { id: 'flat-db-press', name: 'Flat dumbbell bench press', type: 'rpt', reps: [[6, 8], [8, 10], [10, 12]], inc: 5, note: 'Replaces dips. Dumbbells let your shoulders move freely. Log weight per hand.' },
      { id: 'cable-row', name: 'Seated cable rows', type: 'rpt', reps: [[6, 8], [8, 10], [10, 12]], inc: 5 },
      { id: 'db-shoulder-press', name: 'Seated dumbbell shoulder press', type: 'rpt', reps: [[6, 8], [8, 10], [10, 12]], inc: 5, note: 'Log weight per hand.' },
      { id: 'lateral-raise', name: 'Cable lateral raises', type: 'straight', reps: [[10, 12], [10, 12], [10, 12]], inc: 2.5 },
      { id: 'incline-curl', name: 'Incline dumbbell curls', type: 'straight', reps: [[8, 12], [8, 12]], inc: 5, note: 'Log dumbbell weight per hand.' }
    ] }
  ]
};
// Bump this when DEFAULT_PROGRAM changes, so phones pick up the new program.
const TEMPLATE_VERSION = 2;

const KEY = 'rptlog.v1';
const clone = o => JSON.parse(JSON.stringify(o));
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const fmt = n => n == null ? '' : (Math.round(n * 10) / 10).toString();
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const pdate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fdate = (s, o = { weekday: 'short', month: 'short', day: 'numeric' }) => pdate(s).toLocaleDateString(undefined, o);
const roundTo = (w, step) => step > 0 ? Math.round(w / step) * step : Math.round(w * 2) / 2;
const e1rm = (w, r) => w * (1 + r / 30);

let S = load();
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.program && Array.isArray(d.logs)) return d; } catch (e) {}
  return { v: 1, unit: 'lb', program: clone(DEFAULT_PROGRAM), logs: [], draft: null, tplv: TEMPLATE_VERSION };
}
// New starting program: load it automatically unless you've customised yours, in which case Today offers it.
if ((S.tplv || 1) < TEMPLATE_VERSION && !S.edited) { S.program = clone(DEFAULT_PROGRAM); S.tplv = TEMPLATE_VERSION; S.draft = null; }
const templateWaiting = () => (S.tplv || 1) < TEMPLATE_VERSION;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
try { navigator.storage?.persist?.(); } catch (e) {}

const U = () => S.unit || 'lb';
const days = () => S.program.days;
const sortedLogs = () => [...S.logs].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.t - b.t);
const allExercises = () => {
  const m = new Map();
  days().forEach(d => d.ex.forEach(e => { if (!m.has(e.id)) m.set(e.id, e); }));
  S.logs.forEach(l => Object.keys(l.entries).forEach(id => { if (!m.has(id)) m.set(id, { id, name: l.names?.[id] || id }); }));
  return m;
};
function lastFor(id) {
  const L = sortedLogs();
  for (let i = L.length - 1; i >= 0; i--) { if (L[i].id === S.draft?.editing) continue; const s = L[i].entries[id]; if (s && s.length) return { date: L[i].date, sets: s }; }
  return null;
}
function nextDayId() {
  const L = sortedLogs(), D = days();
  if (!L.length) return D[0].id;
  const i = D.findIndex(d => d.id === L.at(-1).dayId);
  return D[(i + 1) % D.length].id;
}
function ensureDraft() {
  const D = days();
  const hasData = S.draft && Object.values(S.draft.sets).some(a => a.some(s => s && (s.w !== '' || s.r !== '')));
  if (!S.draft) S.draft = { dayId: nextDayId(), date: today(), sets: {} };
  if (!hasData) { S.draft.date = today(); S.draft.dayId = S.draft.manual ? S.draft.dayId : nextDayId(); }
  if (!D.some(d => d.id === S.draft.dayId)) S.draft.dayId = D[0].id;
}

// ---------- Progression ----------
// Double progression: hit the top of the rep range on a set -> add weight next time; otherwise same weight, one more rep.
function plan(ex, last) {
  const sets = last?.sets || [];
  if (ex.type === 'time') return ex.reps.map(([lo, hi], i) => { const s = sets[i]; return s ? { w: s.w || null, r: Math.min(Math.max(s.r, lo), hi), from: s } : null; });
  return ex.reps.map(([lo, hi], i) => {
    const s = sets[i];
    if (s && s.w != null && s.r != null) {
      if (s.r >= hi) return { w: s.w + (ex.inc || 0), r: lo, up: ex.inc > 0, from: s };
      return { w: s.w, r: Math.min(Math.max(s.r + 1, lo), hi), up: false, from: s };
    }
    if (ex.type === 'rpt' && i > 0 && sets[0]?.w != null) {
      const top = sets[0].r >= ex.reps[0][1] ? sets[0].w + (ex.inc || 0) : sets[0].w;
      return { w: roundTo(top * (1 - 0.1 * i), ex.inc || 2.5), r: lo, up: false, derived: true };
    }
    return null;
  });
}
const wLabel = (ex, w) => ex.bw ? (w ? '+' + fmt(w) : 'BW') : fmt(w);
const setStr = (ex, s) => ex.type === 'time' ? `${fmt(s.r)} min${s.w ? ' · ' + fmt(s.w) + ' mi' : ''}` : `${wLabel(ex, s.w)}×${s.r}`;
const rng = ([lo, hi]) => lo === hi ? String(lo) : lo + '–' + hi;

function tipFor(ex, last, p) {
  if (ex.type === 'time') {
    const [lo, hi] = ex.reps[0], s = last?.sets[0];
    if (!s) return { t: `Aim for ${rng(ex.reps[0])} minutes.`, up: false };
    if (s.r >= hi && ex.dist) return { t: `You did the full ${hi} minutes. Keep the time and try to cover a little more distance${s.w ? ' than ' + fmt(s.w) + ' mi' : ''}.`, up: true };
    if (s.r >= hi) return { t: `Full ${hi} minutes last time. Keep it up.`, up: false };
    return { t: `Last time ${fmt(s.r)} min. Aim for ${Math.min(s.r + 5, hi)} today.`, up: false };
  }
  if (!last) return { t: ex.type === 'rpt' ? 'First time: work up to a weight you can lift for the top of set 1’s range with good form. The back-off sets fill in about 10% lighter as you type.' : 'First time: pick a weight you can do for the low end of the range.', up: false };
  const top = p[0];
  if (!top) return null;
  const [lo, hi] = ex.reps[0];
  if (top.up) return { t: `You got ${top.from.r} reps on set 1, the top of ${lo}–${hi}. Go up to ${wLabel(ex, top.w)} ${ex.bw && !top.w ? '' : U()} today.`, up: true };
  if (top.from.r < lo) return { t: `Set 1 came in under ${lo} reps last time. Stay at ${wLabel(ex, top.w)} and aim for ${lo}.`, up: false };
  return { t: `Stay at ${wLabel(ex, top.w)} on set 1 and beat ${top.from.r} reps: aim for ${top.r}.`, up: false };
}

// ---------- Rendering ----------
let route = 'today';
const app = $('#app');
function go() {
  const h = location.hash.slice(1);
  route = ['today', 'history', 'progress', 'program'].includes(h) ? h : 'today';
  document.querySelectorAll('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === route));
  ({ today: renderToday, history: renderHistory, progress: renderProgress, program: renderProgram })[route]();
}
addEventListener('hashchange', () => { go(); scrollTo(0, 0); });

function toast(msg) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
  document.body.append(t); setTimeout(() => t.remove(), 2600);
}

function renderToday() {
  ensureDraft(); save();
  const D = days(), d = D.find(x => x.id === S.draft.dayId), next = nextDayId();
  const cards = d.ex.map(ex => {
    const last = lastFor(ex.id), p = plan(ex, last), tip = tipFor(ex, last, p);
    const cur = S.draft.sets[ex.id] || [];
    const rows = ex.reps.map(([lo, hi], i) => {
      const c = cur[i] || {}, s = p[i];
      if (ex.type === 'time') return `<div class="set">
        <span class="sn">Time<small>${rng([lo, hi])} min</small></span>
        <input id="r-${esc(ex.id)}-${i}" data-ex="${esc(ex.id)}" data-i="${i}" data-f="r" inputmode="decimal" autocomplete="off" aria-label="Minutes" placeholder="${s ? s.r : rng([lo, hi])} min" value="${esc(c.r ?? '')}">
        <span class="x">${ex.dist ? '·' : ''}</span>
        ${ex.dist ? `<input id="w-${esc(ex.id)}-${i}" data-ex="${esc(ex.id)}" data-i="${i}" data-f="w" data-dist="1" inputmode="decimal" autocomplete="off" aria-label="Miles" placeholder="miles" value="${esc(c.w ?? '')}">` : '<span></span>'}
        <span class="badge" id="b-${esc(ex.id)}-${i}"></span>
      </div>`;
      return `<div class="set">
        <span class="sn">Set ${i + 1}<small>${lo === hi ? lo : lo + '–' + hi} reps</small></span>
        <input id="w-${esc(ex.id)}-${i}" data-ex="${esc(ex.id)}" data-i="${i}" data-f="w" inputmode="decimal" autocomplete="off" aria-label="Set ${i + 1} weight" placeholder="${s ? esc(fmt(s.w)) : U()}" value="${esc(c.w ?? '')}">
        <span class="x">×</span>
        <input id="r-${esc(ex.id)}-${i}" data-ex="${esc(ex.id)}" data-i="${i}" data-f="r" inputmode="numeric" autocomplete="off" aria-label="Set ${i + 1} reps" placeholder="${s ? s.r : lo + '–' + hi}" value="${esc(c.r ?? '')}">
        <span class="badge" id="b-${esc(ex.id)}-${i}"></span>
      </div>`;
    }).join('');
    return `<article class="ex" data-ex="${esc(ex.id)}">
      <h2>${esc(ex.name)}</h2>
      <p class="meta">${ex.type === 'time' ? (ex.dist ? 'Cardio' : 'Mobility') + ' · ' + rng(ex.reps[0]) + ' minutes' : (ex.type === 'rpt' ? 'Reverse pyramid' : 'Straight sets') + ' · ' + ex.reps.length + ' sets · ' + (ex.inc ? '+' + fmt(ex.inc) + ' ' + U() + ' jumps' : 'add reps') + (ex.bw ? ' · added weight' : '')}</p>
      ${ex.note ? `<p class="note">${esc(ex.note)}</p>` : ''}
      <p class="last">${last ? `Last time, ${esc(fdate(last.date))}: ${last.sets.map((s, i) => i === 0 ? `<b>${esc(setStr(ex, s))}</b>` : esc(setStr(ex, s))).join(', ')}` : 'No history yet.'}</p>
      ${tip ? `<p class="tip${tip.up ? ' up' : ''}">${esc(tip.t)}</p>` : ''}
      ${rows}
    </article>`;
  }).join('');
  app.innerHTML = `<section class="hero"><div class="wrap">
      <p class="sub">${S.draft.dayId === next ? 'Next up in your rotation' : 'Picked manually · rotation says ' + esc(next)} · Workout ${esc(d.id)}</p>
      <h1>${esc(d.name)}</h1>
      <div class="row">
        <div class="chips" role="group" aria-label="Choose workout">${D.map(x => `<button class="chip${x.id === d.id ? ' on' : ''}" data-day="${esc(x.id)}" aria-pressed="${x.id === d.id}">${esc(x.id)}</button>`).join('')}</div>
        <input type="date" id="wdate" aria-label="Workout date" value="${esc(S.draft.date)}">
      </div>
    </div></section>
    <main class="wrap">
      ${templateWaiting() ? `<section class="panel"><h2>Updated starting program</h2><p>There's a new version of the starting program. You've edited yours, so it wasn't swapped in automatically. Loading it replaces your workouts list; your logged history stays.</p><div class="btns"><button class="btn sm" id="tplyes">Load new program</button><button class="btn ghost sm" id="tplno">Keep mine</button></div></section>` : ''}
      ${cards}
      <button class="btn big" id="finish">Finish &amp; save workout</button>
      <div class="links"><button class="link" id="clear">Clear today’s entries</button></div>
    </main>`;
  d.ex.forEach(ex => { const p = plan(ex, lastFor(ex.id)); ex.reps.forEach((_, i) => badge(ex, i)); updateBackoff(ex, p); });
}

function exById(id) { return days().find(x => x.id === S.draft.dayId)?.ex.find(e => e.id === id); }
function badge(ex, i) {
  const el = document.getElementById(`b-${ex.id}-${i}`); if (!el) return;
  const c = S.draft.sets[ex.id]?.[i], r = num(c?.r), [lo, hi] = ex.reps[i];
  el.className = 'badge';
  if (r == null) { el.textContent = ''; return; }
  if (ex.type === 'time') { el.textContent = r >= lo ? '✓ done' : ''; return; }
  if (r >= hi && ex.inc) { el.textContent = `+${fmt(ex.inc)} next`; el.classList.add('up'); }
  else if (r >= hi) { el.textContent = 'top of range'; el.classList.add('up'); }
  else if (r < lo) el.textContent = 'under range';
  else el.textContent = '✓ in range';
}
// For reverse pyramid: once set 1's weight is typed, suggest back-off sets ~10% lighter each (unless history already gives a number).
function updateBackoff(ex, p) {
  if (ex.type !== 'rpt') return;
  const top = num(S.draft.sets[ex.id]?.[0]?.w);
  ex.reps.forEach((_, i) => {
    if (!i) return;
    const el = document.getElementById(`w-${ex.id}-${i}`);
    if (!el) return;
    if (p[i] && !p[i].derived) return;
    if (top != null) el.placeholder = fmt(roundTo(top * (1 - 0.1 * i), ex.inc || 2.5));
    else el.placeholder = p[i] ? fmt(p[i].w) : U();
  });
}

app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'wdate') { S.draft.date = t.value || today(); save(); return; }
  if (!t.dataset.f || route !== 'today') return;
  const id = t.dataset.ex, i = +t.dataset.i, ex = exById(id);
  const arr = S.draft.sets[id] ||= [];
  arr[i] = { ...(arr[i] || { w: '', r: '' }), [t.dataset.f]: t.value.trim() };
  save();
  if (ex) { badge(ex, i); if (i === 0) updateBackoff(ex, plan(ex, lastFor(id))); }
});
// Tap an empty weight box to drop in the suggested weight.
app.addEventListener('focusin', e => {
  const t = e.target;
  if (route !== 'today' || t.dataset.f !== 'w' || t.dataset.dist || t.value || !num(t.placeholder) && t.placeholder !== '0') return;
  t.value = t.placeholder;
  t.dispatchEvent(new Event('input', { bubbles: true }));
  requestAnimationFrame(() => { try { t.select(); } catch (err) {} });
});

let confirmAt = {};
function twoTap(btn, key, label, fn) {
  if (confirmAt[key] && Date.now() - confirmAt[key] < 4000) { confirmAt[key] = 0; fn(); return; }
  confirmAt[key] = Date.now(); const old = btn.textContent; btn.textContent = label;
  setTimeout(() => { if (btn.isConnected && btn.textContent === label) btn.textContent = old; }, 4000);
}

app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.day) { S.draft.dayId = b.dataset.day; S.draft.manual = b.dataset.day !== nextDayId(); save(); renderToday(); return; }
  if (b.id === 'finish') return finish();
  if (b.id === 'tplyes') { S.program = clone(DEFAULT_PROGRAM); S.tplv = TEMPLATE_VERSION; S.edited = false; S.draft = null; save(); renderToday(); toast('New program loaded'); return; }
  if (b.id === 'tplno') { S.tplv = TEMPLATE_VERSION; save(); renderToday(); return; }
  if (b.id === 'clear') return twoTap(b, 'clear', S.draft?.editing ? 'Tap again to cancel edit' : 'Tap again to clear', () => { const ed = S.draft?.editing; S.draft = null; save(); renderToday(); toast(ed ? 'Edit cancelled. Saved workout unchanged.' : 'Cleared'); });
  if (b.dataset.del) return twoTap(b, 'del' + b.dataset.del, 'Tap again to delete', () => { S.logs = S.logs.filter(l => l.id !== b.dataset.del); save(); renderHistory(); toast('Workout deleted'); });
  if (b.dataset.edit) return editLog(b.dataset.edit);
});

function finish() {
  const d = days().find(x => x.id === S.draft.dayId), entries = {}, names = {};
  d.ex.forEach(ex => {
    const sets = (S.draft.sets[ex.id] || []).map((s, i) => {
      const r = num(s?.r); if (r == null) return null;
      let w = num(s?.w);
      if (w == null) { const el = document.getElementById(`w-${ex.id}-${i}`); w = num(el?.placeholder) ?? 0; }
      return ex.type === 'time' ? { w: num(s?.w) ?? 0, r } : { w, r: Math.round(r) };
    }).filter(Boolean);
    if (sets.length) { entries[ex.id] = sets; names[ex.id] = ex.name; }
  });
  if (!Object.keys(entries).length) { toast('Enter reps for at least one set first'); return; }
  const id = S.draft.editing || ('w' + Date.now().toString(36));
  const old = S.logs.find(l => l.id === id);
  S.logs = S.logs.filter(l => l.id !== id);
  S.logs.push({ id, date: S.draft.date || today(), t: old?.t || Date.now(), dayId: d.id, dayName: d.name, entries, names });
  S.draft = null; save();
  renderToday(); scrollTo(0, 0);
  const nd = days().find(x => x.id === nextDayId());
  toast(`Saved. Next up: ${nd.id}, ${nd.name}`);
}

function editLog(id) {
  const l = S.logs.find(x => x.id === id); if (!l) return;
  if (!days().some(d => d.id === l.dayId)) { toast('That workout day no longer exists in your program'); return; }
  const sets = {};
  Object.entries(l.entries).forEach(([k, a]) => sets[k] = a.map(s => ({ w: String(s.w), r: String(s.r) })));
  S.draft = { dayId: l.dayId, date: l.date, sets, manual: true, editing: id };
  save(); location.hash = '#today'; go();
  toast('Editing: change the numbers, then save');
}

function renderHistory() {
  const L = sortedLogs().reverse(), ex = allExercises();
  app.innerHTML = `<main class="wrap"><h1 class="page-h">History</h1>
    ${L.length ? L.map(l => `<section class="hist">
      <header><h3>${esc(fdate(l.date, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }))}</h3><span class="meta">Workout ${esc(l.dayId)} · ${esc(l.dayName || '')}</span></header>
      <ul>${Object.entries(l.entries).map(([id, sets]) => { const e = ex.get(id) || { name: l.names?.[id] || id }; return `<li>${esc(l.names?.[id] || e.name)}: <span>${sets.map(s => esc(setStr(e, s))).join(' · ')}</span></li>`; }).join('')}</ul>
      <div class="btns"><button class="btn ghost sm" data-edit="${esc(l.id)}">Edit</button><button class="btn ghost sm" data-del="${esc(l.id)}">Delete</button></div>
    </section>`).join('') : '<p class="empty">No workouts saved yet. Finish one on the Today tab and it shows up here.</p>'}
  </main>`;
}

// ---------- Progress ----------
let progEx = null;
function seriesFor(id, ex) {
  return sortedLogs().filter(l => l.entries[id]?.length).map(l => {
    const sets = l.entries[id];
    if (ex?.type === 'time') return { date: l.date, w: sets[0].w, r: sets[0].r, v: sets[0].r, e: null, sets };
    const top = sets.reduce((a, s) => s.w > a.w || (s.w === a.w && s.r > a.r) ? s : a, sets[0]);
    return { date: l.date, w: top.w, r: top.r, v: top.w, e: Math.max(...sets.map(s => e1rm(s.w, s.r))), sets };
  });
}
function renderProgress() {
  const ex = allExercises(), withData = [...ex.values()].filter(e => S.logs.some(l => l.entries[e.id]?.length));
  if (!progEx || !ex.has(progEx)) progEx = (withData[0] || [...ex.values()][0])?.id;
  const e = ex.get(progEx), pts = seriesFor(progEx, e), timed = e?.type === 'time';
  const first = pts[0], lastp = pts.at(-1), best = pts.reduce((a, p) => !a || p.e > a.e ? p : a, null);
  const delta = pts.length > 1 ? lastp.v - first.v : null;
  app.innerHTML = `<main class="wrap"><h1 class="page-h">Progress</h1>
    <select class="big" id="pex" aria-label="Exercise">${[...ex.values()].map(x => `<option value="${esc(x.id)}"${x.id === progEx ? ' selected' : ''}>${esc(x.name)}${S.logs.some(l => l.entries[x.id]?.length) ? '' : ' (no data yet)'}</option>`).join('')}</select>
    ${pts.length ? `<div class="stats">
      <div class="stat"><b>${esc(setStr(e, lastp))}</b><span>${timed ? 'Latest session' : 'Latest top set'}</span></div>
      ${timed ? `<div class="stat"><b>${pts.length}</b><span>Sessions logged</span></div>` : `<div class="stat"><b>${fmt(Math.round(best.e))}</b><span>Best est. 1-rep max (${U()})</span></div>`}
      <div class="stat"><b class="${delta > 0 ? 'pos' : ''}">${delta == null ? '–' : (delta > 0 ? '+' : '') + fmt(delta)}</b><span>${timed ? 'Minutes' : 'Top set'} since ${esc(fdate(first.date, { month: 'short', day: 'numeric' }))}${timed ? '' : ' (' + U() + ')'}</span></div>
    </div>
    <div class="chart" id="chart"><svg id="csvg" role="img" aria-label="${timed ? 'Minutes' : 'Top set weight'} over time"></svg><div class="tt" id="tt" hidden></div></div>
    <table><thead><tr><th>Date</th><th>Sets</th><th>${timed ? '' : 'Est. 1RM'}</th></tr></thead><tbody>
      ${pts.slice().reverse().map(p => `<tr><td>${esc(fdate(p.date, { month: 'short', day: 'numeric' }))}</td><td>${p.sets.map(s => esc(setStr(e, s))).join(', ')}</td><td>${p.e == null ? '' : fmt(Math.round(p.e))}</td></tr>`).join('')}
    </tbody></table>` : '<p class="empty">No sets logged for this exercise yet.</p>'}
  </main>`;
  if (pts.length) drawChart(pts, e);
}
app.addEventListener('change', e => { if (e.target.id === 'pex') { progEx = e.target.value; renderProgress(); } });

let ro = null;
function drawChart(pts, ex) {
  const svg = $('#csvg'), tt = $('#tt'), box = $('#chart');
  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
    const m = { l: 40, r: 14, t: 14, b: 26 };
    const t0 = pdate(pts[0].date).getTime(), t1 = pdate(pts.at(-1).date).getTime();
    const ws = pts.map(p => p.v); let lo = Math.min(...ws), hi = Math.max(...ws);
    const pad = Math.max(ex.type === 'time' ? 2 : 5, (hi - lo) * 0.15); lo = Math.max(0, lo - pad); hi += pad;
    const x = p => pts.length === 1 ? (m.l + W - m.r) / 2 : m.l + (pdate(p.date).getTime() - t0) / (t1 - t0 || 1) * (W - m.l - m.r);
    const y = v => m.t + (1 - (v - lo) / (hi - lo)) * (H - m.t - m.b);
    const step = [1, 2.5, 5, 10, 20, 25, 50, 100].find(s => (hi - lo) / s <= 5) || 100;
    let grid = '';
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) grid += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${fmt(v)}</text>`;
    const xl = [pts[0], pts.at(-1)].filter((p, i, a) => i === 0 || p !== a[0]).map((p, i) => `<text x="${x(p)}" y="${H - 6}" text-anchor="${pts.length === 1 ? 'middle' : i ? 'end' : 'start'}" font-size="12" fill="var(--mute)">${esc(fdate(p.date, { month: 'short', day: 'numeric' }))}</text>`).join('');
    const path = pts.map((p, i) => (i ? 'L' : 'M') + x(p).toFixed(1) + ' ' + y(p.v).toFixed(1)).join('');
    const dots = pts.map(p => `<circle cx="${x(p)}" cy="${y(p.v)}" r="4.5" fill="var(--blue2)" stroke="var(--card)" stroke-width="2"/>`).join('');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = grid + xl + `<path d="${path}" fill="none" stroke="var(--blue2)" stroke-width="2" stroke-linejoin="round"/>` + dots +
      `<line id="xh" y1="${m.t}" y2="${H - m.b}" stroke="var(--mute)" stroke-dasharray="3 3" visibility="hidden"/>`;
    const xh = svg.querySelector('#xh');
    const show = ev => {
      const r = svg.getBoundingClientRect(), px = (ev.touches?.[0] || ev).clientX - r.left;
      let best = pts[0]; pts.forEach(p => { if (Math.abs(x(p) - px) < Math.abs(x(best) - px)) best = p; });
      xh.setAttribute('x1', x(best)); xh.setAttribute('x2', x(best)); xh.setAttribute('visibility', 'visible');
      tt.hidden = false; tt.textContent = `${fdate(best.date, { month: 'short', day: 'numeric' })}: ${setStr(ex, best)}`;
      tt.style.left = Math.min(Math.max(x(best) + 12, 70), box.clientWidth - 70) + 'px'; tt.style.top = (y(best.v) + 12) + 'px';
    };
    svg.onpointermove = show; svg.onpointerdown = show;
    svg.onpointerleave = () => { tt.hidden = true; xh.setAttribute('visibility', 'hidden'); };
  };
  ro?.disconnect(); ro = new ResizeObserver(draw); ro.observe(svg);
}

// ---------- Program editor ----------
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ex';
const repsStr = reps => reps.map(([a, b]) => a === b ? a : a + '-' + b).join(', ');
const parseReps = s => { const out = String(s).split(/[,;\s]+/).filter(Boolean).map(p => { const [a, b] = p.split(/[-–]/).map(n => parseInt(n, 10)); return isFinite(a) ? [a, isFinite(b) ? Math.max(a, b) : a] : null; }).filter(Boolean); return out.length ? out.slice(0, 8) : null; };

function renderProgram() {
  const names = [...allExercises().values()].map(e => e.name);
  app.innerHTML = `<main class="wrap"><h1 class="page-h">Program</h1>
    <section class="panel"><h2>How it works</h2><ol class="how">
      <li>Workouts rotate A → B → C. Train 3 days a week with a rest day between. B is your legs, golf strength and mobility day.</li>
      <li><b>Reverse pyramid:</b> after warm-ups, do your heaviest set first, then drop about 10% and do a couple more reps on each back-off set.</li>
      <li><b>Progression:</b> when you hit the top of a set’s rep range, add weight next time. Otherwise keep the weight and beat your reps.</li>
      <li>Rest about 3 minutes between heavy sets. Stop each set 1 rep short of failure.</li>
    </ol></section>
    ${days().map((d, di) => `<section class="day">
      <div class="day-h"><b>${esc(d.id)}</b><input id="dn-${di}" data-pd="${di}" data-k="name" value="${esc(d.name)}" aria-label="Workout ${esc(d.id)} name">
        <button class="ib" data-act="dayup" data-d="${di}" aria-label="Move workout up">↑</button>
        <button class="ib" data-act="daydel" data-d="${di}" aria-label="Delete workout">✕</button></div>
      ${d.ex.map((e, ei) => `<div class="pe">
        <div class="r1"><input id="en-${di}-${ei}" list="exnames" data-pd="${di}" data-pe="${ei}" data-k="name" value="${esc(e.name)}" aria-label="Exercise name">
          <button class="ib" data-act="up" data-d="${di}" data-e="${ei}" aria-label="Move up">↑</button>
          <button class="ib" data-act="del" data-d="${di}" data-e="${ei}" aria-label="Remove exercise">✕</button></div>
        <div class="r2">
          <label>Style<select id="et-${di}-${ei}" data-pd="${di}" data-pe="${ei}" data-k="type"><option value="rpt"${e.type === 'rpt' ? ' selected' : ''}>Reverse pyramid</option><option value="straight"${e.type === 'straight' ? ' selected' : ''}>Straight sets</option><option value="time"${e.type === 'time' ? ' selected' : ''}>Timed (cardio, mobility)</option></select></label>
          <label>${e.type === 'time' ? 'Minutes' : 'Reps per set'}<input id="er-${di}-${ei}" data-pd="${di}" data-pe="${ei}" data-k="reps" value="${esc(repsStr(e.reps))}" inputmode="text"></label>
          <label>Jump (${U()})<input id="ei-${di}-${ei}" data-pd="${di}" data-pe="${ei}" data-k="inc" value="${esc(fmt(e.inc))}" inputmode="decimal"></label>
        </div>
        <label class="chk"><input type="checkbox" id="eb-${di}-${ei}" data-pd="${di}" data-pe="${ei}" data-k="bw"${e.bw ? ' checked' : ''}> Bodyweight exercise (log added weight)</label>
      </div>`).join('')}
      <button class="btn ghost sm" data-act="add" data-d="${di}">+ Add exercise</button>
    </section>`).join('')}
    <datalist id="exnames">${[...new Set(names)].map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <div class="btns" style="margin-bottom:14px"><button class="btn ghost sm" data-act="addday">+ Add workout day</button>
      <button class="btn ghost sm" data-act="unit">Units: ${U()} (tap to switch)</button></div>
    <section class="panel"><h2>Back up your data</h2>
      <p>Your workouts are saved on this phone only. Copy a backup now and then and keep it somewhere safe, such as a note or an email to yourself.</p>
      <div class="btns"><button class="btn sm" data-act="copy">Copy backup</button><button class="btn ghost sm" data-act="dl">Download file</button></div>
      <p style="margin-top:14px">To restore, paste a backup below or choose a backup file. This replaces everything in the app.</p>
      <textarea id="imp" aria-label="Paste backup" placeholder="Paste backup here"></textarea>
      <div class="btns"><button class="btn ghost sm" data-act="imp">Restore pasted backup</button><label class="btn ghost sm" style="display:inline-flex;align-items:center">Choose file<input type="file" id="impfile" accept=".json,application/json" hidden></label></div>
    </section>
    <section class="panel"><h2>Start over</h2><p>Put the program back to the starting template. Your logged workouts stay.</p>
      <button class="btn danger sm" data-act="reset">Reset program</button></section>
  </main>`;
}
function programChange(t) {
  const d = days()[+t.dataset.pd]; if (!d) return;
  const k = t.dataset.k;
  if (t.dataset.pe == null) { d.name = t.value.trim() || 'Workout ' + d.id; S.edited = true; save(); return; }
  const e = d.ex[+t.dataset.pe];
  if (k === 'name') {
    const name = t.value.trim(); if (!name) return;
    const match = [...allExercises().values()].find(x => x.name.toLowerCase() === name.toLowerCase() && x.id !== e.id);
    if (match && t.type === 'text' && e.fresh) { Object.assign(e, clone({ ...match, fresh: false })); delete e.fresh; save(); renderProgram(); toast('Linked to your existing ' + match.name + ' history'); return; }
    e.name = name; delete e.fresh;
  }
  if (k === 'type') { e.type = t.value; if (e.type === 'time') { e.reps = [[20, 30]]; e.inc = 0; } save(); S.edited = true; renderProgram(); return; }
  if (k === 'reps') { const r = parseReps(t.value); if (r) e.reps = r; }
  if (k === 'inc') { const n = num(t.value); e.inc = n == null ? 0 : Math.max(0, n); }
  if (k === 'bw') e.bw = t.checked;
  S.edited = true; save();
}
app.addEventListener('change', e => { if (route === 'program' && e.target.dataset.pd != null) programChange(e.target); });
app.addEventListener('change', async e => {
  if (e.target.id !== 'impfile' || !e.target.files[0]) return;
  restore(await e.target.files[0].text());
});
function restore(txt) {
  try {
    const d = JSON.parse(txt);
    if (!d.program?.days?.length || !Array.isArray(d.logs)) throw 0;
    S = d; S.draft = null; save(); renderProgram(); toast(`Restored ${S.logs.length} workouts`);
  } catch (err) { toast('That does not look like an RPT Log backup'); }
}
app.addEventListener('click', async e => {
  const b = e.target.closest('button[data-act]'); if (!b || route !== 'program') return;
  const D = days(), di = +b.dataset.d, ei = +b.dataset.e, act = b.dataset.act;
  if (act === 'up' && ei > 0) { const a = D[di].ex; [a[ei - 1], a[ei]] = [a[ei], a[ei - 1]]; }
  else if (act === 'del') return twoTap(b, 'pdel' + di + ei, '?', () => { D[di].ex.splice(ei, 1); S.edited = true; save(); renderProgram(); });
  else if (act === 'add') { const base = 'New exercise'; let id = slug(base) + '-' + Date.now().toString(36); D[di].ex.push({ id, name: base, type: 'straight', reps: [[8, 12], [8, 12], [8, 12]], inc: 5, fresh: true }); S.edited = true; save(); renderProgram(); const inp = document.getElementById(`en-${di}-${D[di].ex.length - 1}`); inp?.focus(); inp?.select(); return; }
  else if (act === 'dayup' && di > 0) { [D[di - 1], D[di]] = [D[di], D[di - 1]]; relabel(); }
  else if (act === 'daydel') { if (D.length < 2) { toast('Keep at least one workout'); return; } return twoTap(b, 'ddel' + di, '?', () => { D.splice(di, 1); relabel(); S.edited = true; save(); renderProgram(); }); }
  else if (act === 'addday') { D.push({ id: '', name: 'New workout', ex: [] }); relabel(); }
  else if (act === 'unit') { S.unit = U() === 'lb' ? 'kg' : 'lb'; toast('Units set to ' + S.unit + '. Logged numbers are not converted.'); }
  else if (act === 'copy') { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('Backup copied. Paste it somewhere safe.'); } catch (err) { $('#imp').value = JSON.stringify(S); $('#imp').select(); toast('Copy blocked: the backup is in the box below, copy it from there'); } return; }
  else if (act === 'dl') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = `rpt-log-backup-${today()}.json`; document.body.append(a); a.click(); a.remove(); return; }
  else if (act === 'imp') return restore($('#imp').value);
  else if (act === 'reset') return twoTap(b, 'reset', 'Tap again to reset', () => { S.program = clone(DEFAULT_PROGRAM); S.tplv = TEMPLATE_VERSION; S.edited = false; S.draft = null; save(); renderProgram(); toast('Program reset'); });
  if (!['copy', 'dl', 'imp', 'unit'].includes(act)) S.edited = true;
  save(); renderProgram();
});
// Workouts are lettered by position (A, B, C…). Logged workouts keep the name they had.
function relabel() {
  const map = {};
  days().forEach((d, i) => { const id = String.fromCharCode(65 + i); if (d.id) map[d.id] = id; d.id = id; });
  if (S.draft) S.draft = null;
}

// Keep in-progress entries if the page reloads.
window.claude?.hot?.snapshot?.(() => ({ draft: S.draft }));

go();
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') {
  try {
    // When a new version takes over, reload once so you're on it straight away (not while you're typing a set).
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !(document.activeElement?.tagName === 'INPUT')) location.reload(); });
  } catch (e) {}
}
}
