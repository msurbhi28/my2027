'use strict';
/* ---------- utilities ---------- */
const D = window.SEED;
const K = 'plan27:';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = (o) => JSON.parse(JSON.stringify(o));
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const pct = (x) => Math.round(clamp(x) * 100);
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const dayDiff = (a, b) => Math.round((b - a) / 864e5);
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const fmtD = (d) => `${DOW[d.getDay()]}, ${d.getDate()} ${MON[d.getMonth()]}`;
const fmtS = (d) => `${d.getDate()} ${MON[d.getMonth()]}`;
const START = pd('2027-01-04');
const wkIndex = (d) => Math.floor(dayDiff(START, d) / 7);
const weekStart = (wi) => addD(START, wi * 7);
function info(d) {
  const wi = wkIndex(d);
  if (wi < 0) return { wi, phase: 'w0', cyc: -1, wk: -1 };
  if (wi >= 52) return { wi, phase: 'after', cyc: 3, wk: 12 };
  return { wi, phase: 'cyc', cyc: Math.floor(wi / 13), wk: wi % 13 };
}
const toMin = (s) => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const norm = (m) => (m < 720 ? m + 1440 : m);
const fromMin = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; const h = Math.floor(m / 60); return `${h % 12 || 12}:${pad(m % 60)}${h < 12 ? 'am' : 'pm'}`; };
const AREA = Object.fromEntries(D.AREAS.map((a) => [a.id, a]));

/* ---------- state + persistence ---------- */
const S = { _t: {} };
const SEEDS = {
  profile: () => ({ name: '', week0: clone(D.week0), prepList: clone(D.prep) }),
  wheel: () => clone(D.wheel),
  prios: () => clone(D.prios),
  goals: () => clone(D.goals),
  routine: () => clone(D.routine),
  habits: () => clone(D.habits),
  weeks: () => ({}),
  reviews: () => ({ w: {}, c: {} }),
  miles: () => { const o = {}; for (const m in D.MILESTONES) o[m] = D.MILESTONES[m].map(([t, g], i) => ({ id: `ms${m}-${i}`, t, goal: g, done: false })); return o; },
};
function get(c) {
  if (!(c in S)) S[c] = c.startsWith('m-') ? { days: {}, hab: {} } : SEEDS[c]();
  return S[c];
}
const mkey = (ds) => 'm-' + ds.slice(0, 7);
const peekDay = (ds) => (S[mkey(ds)] || { days: {} }).days[ds];
const peekHab = (ds) => (S[mkey(ds)] || { hab: {} }).hab[ds] || {};
function day(ds) {
  const m = get(mkey(ds));
  return m.days[ds] || (m.days[ds] = { done: {}, low: false, top3: ['', '', ''], t3d: [false, false, false], custom: [], prep: {}, mood: 0 });
}
function hab(ds) { const m = get(mkey(ds)); return m.hab[ds] || (m.hab[ds] = {}); }
const goal = (id) => get('goals').find((g) => g.id === id);

function loadLocal() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !k.startsWith(K)) continue;
      const o = JSON.parse(localStorage.getItem(k));
      if (o && o.v !== undefined) { const c = k.slice(K.length); S[c] = o.v; S._t[c] = o.t || 0; }
    }
  } catch (e) { /* storage unavailable */ }
}
function migrate() {
  migrateGoals();
  const R = S.routine;
  if (R && R.v !== 2) {
    const seed = clone(D.routine), ids = new Set([...seed.week, ...seed.sun].map((t) => t.id));
    ['week', 'sun'].forEach((k) => (R[k] || []).forEach((t) => { if (!ids.has(t.id)) seed[k].push(t); }));
    S.routine = seed; S._t.routine = Date.now(); writeLocal('routine');
  }
}
function migrateGoals() {
  const G = S.goals;
  if (G && !G.some((g) => g.id === 'g-analog')) { const seed = D.goals.find((g) => g.id === 'g-analog'); if (seed) { G.splice(6, 0, clone(seed)); S._t.goals = Date.now(); writeLocal('goals'); } }
}
function writeLocal(c) { try { localStorage.setItem(K + c, JSON.stringify({ t: S._t[c], v: S[c] })); } catch (e) { /* ignore */ } }

