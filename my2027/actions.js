'use strict';
/* ---------- helpers ---------- */
const goalOpts = (blank = true) => [...(blank ? [['', 'No goal'], ['{eveningGoal}', 'Automatic (lab or GATE)']] : []), ...get('goals').map((g) => [g.id, shortTitle(g.title)])];
const habitOpts = () => [['', 'No habit'], ...get('habits').map((h) => [h.id, h.name])];
const areaOpts = () => D.AREAS.map((a) => [a.id, a.name]);
const prioOpts = () => [['', 'Supporting goal'], ...get('prios').map((p, k) => [p.id, `Priority ${k + 1}: ${p.title}`])];
const isFuture = (ds) => ds > ymd(today());
function rer() { render(); }
function ensureWeek(wi) { const Wk = get('weeks'); Wk[wi] = Wk[wi] || {}; return Wk[wi]; }
function materialise(wi) { const w = ensureWeek(wi); if (!w.actions) w.actions = clone(genActions(wi)); return w; }
function linesOf(s) { return String(s || '').split('\n').map((l) => l.trim()).filter(Boolean); }
function goTo(tab) { if (location.hash.slice(1) === tab) { UI.tab = tab; render(); window.scrollTo({ top: 0 }); } else location.hash = tab; }

/* ---------- theme ---------- */
const viewerTheme = document.documentElement.getAttribute('data-theme');
let themePref = 'auto';
try { themePref = localStorage.getItem('plan27theme') || 'auto'; } catch (e) { /* ignore */ }
function applyTheme() {
  const r = document.documentElement;
  if (themePref === 'auto') { if (viewerTheme) r.setAttribute('data-theme', viewerTheme); else r.removeAttribute('data-theme'); }
  else r.setAttribute('data-theme', themePref);
  const b = $('#themeBtn');
  b.innerHTML = ICON[themePref === 'auto' ? 'auto' : themePref === 'light' ? 'sun' : 'moon'];
  b.setAttribute('aria-label', `Theme: ${themePref}. Switch theme`);
  b.title = `Theme: ${themePref}`;
}