let DB = null, BASE = '';
const pending = new Set();
let flushTimer = null, writing = false;
function save(c) {
  S._t[c] = Date.now();
  writeLocal(c);
  pending.add(c);
  clearTimeout(flushTimer);
  flushTimer = setTimeout(flush, 700);
  queueGist();
  updateXP();
}
async function flush() {
  if (!DB || writing) return;
  writing = true;
  try {
    while (pending.size) {
      const c = pending.values().next().value;
      pending.delete(c);
      await DB.doc(BASE + '/' + c).set({ k: c, t: S._t[c], json: JSON.stringify(S[c]) });
    }
    setSync(true);
  } catch (e) { setSync(false, 'Saved on this device'); }
  writing = false;
}
function setSync(on, txt) {
  const el = $('#sync');
  el.classList.toggle('on', !!on);
  el.querySelector('span').textContent = txt || (on ? 'Synced to your account' : 'Saving on this device');
}
async function connectDB() {
  if (typeof window.claude === 'undefined' || !window.claude.use) return;
  const timer = setTimeout(() => setSync(false, 'Saved on this device'), 10000);
  try {
    const db = await window.claude.use('db');
    const user = await window.claude.use('user');
    if (!db || !user) { clearTimeout(timer); return; }
    const id = await user.id();
    BASE = 'data/users/' + id;
    const snap = await db.collection(BASE).get();
    clearTimeout(timer);
    const fresh = !(snap.metadata && snap.metadata.fromCache);
    const remoteT = {};
    let changed = false;
    for (const d of snap.docs || []) {
      const v = d.data();
      if (!v || !v.k) continue;
      remoteT[v.k] = v.t || 0;
      if ((v.t || 0) > (S._t[v.k] || 0)) {
        try { S[v.k] = JSON.parse(v.json); S._t[v.k] = v.t; writeLocal(v.k); changed = true; } catch (e) { /* bad doc */ }
      }
    }
    DB = db;
    if (fresh) for (const c in S._t) if (S._t[c] > (remoteT[c] || 0)) pending.add(c);
    setSync(true);
    flush();
    if (changed) { migrate(); updateXP(); render(); }
  } catch (e) { clearTimeout(timer); setSync(false, 'Saved on this device'); }
}

/* ---------- personal cloud sync (installed app only): a private GitHub Gist ---------- */
const inArtifact = () => typeof window.claude !== 'undefined';
const SYNC_KEY = 'plan27sync', GIST_DESC = 'My 2027 planner data (private)', GIST_FILE = 'my2027.json';
let GS = null;
try { GS = JSON.parse(localStorage.getItem(SYNC_KEY) || 'null'); } catch (e) { GS = null; }
const saveGS = () => { try { if (GS) localStorage.setItem(SYNC_KEY, JSON.stringify(GS)); else localStorage.removeItem(SYNC_KEY); } catch (e) { /* ignore */ } };
async function gh(path, opts = {}) {
  const r = await fetch('https://api.github.com' + path, { ...opts, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + GS.token, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) } });
  if (!r.ok) throw new Error('GitHub ' + r.status);
  return r.json();
}
function payload() { const chunks = {}; for (const c in S) if (c !== '_t') chunks[c] = { t: S._t[c] || 0, v: S[c] }; return JSON.stringify({ app: 'my2027', v: 1, chunks }); }
function mergeIn(obj) {
  let changed = false;
  for (const c in (obj && obj.chunks) || {}) { const r = obj.chunks[c]; if ((r.t || 0) > (S._t[c] || 0)) { S[c] = r.v; S._t[c] = r.t; writeLocal(c); changed = true; } }
  return changed;
}
let gsBusy = false, gsAgain = false, gsTimer = null;
async function gistSync() {
  if (!GS || !GS.token || inArtifact()) return;
  if (gsBusy) { gsAgain = true; return; }
  gsBusy = true; setSync(false, 'Syncing…');
  try {
    if (!GS.gist) {
      const list = await gh('/gists?per_page=100');
      const found = list.find((g) => g.description === GIST_DESC && g.files && g.files[GIST_FILE]);
      if (found) GS.gist = found.id;
      else { const g = await gh('/gists', { method: 'POST', body: JSON.stringify({ description: GIST_DESC, public: false, files: { [GIST_FILE]: { content: payload() } } }) }); GS.gist = g.id; }
      saveGS();
    }
    const g = await gh('/gists/' + GS.gist), f = g.files[GIST_FILE];
    let remote = {};
    if (f) { let txt = f.content; if (f.truncated) txt = await (await fetch(f.raw_url)).text(); try { remote = JSON.parse(txt || '{}'); } catch (e) { remote = {}; } }
    const changed = mergeIn(remote);
    const rc = remote.chunks || {};
    if (Object.keys(S._t).some((c) => (S._t[c] || 0) > ((rc[c] && rc[c].t) || 0))) await gh('/gists/' + GS.gist, { method: 'PATCH', body: JSON.stringify({ files: { [GIST_FILE]: { content: payload() } } }) });
    GS.last = Date.now(); saveGS();
    setSync(true, 'Synced to your GitHub');
    if (changed) { migrate(); updateXP(); if (!document.activeElement.matches('input,textarea,select') && !$('#dlg').open) render(); }
  } catch (e) { setSync(false, /401|403/.test(e.message) ? 'Sync stopped: check your token' : 'Offline · saved on this device'); }
  gsBusy = false;
  if (gsAgain) { gsAgain = false; setTimeout(gistSync, 400); }
}
function queueGist() { if (!GS || inArtifact()) return; clearTimeout(gsTimer); gsTimer = setTimeout(gistSync, 2500); }

/* ---------- plan logic ---------- */
function embItem(i) { const it = goal('g-embedded')?.w.items[i]; return it ? it.t : 'Free practice'; }
function deepItem(i) { const it = goal('g-deep')?.w.items[i]; return it ? it.t : 'Your pick'; }
function weekContent(wi) {
  const T = window.TOPICS;
  if (wi < 0) { const w0 = T.W0[String(Math.max(-3, wi))] || T.W0['-1']; return { emb: 'December: analog hardware components course', gate: 'Starts in January', deep: { '-3': 'How a computer stores a number in binary', '-2': 'How a TV remote talks to the TV (infrared)' }[String(Math.max(-3, wi))] || 'How a phone charger turns mains AC into 5 V', hrs: 3, w0: true, embSubs: w0.emb, gateSubs: w0.gate, embRes: "Your board's user manual and reference manual", gateRes: 'GATE EC syllabus · previous-year papers' }; }
  if (wi >= 52) return { emb: 'Keep building', gate: 'GATE mocks + revision', deep: 'Your pick', hrs: 14 };
  const c = Math.floor(wi / 13), w = wi % 13;
  if (w === 12) return { emb: 'Review week: consolidate notes', gate: "Revise this cycle's subjects", deep: 'Rest your brain', hrs: 2, review: true, c, w, embSubs: ["Re-read this cycle's embedded notes", 'Redo the hardest lab from memory', 'Update your GitHub READMEs', 'List what you still find confusing', 'Free play on the Nucleo: build something fun'], gateSubs: ["Revise this cycle's GATE subjects", 'Previous-year questions: mixed set', 'Fix your formula sheets', 'Rest'], embRes: 'Your own notes', gateRes: 'Your formula sheets' };
  const i = c * 12 + w;
  return { emb: embItem(i), gate: D.GATEW[c][w], deep: deepItem(i), hrs: D.GATEHRS[c], c, w, idx: i, embSubs: T.EMB[i], gateSubs: T.G[i], embRes: T.embRes(c, w), gateRes: T.gateRes(c, w) };
}
function sleepPlan(d) {
  const g = goal('g-sleep').w;
  const wks = Math.max(0, Math.floor(dayDiff(pd(g.from), d) / 7));
  const s = norm(toMin(g.startBed)), t = norm(toMin(g.targetBed));
  const bed = Math.max(t, s - wks * (Number(g.shift) || 20));
  const wk = Math.min(bed + 450, 1440 + 495);
  return { bed: fromMin(bed), wake: fromMin(wk), bedMin: bed, wakeMin: wk, start: s, target: t, morning: wk <= 1440 + 420 };
}
function dayPlan(ds) {
  const d = pd(ds), dow = d.getDay(), i = dow - 1, wc = weekContent(wkIndex(d)), sp = sleepPlan(d), E = wc.embSubs, G = wc.gateSubs;
  const lab = E[4];
  const embDay = dow === 0 ? 'Rest day' : i < 4 ? E[i] : i === 4 ? `Reference manual: read the section behind this week's topic (${wc.emb})` : `Teach it back: explain "${wc.emb}" in your own words, then let Claude quiz you`;
  let gateDay;
  if (sp.morning) gateDay = i < 4 ? G[i] : i === 4 ? `Previous-year questions on ${wc.gate}` : `Revise and make a one-page formula sheet: ${wc.gate}`;
  else gateDay = i === 1 ? `${G[0]} + ${G[1]}` : i === 3 ? `${G[2]} + ${G[3]}` : i === 5 ? `Previous-year questions + formula sheet: ${wc.gate}` : '';
  const deepDay = window.TOPICS.ANGLES[Math.max(0, i)] || window.TOPICS.ANGLES[0];
  let evening, eveningLow, eveningGoal, eveningStudy;
  if ([0, 2, 4].includes(i)) { evening = `Nucleo lab (${['start', 'continue', 'finish + push to GitHub'][i / 2]}): ${lab}`; eveningLow = "20 min: re-run yesterday's code and read the next step"; eveningGoal = 'g-embedded'; eveningStudy = 'lab'; }
  else { evening = sp.morning ? `GATE practice (1 hr): 10 questions on ${gateDay}` : `GATE (1 hr): learn ${gateDay}, then 5 problems`; eveningLow = `15 min: 3 easy problems on ${wc.gate}`; eveningGoal = 'g-gate'; eveningStudy = 'gate'; }
  if (wc.w0) {
    const jan = ds >= '2027-01-01';
    const setup = ['Set up VS Code + ARM GCC toolchain for your STM32F446RE', 'Download the F446RE reference manual (RM0390) and datasheet', 'Rest, then plan Cycle 1 in the Planner', 'Rest, then plan Cycle 1 in the Planner', 'Rest, then plan Cycle 1 in the Planner', 'Rest, then plan Cycle 1 in the Planner'];
    const anOffice = ['Analog course: theory of the current lesson + notes', 'Analog course: re-read yesterday\'s notes, then the next lesson', 'Analog course: theory of the current lesson + notes', 'Analog course: re-read yesterday\'s notes, then the next lesson', 'Analog course: theory of the current lesson + notes', 'Analog course: summarise the week\'s components on one page'];
    return { wc, dow, deepDay, w0: true, jan,
      embDay: dow === 0 ? 'Rest day' : jan ? setup[Math.max(0, i) % 6] : anOffice[Math.max(0, i)],
      gateDay: '', lab: '',
      evening: jan ? 'Rest, or a light look at the Cycle 1 plan' : 'Analog course (1 hr): next lesson + its exercises',
      eveningLow: jan ? 'Rest' : '20 min: watch or read one short lesson',
      eveningGoal: jan ? 'g-embedded' : 'g-analog', eveningStudy: jan ? '' : 'analog',
      top3: dow === 0 ? [`Analog course: catch up on any lesson you missed`, 'Weekly review in Reflect', 'Family time and rest'] : [jan ? setup[Math.max(0, i) % 6] : 'Analog course: finish today\'s lesson', 'Analog course: exercises for that lesson', `Gym: ${D.GYM[dow]}`] };
  }
  const top3 = dow === 0 ? [`Film your explainer: ${wc.deep}`, 'Weekly review in Reflect', 'Family time and rest'] : [`Embedded: ${embDay}`, sp.morning || eveningStudy === 'gate' ? `GATE: ${gateDay}` : `Lab: ${lab}`, `Gym: ${D.GYM[dow]}`];
  return { wc, embDay, gateDay, deepDay, lab, evening, eveningLow, eveningGoal, eveningStudy, top3, dow };
}
function studyPrompt(ds, kind) {
  const p = dayPlan(ds), wc = p.wc;
  if (kind === 'emb') return `I'm an embedded engineer learning from first principles on an STM32 Nucleo board (register-level first, no HAL). Today's topic: "${p.embDay}" (this week: "${wc.emb}").\n\n1. Explain it like I'm 10, with one everyday analogy.\n2. Then explain what really happens inside the chip, step by step, with a simple text diagram.\n3. Show a minimal register-level C example for an STM32F4 and explain each line.\n4. Tell me the common mistakes, and where this shows up in real products.\n5. Finish with 5 quiz questions, one at a time. Wait for my answer before the next one.`;
  if (kind === 'lab') return `Guide me through this hands-on lab on my STM32 Nucleo, register-level and split into layered modules (app / service / BSP / target): "${p.lab}".\n\nGive me the steps one at a time, ask me to write each piece myself, and review my code when I paste it. Don't give me the full solution unless I ask. Point me to the reference-manual sections I should read.`;
  if (kind === 'gate') return `I'm preparing for GATE EC 2028. Today's topic: "${p.gateDay || wc.gate}" (area: "${wc.gate}").\n\n1. Explain the idea like I'm 10, with an analogy.\n2. Then teach it properly: key concepts, formulas and where they come from.\n3. Solve 3 GATE-style problems of increasing difficulty, showing every step.\n4. Give me 5 practice questions (MCQ and numerical), one at a time, and check my answers.\n5. End with a 5-line summary for my formula sheet.`;
  if (kind === 'analog') return `I'm doing an analog hardware components course. Today's lesson is: [type the lesson name here].\n\n1. Explain it like I'm 10, with an everyday analogy.\n2. Then explain how the component really behaves: what's happening physically, the key equations, and the graphs I should be able to sketch.\n3. Show where it's used in real circuits and products.\n4. Give me 3 problems to solve, one at a time, and check my answers.\n5. End with a 5-line summary for my notes.`;
  return `Explain "${wc.deep}" to me. Today's angle: "${p.deepDay}".\n\nStart like I'm 10, with an everyday analogy, then go deeper into the real engineering (signals, protocols, hardware). Keep it to about a 10-minute read.${p.dow === 6 ? '\n\nThen help me write a 60-second spoken script that explains it to someone with zero technical background.' : '\n\nEnd with one question I should be able to answer tomorrow.'}`;
}
function tasksFor(ds) {
  const d = pd(ds), dow = d.getDay(), R = get('routine');
  const sp = sleepPlan(d);
  const list = dow === 0 ? R.sun : R.week.filter((t) => (!t.days || !t.days.length || t.days.includes(dow)) && (!t.morning || sp.morning));
  const P = dayPlan(ds), wc = P.wc;
  const fill = (s) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => ({ gate: wc.gate, emb: wc.emb, deep: wc.deep, gym: D.GYM[dow], embDay: P.embDay, gateDay: P.gateDay, deepDay: P.deepDay, evening: P.evening, eveningLow: P.eveningLow, eveningGoal: P.eveningGoal, lab: P.lab }[k] ?? m));
  return list.map((t) => {
    let tm = t.t;
    if (tm === '{wake}') tm = sp.wake; else if (tm === '{ready}') tm = fromMin(Math.max(1440 + 465, sp.wakeMin + 20)); else if (tm === '{bed}') tm = sp.bed; else if (/^\+\d+$/.test(tm)) tm = fromMin(sp.wakeMin + Number(tm.slice(1)));
    if (P.w0 && t.study === 'emb') return { ...t, tm, tt: P.embDay, lw: P.jan ? 'Rest' : 'Read 10 minutes of your course notes', goal: P.jan ? 'g-embedded' : 'g-analog', study: P.jan ? '' : 'analog' };
    return { ...t, tm, tt: fill(t.title), lw: fill(t.low || t.title), goal: fill(t.goal), study: t.study === 'evening' ? P.eveningStudy : t.study };
  });
}
function dayPct(ds) {
  const x = peekDay(ds), n = tasksFor(ds).length + (x ? x.custom.length : 0);
  if (!x || !n) return 0;
  const done = tasksFor(ds).filter((t) => x.done[t.id]).length + x.custom.filter((c) => c.done).length;
  return done / n;
}
function genActions(wi) {
  const wc = weekContent(wi);
  if (wc.review) return [
    { id: 'rv', t: 'Write your 12-week review', goal: 'g-mind' },
    { id: 'wh', t: 'Re-score your Wheel of Life', goal: 'g-mind' },
    { id: 'trip', t: `${D.CYCLES[wc.c].trip}: rest, travel, recharge`, goal: 'g-trips' },
    { id: 'plan', t: 'Plan the next cycle: pick 3 focus goals', goal: 'g-mind' },
  ];
  const a = [
    { id: 'emb', t: `Embedded: ${wc.emb}`, goal: 'g-embedded' },
    { id: 'gate', t: `GATE (${wc.hrs} h): ${wc.gate}`, goal: 'g-gate' },
    { id: 'deep', t: `Deep-dive: ${wc.deep}`, goal: 'g-deep' },
    { id: 'film', t: 'Film a 60-sec explainer of the deep-dive', goal: 'g-speak' },
    { id: 'gym', t: 'Gym ×5 + 1 recovery day', goal: 'g-gym' },
    { id: 'mani', t: 'Manifestation ×2 (Wed + Sun)', goal: 'g-mind' },
    { id: 'ppl', t: wi % 2 ? 'Chai with a colleague' : 'Family time on Sunday', goal: 'g-family' },
    { id: 'rev', t: 'Weekly review in Reflect', goal: 'g-mind' },
  ];
  if (wc.w0) a.splice(0, 3, { id: 'emb', t: 'Analog course: work through this week\'s lessons and exercises', goal: 'g-analog' }, { id: 'deep', t: `Deep-dive: ${wc.deep}`, goal: 'g-deep' });
  return a;
}
const weekActions = (wi) => (get('weeks')[wi] && get('weeks')[wi].actions) || genActions(wi);
const weekDone = (wi) => (get('weeks')[wi] || {}).done || {};
function weekScore(wi) {
  const acts = weekActions(wi), dn = weekDone(wi);
  const a = acts.length ? acts.filter((x) => dn[x.id]).length / acts.length : 0;
  const ws = weekStart(wi), t = today();
  let n = 0, s = 0;
  for (let i = 0; i < 7; i++) { const d = addD(ws, i); if (d > t) break; n++; s += dayPct(ymd(d)); }
  return { a, daily: n ? s / n : 0, score: n ? (a + s / n) / 2 : a, started: n > 0 };
}
function habitVal(ds, hid) { return peekHab(ds)[hid] || 0; }
function setHabit(ds, hid, v, fromTask) {
  const h = hab(ds);
  if (v) h[hid] = v; else delete h[hid];
  if (!fromTask) {
    const t = tasksFor(ds).find((x) => x.habit === hid);
    if (t) { const x = day(ds); if (v) x.done[t.id] = 1; else delete x.done[t.id]; }
  }
  save(mkey(ds));
}
function habitRate(hids, days = 30) {
  const t = today(), first = pd('2026-12-16');
  let n = 0, s = 0;
  for (let i = 0; i < days; i++) {
    const d = addD(t, -i);
    if (d < first) break;
    const ds = ymd(d);
    for (const h of hids) { n++; s += habitVal(ds, h); }
  }
  return n ? s / n : 0;
}
function habitStreak(hid) {
  let d = today(), n = 0;
  if (!habitVal(ymd(d), hid)) d = addD(d, -1);
  while (habitVal(ymd(d), hid) && n < 800) { n++; d = addD(d, -1); }
  return n;
}
function habitCount(hid, year = 2027) {
  let n = 0;
  for (const c in S) if (c.startsWith('m-' + year)) for (const ds in S[c].hab) if (S[c].hab[ds][hid]) n++;
  return n;
}