/* ---------- dialogs with lists ---------- */
function openRoutine(kind = 'week') {
  const R = get('routine'), list = R[kind];
  const f = $('#dlgForm');
  f.innerHTML = `<h3>Daily routine</h3><div class="seg" role="group" aria-label="Which routine"><button type="button" data-a="rtKind" data-k="week" aria-pressed="${kind === 'week'}">Mon – Sat</button><button type="button" data-a="rtKind" data-k="sun" aria-pressed="${kind === 'sun'}">Sunday</button></div>
  <p class="note" style="margin:0">Use {wake} and {bed} for your sleep-shift times and +15 for minutes after waking. {embDay}, {gateDay}, {deepDay} and {evening} pull in today's topic from your plan; {emb}, {gate}, {deep} and {gym} pull in this week's.</p>
  ${list.map((t, i) => `<div class="wa"><b style="font:700 13px var(--ui);color:var(--terra);width:64px;flex:none">${esc(t.t)}</b><span>${esc(t.title)}${t.days && t.days.length ? ` <span class="chip">${t.days.map((d) => DOW[d]).join(', ')}</span>` : ''}</span>${i ? `<button type="button" class="x" data-a="rtUp" data-k="${kind}" data-i="${i}" aria-label="Move up"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg></button>` : ''}<button type="button" class="x" data-a="rtEdit" data-k="${kind}" data-i="${i}" aria-label="Edit">${ICON.edit}</button></div>`).join('')}
  <div class="dact"><button type="button" class="btn ghost" data-a="rtReset" data-k="${kind}">Reset to plan</button><button type="button" class="btn" data-a="rtAdd" data-k="${kind}">${ICON.plus} Add</button><button type="button" class="btn pri" data-dlg="cancel">Done</button></div>`;
  dlgSave = null; dlgDel = null;
  if (!$('#dlg').open) $('#dlg').showModal();
}
function routineForm(kind, i) {
  const R = get('routine'), t = i == null ? { t: '', title: '', low: '', goal: '', habit: '', days: [] } : R[kind][i];
  openForm({
    title: i == null ? 'Add routine item' : 'Edit routine item',
    fields: [{ k: 't', label: 'Time (e.g. 7:00, Office, {wake}, +15)', value: t.t }, { k: 'title', label: 'Task', value: t.title }, { k: 'low', label: 'Low-energy version', value: t.low }, { k: 'goal', label: 'Linked goal', type: 'select', options: goalOpts(), value: t.goal || '' }, { k: 'habit', label: 'Ticking it also ticks this habit', type: 'select', options: habitOpts(), value: t.habit || '' }, ...(kind === 'week' ? [{ k: 'days', label: 'Only on these days (leave empty for every day)', type: 'days', value: t.days || [] }] : [])],
    onSave: (v) => {
      if (!v.title) return 'Add a task name.';
      const item = { ...t, ...v, id: t.id || 'r' + uid() };
      if (!item.habit) delete item.habit; if (!item.days || !item.days.length) delete item.days;
      if (i == null) R[kind].push(item); else R[kind][i] = item;
      save('routine'); setTimeout(() => openRoutine(kind), 10);
    },
    onDelete: i == null ? null : () => { R[kind].splice(i, 1); save('routine'); setTimeout(() => openRoutine(kind), 10); },
  });
}
function openSettings() {
  const data = {}; for (const k in S) if (k !== '_t') data[k] = S[k];
  const f = $('#dlgForm');
  f.innerHTML = `<h3>Settings and data</h3>
  <label>Your name<input type="text" id="stName" value="${esc(get('profile').name)}"></label>
  <div class="prompt" style="background:var(--card2)"><b>Where your data lives</b><p class="note" style="margin:4px 0 0">${inArtifact() ? (DB ? 'Saved privately to your Claude account, so it follows you across devices. A copy also stays in this browser.' : 'Saved in this browser. When the page can reach your Claude account, it syncs there privately as well.') : (GS && GS.token ? 'Saved on this device and synced to a private Gist on your GitHub.' : 'Saved on this device only. Connect GitHub sync below to use it on your phone and laptop together.')}</p></div>
  ${inArtifact() ? '' : `<div class="prompt" style="background:var(--lilac2)"><b>Sync between your phone and laptop</b><p class="note" style="margin:4px 0 8px">Uses a private Gist on your own GitHub account. Paste a GitHub token that has Gist access on each device.</p>${GS && GS.token ? `<p class="note" style="margin:0 0 8px">Connected${GS.last ? ' · last sync ' + new Date(GS.last).toLocaleString() : ''}.</p><div class="row" style="flex-wrap:wrap"><button type="button" class="btn sm lime" data-a="syncNow">Sync now</button><button type="button" class="btn sm ghost" data-a="syncOff">Disconnect this device</button></div>` : `<div class="row" style="flex-wrap:wrap"><input type="password" id="stToken" placeholder="GitHub token (ghp_… or github_pat_…)" autocomplete="off" style="flex:1;min-width:200px"><button type="button" class="btn sm lime" data-a="syncOn">Connect</button></div>`}</div>
  <div class="row" style="flex-wrap:wrap"><button type="button" class="btn sm" data-a="dlBackup">Download back-up file</button><label class="btn sm" style="cursor:pointer">Restore from file<input type="file" id="stFile" accept=".json,application/json" style="display:none"></label></div>`}
  <label>Back-up (copy and keep somewhere safe)<textarea id="stExport" readonly rows="4">${esc(JSON.stringify({ v: 1, data }))}</textarea></label>
  <button type="button" class="btn sm" data-a="copyExport">Copy back-up</button>
  <label>Restore from a back-up<textarea id="stImport" rows="3" placeholder="Paste a back-up here"></textarea></label>
  <button type="button" class="btn sm" data-a="doImport">Restore</button>
  <label>Start over: type RESET to clear everything back to the original plan<input type="text" id="stReset" autocomplete="off"></label>
  <button type="button" class="btn sm" style="color:var(--terra)" data-a="doReset">Reset everything</button>
  <p class="note" id="stMsg" style="margin:0"></p>
  <div class="dact"><button type="button" class="btn ghost" data-dlg="cancel">Close</button><button type="button" class="btn pri" data-a="stSave">Save name</button></div>`;
  dlgSave = null; dlgDel = null;
  if (!$('#dlg').open) $('#dlg').showModal();
}
function goalForm(g) {
  const isNew = !g;
  const w = g ? g.w : null;
  const fields = [{ k: 'title', label: 'Goal', value: g ? g.title : '' }, { k: 'area', label: 'Life area', type: 'select', options: areaOpts(), value: g ? g.area : UI.gFilter in AREA ? UI.gFilter : 'body' }, { k: 'prio', label: 'Priority', type: 'select', options: prioOpts(), value: g ? g.prio : '' }, { k: 'note', label: 'Note', value: g ? g.note || '' : '' }];
  if (isNew) fields.push({ k: 'type', label: 'Tracker', type: 'select', options: [['checklist', 'Checklist of steps'], ['tally', 'Counter with a target'], ['badges', 'Skill badges'], ['habits', 'Habit consistency']], value: 'checklist' }, { k: 'items', label: 'Steps or badges, one per line (for counters: Name | target)', type: 'textarea', value: '' }, { k: 'habit', label: 'Habit to track (for habit consistency)', type: 'select', options: habitOpts(), value: '' });
  else if (['checklist', 'badges', 'path'].includes(w.type)) fields.push({ k: 'items', label: 'Items, one per line. Start a line with [x] to mark it done.', type: 'textarea', value: w.items.map((i) => (i.done ? '[x] ' : '') + i.t).join('\n') });
  else if (w.type === 'tally') fields.push({ k: 'items', label: 'Counters, one per line: Name | count | target', type: 'textarea', value: w.items.map((i) => `${i.t} | ${i.n} | ${i.target}`).join('\n') });
  else if (w.type === 'sleep') fields.push({ k: 'startBed', label: 'Starting bedtime', type: 'time', value: w.startBed }, { k: 'targetBed', label: 'Target bedtime', type: 'time', value: w.targetBed }, { k: 'shift', label: 'Minutes earlier each week', type: 'number', value: w.shift });
  else if (w.type === 'streak') fields.push({ k: 'perWeek', label: 'Sessions per week', type: 'number', value: w.perWeek }, { k: 'yearTarget', label: 'Sessions in 2027', type: 'number', value: w.yearTarget });
  else if (w.type === 'screen' || w.type === 'budget') fields.push({ k: 'cap', label: w.type === 'screen' ? 'Daily cap (minutes)' : 'Monthly cap (₹)', type: 'number', value: w.cap });
  else if (w.type === 'rate') fields.push({ k: 'target', label: 'Target % saved', type: 'number', value: w.target });
  else if (w.type === 'leaves') fields.push({ k: 'total', label: 'Total leaves this year', type: 'number', value: w.total });
  else if (w.type === 'habits') fields.push({ k: 'habits', label: 'Habits to track', type: 'select', options: get('habits').map((h) => [h.id, h.name]), value: w.habits[0] });
  openForm({
    title: isNew ? 'New goal' : 'Edit goal', fields,
    onSave: (v) => {
      if (!v.title) return 'Give the goal a name.';
      const G = get('goals');
      if (isNew) {
        const L = linesOf(v.items);
        let nw;
        if (v.type === 'tally') nw = { type: 'tally', items: (L.length ? L : ['Times done | 10']).map((l, i) => { const [t, tg] = l.split('|').map((z) => z.trim()); return { id: 'i' + i, t, n: 0, target: Number(tg) || 10 }; }) };
        else if (v.type === 'habits') nw = { type: 'habits', habits: v.habit ? [v.habit] : [get('habits')[0].id] };
        else nw = { type: v.type, items: (L.length ? L : ['First step']).map((t, i) => ({ id: 'm' + i, t, done: false })) };
        G.push({ id: 'g-' + uid(), area: v.area, prio: v.prio, title: v.title, note: v.note, w: nw });
      } else {
        Object.assign(g, { title: v.title, area: v.area, prio: v.prio, note: v.note });
        if (['checklist', 'badges', 'path'].includes(w.type) && 'items' in v) w.items = linesOf(v.items).map((l, i) => { const done = /^\[x\]\s*/i.test(l); return { id: (w.items[i] && w.items[i].id) || 'm' + uid(), t: l.replace(/^\[x\]\s*/i, ''), done }; });
        else if (w.type === 'tally') w.items = linesOf(v.items).map((l, i) => { const [t, n, tg] = l.split('|').map((z) => z.trim()); return { id: (w.items[i] && w.items[i].id) || 'i' + uid(), t, n: Number(n) || 0, target: Number(tg) || 1 }; });
        else if (w.type === 'sleep') Object.assign(w, { startBed: v.startBed || w.startBed, targetBed: v.targetBed || w.targetBed, shift: v.shift || 20 });
        else if (w.type === 'streak') Object.assign(w, { perWeek: v.perWeek || 5, yearTarget: v.yearTarget || 240 });
        else if ('cap' in v) w.cap = v.cap || w.cap;
        else if ('target' in v) w.target = v.target || w.target;
        else if ('total' in v) w.total = v.total || w.total;
        else if ('habits' in v && v.habits && !w.habits.includes(v.habits)) w.habits = [v.habits, ...w.habits.filter((h) => h !== v.habits)];
      }
      save('goals'); closeForm(); rer();
    },
    onDelete: isNew ? null : () => { const G = get('goals'); G.splice(G.indexOf(g), 1); save('goals'); closeForm(); rer(); },
  });
}