/* ---------- goal progress ---------- */
const curMonth = () => ymd(today()).slice(0, 7);
function goalProg(g) {
  const w = g.w;
  switch (w.type) {
    case 'sleep': {
      const sp = sleepPlan(today()), vals = Object.values(w.log).slice(-7).map((v) => norm(toMin(v)));
      const cur = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : sp.bedMin;
      return sp.start === sp.target ? 1 : clamp((sp.start - cur) / (sp.start - sp.target));
    }
    case 'streak': return clamp(habitCount(w.habit) / (w.yearTarget || 240));
    case 'weight': { if (w.start == null || w.target == null || !w.logs.length || w.target === w.start) return 0; return clamp((w.logs[w.logs.length - 1].v - w.start) / (w.target - w.start)); }
    case 'habits': return habitRate(w.habits);
    case 'checklist': case 'badges': return w.items.length ? w.items.filter((i) => i.done).length / w.items.length : 0;
    case 'path': return w.items.length ? w.items.filter((i) => i.done).length / w.items.length : 0;
    case 'subjects': { let n = 0, s = 0; w.subjects.forEach((x) => x.done.forEach((v) => { n++; s += v ? 1 : 0; })); return n ? s / n : 0; }
    case 'screen': { const v = Object.values(w.log); return v.length ? v.filter((m) => m <= w.cap).length / v.length : 0; }
    case 'leaves': return clamp(1 - (w.unplanned || 0) / 8);
    case 'tally': { const t = w.items.reduce((a, i) => a + (i.target || 0), 0); return t ? w.items.reduce((a, i) => a + Math.min(i.n, i.target || 0), 0) / t : 0; }
    case 'rate': return Object.values(w.months).filter((v) => v >= w.target).length / 12;
    case 'trips': return w.trips.filter((t) => t.done).length / w.trips.length;
    case 'budget': return Object.values(w.spent).filter((v) => v <= w.cap).length / 12;
    default: return 0;
  }
}

/* ---------- XP ---------- */
const LEVELS = ['Seed', 'Sprout', 'Sapling', 'Bud', 'Bloom', 'Marigold', 'Lotus', 'Banyan', 'Peepal', 'Evergreen'];
function calcXP() {
  let xp = 0;
  for (const c in S) {
    if (!c.startsWith('m-')) continue;
    const m = S[c];
    for (const ds in m.days) { const x = m.days[ds]; xp += Object.values(x.done).filter(Boolean).length * 10 + x.custom.filter((t) => t.done).length * 10 + (x.t3d || []).filter(Boolean).length * 15; }
    for (const ds in m.hab) for (const h in m.hab[ds]) xp += m.hab[ds][h] === 1 ? 5 : m.hab[ds][h] ? 3 : 0;
  }
  const W = get('weeks');
  for (const w in W) xp += Object.values(W[w].done || {}).filter(Boolean).length * 20;
  const R = get('reviews');
  xp += Object.values(R.w).filter((r) => r && r.saved).length * 50 + Object.values(R.c).filter((r) => r && r.saved).length * 150;
  get('profile').week0.forEach((i) => { if (i.done) xp += 20; });
  get('goals').forEach((g) => { const it = g.w.items || []; xp += it.filter((i) => i.done).length * 25; });
  return xp;
}
function level(xp) { const l = Math.floor(xp / 500); return { n: l + 1, name: LEVELS[Math.min(l, LEVELS.length - 1)], into: xp % 500 }; }
let lastXP = null;
function updateXP() {
  const xp = calcXP(), L = level(xp);
  $('#lvl').textContent = 'Lv ' + L.n;
  $('#xpTxt').textContent = xp.toLocaleString('en-IN') + ' XP';
  if (lastXP !== null && xp > lastXP) toast(`+${xp - lastXP} XP`);
  if (lastXP !== null && level(lastXP).n < L.n) { toast(`Level ${L.n}: ${L.name}!`); petals(40); }
  lastXP = xp;
}