/* ---------- click actions ---------- */
const A = {
  jumpGoal(el, e) { e.preventDefault(); const id = el.dataset.g; UI.gFilter = 'all'; goTo('goals'); if (UI.tab !== 'goals') { UI.tab = 'goals'; render(); } setTimeout(() => { const c = document.getElementById('goal-' + id); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.animate([{ boxShadow: '0 0 0 4px var(--lime)' }, { boxShadow: '0 4px 0 var(--edge)' }], { duration: 1600 }); } }, 120); },
  gf(el) { UI.gFilter = el.dataset.k; rer(); },
  addGoal() { goalForm(null); },
  editGoal(el) { goalForm(goal(el.dataset.g)); },
  logSleep(el) { const g = goal(el.dataset.g), v = $('#sl-' + g.id).value; if (!v) return toast('Pick a time first'); const k = ymd(addD(today(), toMin(v) < 720 ? -1 : 0)); g.w.log[k] = v; save('goals'); toast('Bedtime logged'); rer(); },
  editWeight(el) { const g = goal(el.dataset.g); openForm({ title: 'Weight tracker', note: 'Agree the target with your doctor.', fields: [{ k: 'start', label: 'Starting weight (kg)', type: 'number', step: '0.1', value: g.w.start }, { k: 'target', label: 'Target weight (kg)', type: 'number', step: '0.1', value: g.w.target }], onSave: (v) => { if (v.start == null || v.target == null) return 'Fill in both numbers.'; g.w.start = v.start; g.w.target = v.target; save('goals'); closeForm(); rer(); } }); },
  logWeight(el) { const g = goal(el.dataset.g), v = parseFloat($('#wt-' + g.id).value); if (!(v > 0)) return toast('Enter your weight'); const d = ymd(today()); g.w.logs = g.w.logs.filter((l) => l.d !== d); g.w.logs.push({ d, v }); g.w.logs.sort((a, b) => (a.d < b.d ? -1 : 1)); save('goals'); toast('Weight logged'); rer(); },
  item(el) { const g = goal(el.dataset.g), it = g.w.items[+el.dataset.i]; it.done = !it.done; save('goals'); if (it.done && g.w.type === 'badges') petals(24); rer(); },
  delItem(el) { const g = goal(el.dataset.g); g.w.items.splice(+el.dataset.i, 1); save('goals'); rer(); },
  addItem(el) { const g = goal(el.dataset.g), inp = $('#add-' + g.id); if (!inp.value.trim()) return inp.focus(); g.w.items.push({ id: 'm' + uid(), t: inp.value.trim(), done: false }); save('goals'); rer(); },
  node(el) { const g = goal(el.dataset.g), i = +el.dataset.i, it = g.w.items[i]; openForm({ title: `Cycle ${Math.floor(i / 12) + 1} · week ${i % 12 + 1}`, fields: [{ k: 't', label: 'Topic', type: 'textarea', value: it.t }, { k: 'done', label: 'Status', type: 'select', options: [['0', 'Still learning'], ['1', 'Understood: I can explain it simply']], value: it.done ? '1' : '0' }], onSave: (v) => { if (!v.t) return 'Topic cannot be empty.'; it.t = v.t; const was = it.done; it.done = v.done === '1'; save('goals'); closeForm(); if (!was && it.done) petals(18); rer(); } }); },
  nodeDone(el) { const g = goal(el.dataset.g); g.w.items[+el.dataset.i].done = true; save('goals'); petals(18); rer(); },
  topic(el) { const g = goal(el.dataset.g), s = g.w.subjects[+el.dataset.i], j = +el.dataset.j; s.done[j] = !s.done[j]; save('goals'); rer(); },
  logScreen(el) { const g = goal(el.dataset.g), v = $('#sc-' + g.id).value; if (v === '') return toast('Enter minutes'); g.w.log[ymd(today())] = Math.max(0, Number(v)); save('goals'); toast(Number(v) <= g.w.cap ? 'Under the cap. Nice.' : 'Logged. Tomorrow is a new day.'); rer(); },
  leave(el) { const g = goal(el.dataset.g), k = el.dataset.k; g.w[k] = Math.max(0, (g.w[k] || 0) + Number(el.dataset.d)); save('goals'); rer(); },
  tally(el) { const g = goal(el.dataset.g), it = g.w.items[+el.dataset.i]; it.n = Math.max(0, it.n + Number(el.dataset.d)); save('goals'); if (it.n === it.target && Number(el.dataset.d) > 0) petals(24); rer(); },
  rateMonth(el) { const g = goal(el.dataset.g), k = el.dataset.k; openForm({ title: `Saved in ${MONL[Number(k.slice(5)) - 1]}`, fields: [{ k: 'v', label: '% of income saved', type: 'number', value: g.w.months[k] }], onSave: (v) => { if (v.v == null) delete g.w.months[k]; else g.w.months[k] = Math.max(0, Math.min(100, v.v)); save('goals'); closeForm(); rer(); } }); },
  addFund(el) { const g = goal(el.dataset.g), v = Number($('#tf-' + g.id).value); if (!v) return toast('Enter an amount'); g.w.fund = Math.max(0, (g.w.fund || 0) + v); save('goals'); rer(); },
  tripGoal(el) { const g = goal(el.dataset.g); openForm({ title: 'Trip fund goal', fields: [{ k: 'goal', label: 'Goal for 2027 (₹)', type: 'number', value: g.w.goal }, { k: 'fund', label: 'Saved so far (₹)', type: 'number', value: g.w.fund }], onSave: (v) => { g.w.goal = v.goal; g.w.fund = v.fund || 0; save('goals'); closeForm(); rer(); } }); },
  tripDone(el) { const g = goal(el.dataset.g), t = g.w.trips[+el.dataset.i]; t.done = !t.done; save('goals'); if (t.done) petals(30); rer(); },
  tripEdit(el) { const g = goal(el.dataset.g), t = g.w.trips[+el.dataset.i]; openForm({ title: t.t, fields: [{ k: 'where', label: 'Where to?', value: t.where, ph: 'e.g. Rishikesh' }, { k: 'when', label: 'When', value: t.when }], onSave: (v) => { t.where = v.where; t.when = v.when; save('goals'); closeForm(); rer(); } }); },
  dayTrip(el) { const g = goal(el.dataset.g); g.w.day = Math.max(0, (g.w.day || 0) + Number(el.dataset.d)); save('goals'); rer(); },
  spend(el) { const g = goal(el.dataset.g), v = Number($('#bd-' + g.id).value); if (!v) return toast('Enter an amount'); const k = curMonth(); g.w.spent[k] = Math.max(0, (g.w.spent[k] || 0) + v); save('goals'); rer(); },
  spendReset(el) { const g = goal(el.dataset.g); delete g.w.spent[curMonth()]; save('goals'); rer(); },
  editName() { openForm({ title: 'Your name', fields: [{ k: 'name', label: 'What should the app call you?', value: get('profile').name }], onSave: (v) => { get('profile').name = v.name; save('profile'); closeForm(); rer(); } }); },
  area(el) { UI.area = el.dataset.k; renderOverview(); },
  editPrio(el) { const p = get('prios')[+el.dataset.i]; openForm({ title: `Priority ${+el.dataset.i + 1}`, note: 'Link goals to this priority from each goal\'s edit button.', fields: [{ k: 'title', label: 'Name', value: p.title }, { k: 'sub', label: 'Short line', value: p.sub }, { k: 'why', label: 'Why it matters', type: 'textarea', value: p.why }], onSave: (v) => { if (!v.title) return 'Give it a name.'; Object.assign(p, v); save('prios'); closeForm(); rer(); } }); },
  w0(el) { const it = get('profile').week0[+el.dataset.i]; it.done = !it.done; save('profile'); rer(); },
  wact(el) { const wi = +el.dataset.w, w = ensureWeek(wi); w.done = w.done || {}; w.done[el.dataset.k] = !w.done[el.dataset.k]; if (!w.done[el.dataset.k]) delete w.done[el.dataset.k]; save('weeks'); rer(); },
  toWeek(el, e) { e.preventDefault(); UI.pview = 'week'; UI.pWeek = +el.dataset.w; goTo('planner'); },
  dayNav(el) { const d = Number(el.dataset.d); UI.date = d === 0 ? ymd(today()) : ymd(addD(pd(UI.date), d)); renderToday(); },
  lowMode() { const x = day(UI.date); x.low = !x.low; save(mkey(UI.date)); renderToday(); },
  task(el) {
    const ds = UI.date; if (isFuture(ds)) { toast('That day hasn\'t happened yet'); return renderToday(); }
    const x = day(ds), id = el.dataset.k, before = dayPct(ds), t = tasksFor(ds).find((z) => z.id === id);
    if (x.done[id]) delete x.done[id]; else x.done[id] = 1;
    if (t && t.habit) setHabit(ds, t.habit, x.done[id] ? (x.low ? 0.5 : 1) : 0, true); else save(mkey(ds));
    if (before < 1 && dayPct(ds) >= 1) { petals(46); setTimeout(() => toast('Day complete!'), 900); }
    renderToday();
  },
  ctask(el) { const ds = UI.date; if (isFuture(ds)) { toast('That day hasn\'t happened yet'); return renderToday(); } const x = day(ds), c = x.custom[+el.dataset.i], before = dayPct(ds); c.done = !c.done; save(mkey(ds)); if (before < 1 && dayPct(ds) >= 1) petals(46); renderToday(); },
  delCtask(el) { const x = day(UI.date); x.custom.splice(+el.dataset.i, 1); save(mkey(UI.date)); renderToday(); },
  addCtask() { const inp = $('#newTask'); if (!inp.value.trim()) { inp.focus(); return toast('Type a task first'); } day(UI.date).custom.push({ id: uid(), t: inp.value.trim(), goal: $('#newTaskGoal').value, done: false }); save(mkey(UI.date)); renderToday(); },
  copyPrompt(el) {
    const txt = studyPrompt(UI.date, el.dataset.k);
    const show = () => { const f = $('#dlgForm'); f.innerHTML = `<h3>Your Claude prompt</h3><p class="note" style="margin:0">Copy this and paste it into a new Claude chat.</p><textarea id="promptTxt" rows="12" readonly>${esc(txt)}</textarea><div class="dact"><button type="button" class="btn ghost" data-dlg="cancel">Close</button><button type="button" class="btn pri" data-a="copyPromptBox">Copy</button></div>`; dlgSave = null; dlgDel = null; if (!$('#dlg').open) $('#dlg').showModal(); setTimeout(() => $('#promptTxt').select(), 30); };
    try { navigator.clipboard.writeText(txt).then(() => toast('Prompt copied. Paste it into Claude.'), show); } catch (e) { show(); }
  },
  copyPromptBox() { const t = $('#promptTxt'); t.select(); try { navigator.clipboard.writeText(t.value).then(() => toast('Copied'), () => document.execCommand('copy')); } catch (e) { document.execCommand('copy'); } },
  editRoutine() { openRoutine('week'); },
  rtKind(el) { openRoutine(el.dataset.k); },
  rtEdit(el) { routineForm(el.dataset.k, +el.dataset.i); },
  rtUp(el) { const L = get('routine')[el.dataset.k], i = +el.dataset.i; [L[i - 1], L[i]] = [L[i], L[i - 1]]; save('routine'); openRoutine(el.dataset.k); },
  rtAdd(el) { routineForm(el.dataset.k, null); },
  rtReset(el) { get('routine')[el.dataset.k] = clone(D.routine[el.dataset.k]); save('routine'); openRoutine(el.dataset.k); },
  t3(el) { if (isFuture(UI.date)) { toast('That day hasn\'t happened yet'); return renderToday(); } const x = day(UI.date); x.t3d = x.t3d || [false, false, false]; x.t3d[+el.dataset.i] = !x.t3d[+el.dataset.i]; save(mkey(UI.date)); },
  mood(el) { const x = day(UI.date), v = +el.dataset.i; x.mood = x.mood === v ? 0 : v; save(mkey(UI.date)); renderToday(); },
  prep(el) { const x = day(UI.date), k = el.dataset.i; x.prep[k] = !x.prep[k]; save(mkey(UI.date)); el.closest('.ms').classList.toggle('done', !!x.prep[k]); },
  editPrep() { openForm({ title: 'Night-before prep list', fields: [{ k: 'l', label: 'One item per line', type: 'textarea', value: get('profile').prepList.join('\n') }], onSave: (v) => { const L = linesOf(v.l); if (!L.length) return 'Add at least one item.'; get('profile').prepList = L; save('profile'); closeForm(); renderToday(); } }); },
  hWeek(el) { UI.hWeek += Number(el.dataset.d); renderHabits(); },
  hab(el) { const ds = el.dataset.ds; if (isFuture(ds)) return toast('That day hasn\'t happened yet'); const v = habitVal(ds, el.dataset.k), nv = v === 0 ? 1 : v === 1 ? 0.5 : 0; setHabit(ds, el.dataset.k, nv); renderHabits(); },
  addHabit() { habitForm(null); },
  editHabit(el) { habitForm(get('habits').find((h) => h.id === el.dataset.k)); },
  pview(el) { UI.pview = el.dataset.k; renderPlanner(); },
  pCycle(el) { UI.pCycle = +el.dataset.k; renderPlanner(); },
  pMonth(el) { UI.pMonth = Math.max(0, Math.min(11, UI.pMonth + Number(el.dataset.d))); renderPlanner(); },
  pWeek(el) { UI.pWeek += Number(el.dataset.d); renderPlanner(); },
  toMonth(el) { UI.pview = 'month'; UI.pMonth = +el.dataset.m; renderPlanner(); window.scrollTo({ top: 0 }); },
  toDay(el) { UI.date = el.dataset.ds; goTo('today'); },
  mile(el) { const it = get('miles')[el.dataset.m][+el.dataset.i]; it.done = !it.done; save('miles'); if (it.done) petals(20); renderPlanner(); },
  editMile(el) { mileForm(el.dataset.m, +el.dataset.i); },
  addMile(el) { mileForm(el.dataset.m, null); },
  editWact(el) { const wi = +el.dataset.w, w = materialise(wi), a = w.actions.find((z) => z.id === el.dataset.k); openForm({ title: 'Weekly action', fields: [{ k: 't', label: 'Action', type: 'textarea', value: a.t }, { k: 'goal', label: 'Linked goal', type: 'select', options: goalOpts(), value: a.goal || '' }], onSave: (v) => { if (!v.t) return 'Write the action.'; a.t = v.t; a.goal = v.goal; save('weeks'); closeForm(); renderPlanner(); }, onDelete: () => { w.actions = w.actions.filter((z) => z !== a); save('weeks'); closeForm(); renderPlanner(); } }); },
  delWact(el) { const w = materialise(+el.dataset.w); w.actions = w.actions.filter((z) => z.id !== el.dataset.k); if (w.done) delete w.done[el.dataset.k]; save('weeks'); renderPlanner(); },
  addWact(el) { const inp = $('#newWact'); if (!inp.value.trim()) { inp.focus(); return toast('Type an action first'); } const w = materialise(+el.dataset.w); w.actions.push({ id: 'a' + uid(), t: inp.value.trim(), goal: '' }); save('weeks'); renderPlanner(); },
  resetWeek(el) { const w = ensureWeek(+el.dataset.w); delete w.actions; save('weeks'); renderPlanner(); },
  prCycle(el) { UI.prCycle = +el.dataset.k; renderProgress(); },
  rWeek(el) { UI.rWeek += Number(el.dataset.d); renderReflect(); },
  rvEnergy(el) { const R = get('reviews'), r = R.w[UI.rWeek] = R.w[UI.rWeek] || {}; r.energy = +el.dataset.i; save('reviews'); renderReflect(); },
  saveRv() { const R = get('reviews'), r = R.w[UI.rWeek] = R.w[UI.rWeek] || {}; const first = !r.saved; r.saved = true; r.score = pct(weekScore(UI.rWeek).score); save('reviews'); if (first) petals(30); renderReflect(); },
  rCycle(el) { UI.rCycle = +el.dataset.k; renderReflect(); },
  saveCv() { const R = get('reviews'), c = R.c[UI.rCycle] = R.c[UI.rCycle] || {}; const first = !c.saved; c.saved = true; save('reviews'); if (first) petals(60); renderReflect(); },
  toWheel(el, e) { e.preventDefault(); goTo('overview'); setTimeout(() => $('#wheel')?.scrollIntoView({ behavior: 'smooth' }), 150); },
  copyExport() { const t = $('#stExport'); navigator.clipboard.writeText(t.value).then(() => { $('#stMsg').textContent = 'Back-up copied.'; }, () => { t.select(); $('#stMsg').textContent = 'Select all and copy it manually.'; }); },
  doImport() { try { const o = JSON.parse($('#stImport').value); if (!o || !o.data) throw new Error(); for (const k in o.data) { S[k] = o.data[k]; save(k); } closeForm(); toast('Back-up restored'); rer(); } catch (e) { $('#stMsg').textContent = 'That doesn\'t look like a back-up from this app.'; } },
  doReset() { if ($('#stReset').value.trim() !== 'RESET') { $('#stMsg').textContent = 'Type RESET in capitals to confirm.'; return; } const keys = Object.keys(S).filter((k) => k !== '_t'); keys.forEach((k) => { delete S[k]; }); keys.forEach((k) => { get(k); save(k); }); lastXP = null; updateXP(); closeForm(); toast('Fresh start'); rer(); },
  async syncOn() { const t = $('#stToken').value.trim(); if (!t) return ($('#stMsg').textContent = 'Paste your token first.'); GS = { token: t }; saveGS(); $('#stMsg').textContent = 'Connecting…'; await gistSync(); if (GS && GS.gist) { toast('Sync connected'); openSettings(); } else { $('#stMsg').textContent = 'Could not connect. Check the token has Gist read and write access.'; GS = null; saveGS(); } },
  async syncNow() { await gistSync(); openSettings(); },
  syncOff() { GS = null; saveGS(); setSync(false, 'Saved on this device'); openSettings(); },
  dlBackup() { const data = {}; for (const k in S) if (k !== '_t') data[k] = S[k]; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ v: 1, data })], { type: 'application/json' })); a.download = `my2027-backup-${ymd(today())}.json`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); },
  stSave() { get('profile').name = $('#stName').value.trim(); save('profile'); closeForm(); rer(); },
};
function habitForm(h) {
  openForm({
    title: h ? 'Edit habit' : 'New habit',
    fields: [{ k: 'name', label: 'Habit', value: h ? h.name : '' }, { k: 'low', label: 'Low-energy version', value: h ? h.low : '' }, { k: 'goal', label: 'Linked goal', type: 'select', options: goalOpts(), value: h ? h.goal || '' : '' }],
    onSave: (v) => { if (!v.name) return 'Name the habit.'; const H = get('habits'); if (h) Object.assign(h, v); else H.push({ id: 'h-' + uid(), ...v, low: v.low || 'A tiny version' }); save('habits'); closeForm(); rer(); },
    onDelete: h ? () => { const H = get('habits'); H.splice(H.indexOf(h), 1); save('habits'); closeForm(); rer(); } : null,
  });
}
function mileForm(m, i) {
  const M = get('miles'); M[m] = M[m] || [];
  const it = i == null ? { t: '', goal: '' } : M[m][i];
  openForm({
    title: `${MONL[m - 1]} milestone`,
    fields: [{ k: 't', label: 'Milestone', value: it.t }, { k: 'goal', label: 'Linked goal', type: 'select', options: goalOpts(), value: it.goal || '' }],
    onSave: (v) => { if (!v.t) return 'Write the milestone.'; if (i == null) M[m].push({ id: 'ms' + uid(), t: v.t, goal: v.goal, done: false }); else Object.assign(it, v); save('miles'); closeForm(); rer(); },
    onDelete: i == null ? null : () => { M[m].splice(i, 1); save('miles'); closeForm(); rer(); },
  });
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const dl = e.target.closest('[data-dlg]');
  if (dl) { e.preventDefault(); if (dl.dataset.dlg === 'del' && dlgDel) dlgDel(); closeForm(); return; }
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const fn = A[el.dataset.a];
  if (!fn) return;
  if (el.tagName === 'BUTTON' && el.closest('form')) e.preventDefault();
  fn(el, e);
});
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-a]')) { e.preventDefault(); e.target.click(); }
  if (e.key === 'Enter' && e.target.id === 'newTask') { e.preventDefault(); A.addCtask(); }
  if (e.key === 'Enter' && e.target.id === 'newWact') { e.preventDefault(); $('[data-a=addWact]').click(); }
  if (e.key === 'Enter' && e.target.matches('[id^=add-g]')) { e.preventDefault(); e.target.nextElementSibling.click(); }
});
$('#dlgForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!dlgSave || !dlgSave.cb) return closeForm();
  const err = dlgSave.cb(dlgSave());
  if (typeof err === 'string') $('#dlgErr').textContent = err;
});
$('#dlgForm').addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) { e.preventDefault(); b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); } });
let typeT;
document.addEventListener('input', (e) => {
  const el = e.target, c = el.dataset.c;
  if (!c) return;
  if (c === 'wheelNow' || c === 'wheelTg') { $(c === 'wheelNow' ? '#wNowV' : '#wTgV').textContent = el.value; return; }
  if (c === 'cvRate') { $('#prv' + el.dataset.i).textContent = el.value; return; }
  clearTimeout(typeT);
  typeT = setTimeout(() => {
    if (c === 'top3') { const x = day(UI.date); x.top3[+el.dataset.i] = el.value; save(mkey(UI.date)); }
    if (c === 'rv') { const R = get('reviews'), r = R.w[UI.rWeek] = R.w[UI.rWeek] || {}; r[el.dataset.k] = el.value; save('reviews'); }
    if (c === 'cv') { const R = get('reviews'), r = R.c[UI.rCycle] = R.c[UI.rCycle] || {}; r[el.dataset.k] = el.value; save('reviews'); }
  }, 400);
});
document.addEventListener('change', (e) => {
  const el = e.target, c = el.dataset.c;
  if (!c) return;
  if (c === 'wheelNow' || c === 'wheelTg') { const w = get('wheel'); w[UI.area] = w[UI.area] || [5, 8]; w[UI.area][c === 'wheelNow' ? 0 : 1] = Number(el.value); save('wheel'); renderOverview(); }
  if (c === 'hSel') { UI.hSel = el.value; renderHabits(); }
  if (c === 'cvRate') { const R = get('reviews'), r = R.c[UI.rCycle] = R.c[UI.rCycle] || {}; r.rate = r.rate || [5, 5, 5]; r.rate[+el.dataset.i] = Number(el.value); save('reviews'); }
});
$('#themeBtn').addEventListener('click', () => { themePref = themePref === 'auto' ? 'light' : themePref === 'light' ? 'dark' : 'auto'; try { localStorage.setItem('plan27theme', themePref); } catch (e) { /* ignore */ } applyTheme(); toast(`Theme: ${themePref}`); });
$('#setBtn').addEventListener('click', openSettings);
$('#xpPill').addEventListener('click', () => goTo('progress'));
window.addEventListener('hashchange', route);
document.addEventListener('change', (e) => {
  if (e.target.id !== 'stFile' || !e.target.files[0]) return;
  e.target.files[0].text().then((txt) => { $('#stImport').value = txt; A.doImport(); });
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') gistSync(); });
setInterval(() => { if (UI.tab === 'today' && !document.activeElement.matches('input,textarea,select') && !$('#dlg').open) renderToday(); }, 60000);

/* ---------- start ---------- */
loadLocal();
migrate();
applyTheme();
updateXP();
route();
connectDB();
gistSync();