/* ---------- feedback ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1600); }
function petals(n = 28) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#e8941c', '#f5b54a', '#d2552b', '#f6cfdb', '#c9f26b'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div');
    p.className = 'petal';
    p.innerHTML = `<svg width="16" height="20" viewBox="0 0 16 20"><path d="M8 0C14 6 14 14 8 20C2 14 2 6 8 0Z" fill="${cols[i % cols.length]}"/></svg>`;
    p.style.left = Math.random() * 100 + 'vw';
    p.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    p.style.animationDuration = 2.4 + Math.random() * 2 + 's';
    p.style.animationDelay = Math.random() * 0.6 + 's';
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 5200);
  }
}

/* ---------- dialog form ---------- */
let dlgSave = null, dlgDel = null;
function openForm({ title, fields, onSave, onDelete, saveLabel = 'Save', note = '' }) {
  const f = $('#dlgForm');
  f.innerHTML = `<h3>${esc(title)}</h3>${note ? `<p class="note" style="margin:0">${esc(note)}</p>` : ''}` + fields.map((x, i) => {
    const id = 'f' + i, v = x.value ?? '';
    let ctl;
    if (x.type === 'textarea') ctl = `<textarea id="${id}" name="${x.k}">${esc(v)}</textarea>`;
    else if (x.type === 'select') ctl = `<select id="${id}" name="${x.k}">${x.options.map(([ov, ol]) => `<option value="${esc(ov)}"${String(ov) === String(v) ? ' selected' : ''}>${esc(ol)}</option>`).join('')}</select>`;
    else if (x.type === 'days') ctl = `<div class="seg" id="${id}">${DOW.map((dn, di) => `<button type="button" data-day="${di}" aria-pressed="${(v || []).includes(di)}">${dn}</button>`).join('')}</div>`;
    else ctl = `<input id="${id}" name="${x.k}" type="${x.type || 'text'}" value="${esc(v)}"${x.step ? ` step="${x.step}"` : ''}${x.ph ? ` placeholder="${esc(x.ph)}"` : ''}>`;
    return `<label for="${id}">${esc(x.label)}${ctl}</label>`;
  }).join('') + `<p class="note" id="dlgErr" style="margin:0;color:var(--terra)"></p><div class="dact">${onDelete ? '<button type="button" class="btn ghost del" data-dlg="del">Delete</button>' : ''}<button type="button" class="btn ghost" data-dlg="cancel">Cancel</button><button type="submit" class="btn pri">${esc(saveLabel)}</button></div>`;
  dlgSave = () => {
    const out = {};
    fields.forEach((x, i) => {
      if (x.type === 'days') out[x.k] = $$('#f' + i + ' button[aria-pressed=true]').map((b) => Number(b.dataset.day));
      else { const el = $('#f' + i); out[x.k] = x.type === 'number' ? (el.value === '' ? null : Number(el.value)) : el.value.trim(); }
    });
    return out;
  };
  dlgSave.cb = onSave; dlgDel = onDelete;
  const dl = $('#dlg');
  if (!dl.open) dl.showModal();
  setTimeout(() => { const first = f.querySelector('input,textarea,select'); if (first) first.focus(); }, 30);
}
function closeForm() { const dl = $('#dlg'); if (dl.open) dl.close(); }

/* ---------- illustrations ---------- */
const ART = {
  hero: () => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A temple arch framing a rising sun, with sprigs, a yarn ball and a little circuit board">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--mari)" stop-opacity=".55"/><stop offset="1" stop-color="var(--blush)" stop-opacity=".9"/></linearGradient>
<radialGradient id="sunG"><stop offset="0" stop-color="#ffe2a0"/><stop offset="1" stop-color="var(--mari)"/></radialGradient></defs>
<rect width="400" height="300" fill="url(#sky)"/>
<g class="sun">${Array.from({ length: 16 }, (_, i) => `<path d="M200 170 L${200 + 150 * Math.cos(i * Math.PI / 8 - .05)} ${170 + 150 * Math.sin(i * Math.PI / 8 - .05)} L${200 + 150 * Math.cos(i * Math.PI / 8 + .05)} ${170 + 150 * Math.sin(i * Math.PI / 8 + .05)}Z" fill="#fff" opacity=".18"/>`).join('')}</g>
<circle cx="200" cy="170" r="54" fill="url(#sunG)"/>
<path d="M0 230 Q100 205 200 225 T400 215 V300 H0Z" fill="var(--sage)" opacity=".55"/>
<path d="M0 255 Q120 235 230 252 T400 245 V300 H0Z" fill="var(--sage)" opacity=".8"/>
<path d="M118 300 V150 Q118 66 200 52 Q282 66 282 150 V300" fill="none" stroke="var(--terra)" stroke-width="12"/>
<path d="M100 300 V146 Q100 52 200 34 Q300 52 300 146 V300" fill="none" stroke="var(--terra)" stroke-width="3" opacity=".6"/>
<circle cx="200" cy="34" r="7" fill="var(--mari)"/>
<g class="sway" style="animation-delay:-1s"><path d="M60 300 C58 250 66 215 62 180" stroke="var(--sage)" stroke-width="3" fill="none"/>${[200, 225, 250, 272].map((y, i) => `<path d="M62 ${y} C${i % 2 ? 84 : 40} ${y - 14} ${i % 2 ? 90 : 34} ${y - 30} ${i % 2 ? 80 : 44} ${y - 34} C${i % 2 ? 74 : 50} ${y - 22} 64 ${y - 10} 62 ${y}Z" fill="var(--sage)"/>`).join('')}<circle cx="62" cy="176" r="8" fill="var(--rose)"/></g>
<g class="sway"><path d="M340 300 C344 255 336 228 342 196" stroke="var(--sage)" stroke-width="3" fill="none"/>${[220, 245, 270].map((y, i) => `<path d="M341 ${y} C${i % 2 ? 320 : 362} ${y - 12} ${i % 2 ? 314 : 368} ${y - 28} ${i % 2 ? 324 : 358} ${y - 32} C${i % 2 ? 330 : 352} ${y - 20} 340 ${y - 8} 341 ${y}Z" fill="var(--sage)"/>`).join('')}<circle cx="342" cy="192" r="7" fill="var(--mari)"/></g>
<g class="float"><circle cx="160" cy="268" r="20" fill="var(--rose)"/><path d="M142 262 Q160 252 178 262 M141 272 Q160 262 179 272 M150 251 Q156 270 150 287" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><path d="M178 274 Q205 292 222 278" stroke="var(--rose)" stroke-width="2" fill="none"/></g>
<g class="float" style="animation-delay:-2s"><rect x="226" y="246" width="44" height="30" rx="5" fill="var(--lilac)"/><rect x="238" y="254" width="20" height="14" rx="2" fill="#fff" opacity=".85"/>${[0, 1, 2, 3].map((i) => `<path d="M${232 + i * 10} 246 V238 M${232 + i * 10} 276 V284" stroke="var(--lilac)" stroke-width="2"/>`).join('')}</g>
${[[90, 70], [320, 90], [300, 40], [70, 120]].map(([x, y], i) => `<path class="float" style="animation-delay:-${i}s" d="M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2}Z" fill="#fff" opacity=".85"/>`).join('')}
</svg>`,
  sprout: () => `<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><ellipse cx="60" cy="82" rx="40" ry="6" fill="var(--card2)"/><path d="M40 82 h40 l-5 -22 h-30z" fill="var(--terra)"/><g class="sway"><path d="M60 60 C60 45 58 35 60 22" stroke="var(--sage)" stroke-width="3" fill="none"/><path d="M60 42 C46 38 40 26 44 20 C54 24 60 32 60 42Z" fill="var(--sage)"/><path d="M60 34 C74 30 80 18 76 12 C66 16 60 24 60 34Z" fill="var(--sage)"/><circle cx="60" cy="18" r="6" fill="var(--rose)"/></g></svg>`,
  cal: () => `<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><rect x="22" y="18" width="70" height="60" rx="10" fill="var(--card)" stroke="var(--terra)" stroke-width="3"/><rect x="22" y="18" width="70" height="16" rx="8" fill="var(--terra)"/>${[0, 1, 2, 3].map((i) => [0, 1, 2].map((j) => `<rect x="${30 + i * 15}" y="${42 + j * 11}" width="9" height="7" rx="2" fill="${i === 2 && j === 1 ? 'var(--mari)' : 'var(--card2)'}"/>`).join('')).join('')}<g class="float"><circle cx="94" cy="20" r="11" fill="var(--mari)"/>${[0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${94 + 9 * Math.cos(i * 1.047)}" cy="${20 + 9 * Math.sin(i * 1.047)}" rx="5" ry="3" transform="rotate(${i * 60} ${94 + 9 * Math.cos(i * 1.047)} ${20 + 9 * Math.sin(i * 1.047)})" fill="#f5b54a"/>`).join('')}</g></svg>`,
  sunrise: () => `<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><g class="sun" style="transform-origin:60px 62px">${Array.from({ length: 10 }, (_, i) => `<path d="M60 62 L${60 + 44 * Math.cos(i * .628)} ${62 + 44 * Math.sin(i * .628)}" stroke="var(--mari)" stroke-width="3" stroke-linecap="round" opacity=".55"/>`).join('')}</g><circle cx="60" cy="62" r="20" fill="var(--mari)"/><rect x="0" y="62" width="120" height="30" fill="var(--card)"/><path d="M10 64 Q60 54 110 64" stroke="var(--sage)" stroke-width="3" fill="none"/></svg>`,
  yarn: () => `<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><g class="float"><circle cx="46" cy="50" r="26" fill="var(--rose)"/><path d="M24 42 Q46 28 68 42 M22 54 Q46 40 70 54 M28 66 Q46 54 64 68 M36 26 Q50 50 38 74" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/></g><path d="M70 60 Q84 80 96 66 T112 70" stroke="var(--rose)" stroke-width="2.5" fill="none"/><path d="M92 20 l14 40" stroke="var(--terra)" stroke-width="3" stroke-linecap="round"/><path d="M104 54 q4 6 0 8" stroke="var(--terra)" stroke-width="3" fill="none"/></svg>`,
  peak: () => `<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><path d="M6 84 L44 30 L62 54 L80 24 L116 84Z" fill="var(--sage)" opacity=".85"/><path d="M80 24 L72 36 L80 32 L88 38Z" fill="#fff" opacity=".8"/><path d="M20 84 Q40 70 52 74 T76 50 L80 26" stroke="var(--mari)" stroke-width="2.5" stroke-dasharray="4 4" fill="none"/><path d="M80 26 V6" stroke="var(--ink)" stroke-width="2"/><path class="sway" d="M80 6 L98 11 L80 16Z" fill="var(--terra)"/></svg>`,
  diya: () => `<svg viewBox="0 0 120 90" width="120" height="90" aria-hidden="true"><path d="M26 58 Q60 92 94 58 Z" fill="var(--terra)"/><path d="M26 58 Q60 66 94 58" stroke="var(--mari)" stroke-width="3" fill="none"/><g class="sway" style="animation-duration:1.6s"><path d="M60 54 C48 42 54 26 60 14 C66 26 72 42 60 54Z" fill="var(--mari)"/><path d="M60 50 C55 42 57 34 60 26 C63 34 65 42 60 50Z" fill="#ffe2a0"/></g>${[[24, 30], [98, 26], [88, 46]].map(([x, y], i) => `<circle class="float" style="animation-delay:-${i}s" cx="${x}" cy="${y}" r="2.5" fill="var(--mari)"/>`).join('')}</svg>`,
  badge: (i, done, label) => {
    const cols = ['#d2552b', '#e8941c', '#c8436f', '#5b4fc2', '#4f8a3a', '#0f7c6e', '#8a5a2b'];
    const c = done ? cols[i % cols.length] : 'var(--line)';
    const petalsN = 8;
    return `<svg viewBox="0 0 60 60" aria-hidden="true">${Array.from({ length: petalsN }, (_, k) => `<ellipse cx="30" cy="13" rx="7" ry="12" fill="${c}" opacity="${done ? 0.85 : 0.6}" transform="rotate(${k * 45} 30 30)"/>`).join('')}<circle cx="30" cy="30" r="12" fill="${done ? '#fff' : 'var(--card)'}"/><text x="30" y="35" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="14" fill="${done ? c : 'var(--mut)'}">${done ? '✓' : esc(label)}</text></svg>`;
  },
};
const ICON = {
  overview: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 21V11a7 7 0 0 1 14 0v10"/><circle cx="12" cy="12" r="3"/><path d="M3 21h18"/></svg>',
  goals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21v-9"/><path d="M12 13c-4 0-6-3-6-6 4 0 6 3 6 6zM12 11c0-4 2-6 6-6 0 4-2 6-6 6z"/></svg>',
  planner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  habits: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="12" r="7"/><path d="M4 9q6-3 12 0M3.5 14q6-3 13 0M8 5q4 7 0 14M17 15q3 4 5 2"/></svg>',
  progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 20l6-9 4 5 3-4 5 8z"/><path d="M16 12V3l4 2-4 2"/></svg>',
  reflect: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 15q8 8 16 0z"/><path d="M12 13c-3-3-1-6 0-9 1 3 3 6 0 9z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  half: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M6 12h12"/></svg>',
  copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  left: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
};
