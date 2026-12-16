'use strict';
/* ---------- small renderers ---------- */
const UI = { tab: 'overview', date: ymd(today()), area: 'body', gFilter: 'all', pview: 'year', pCycle: 0, pMonth: 0, pWeek: 0, hWeek: 0, hSel: 'h-move', rWeek: 0, rCycle: 0, prCycle: 0 };
(() => { const i = info(today()); const wi = i.phase === 'w0' ? 0 : Math.min(i.wi, 51); UI.pWeek = i.wi; UI.hWeek = i.wi; UI.rWeek = i.wi; UI.pCycle = UI.rCycle = UI.prCycle = Math.max(0, Math.floor(wi / 13)); UI.pMonth = today().getFullYear() === 2027 ? today().getMonth() : 0; })();

function ring(p, c, s = 64, txt) {
  const r = s / 2 - 6, C = 2 * Math.PI * r;
  return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" style="flex:none" role="img" aria-label="${pct(p)} percent"><g style="transform:rotate(-90deg);transform-origin:50% 50%"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="var(--card2)" stroke-width="${s > 50 ? 8 : 6}"/><circle class="rg" cx="${s / 2}" cy="${s / 2}" r="${r}" fill="none" stroke="${c}" stroke-width="${s > 50 ? 8 : 6}" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" data-off="${(C * (1 - clamp(p))).toFixed(1)}" style="transition:stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)"/></g><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="${Math.round(s / 4.4)}" fill="var(--ink)">${esc(txt ?? pct(p) + '%')}</text></svg>`;
}
const bar = (p, c = 'var(--terra)') => `<div class="prog" style="--c:${c}"><i data-w="${pct(p)}"></i></div>`;
const chip = (g) => { const go = typeof g === 'string' ? goal(g) : g; if (!go) return ''; const a = AREA[go.area] || AREA.mind; return `<a class="chip" href="#goals" data-a="jumpGoal" data-g="${esc(go.id)}" style="text-decoration:none"><i style="background:${a.c}"></i>${esc(shortTitle(go.title))}</a>`; };
const shortTitle = (t) => (t.length > 34 ? t.slice(0, 32).replace(/[ ,:]+\S*$/, '') + '…' : t);
function animate(root) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('.prog i[data-w]', root).forEach((i) => { i.style.width = i.dataset.w + '%'; });
    $$('.rg[data-off]', root).forEach((c) => { c.style.strokeDashoffset = c.dataset.off; });
  }));
}
function face(i, on) {
  const mouths = ['M8 16h8', 'M8 17q4-3 8 0', 'M8 15q4 2 8 0', 'M7.5 14q4.5 4 9 0', 'M7 13.5q5 6 10 0'];
  return `<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="${on ? 'var(--mari)' : 'var(--card2)'}"/><circle cx="8.5" cy="10" r="1.3" fill="var(--ink)"/><circle cx="15.5" cy="10" r="1.3" fill="var(--ink)"/><path d="${mouths[i]}" stroke="var(--ink)" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
}
const MOODN = ['Drained', 'Low', 'Okay', 'Good', 'On fire'];
function secHead(title, sub, art, extra = '') {
  return `<div class="hd"><div class="row" style="align-items:flex-end;gap:16px">${art ? `<div style="flex:none">${art}</div>` : ''}<div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div></div>${extra}</div>`;
}
function gauge(p, c, labL, labR) {
  const a = Math.PI * (1 - clamp(p)), x = 100 + 78 * Math.cos(a), y = 100 - 78 * Math.sin(a);
  return `<svg viewBox="0 0 200 118" width="100%" style="max-width:240px;display:block;margin:auto" aria-hidden="true"><path d="M22 100 A78 78 0 0 1 178 100" fill="none" stroke="var(--card2)" stroke-width="16" stroke-linecap="round"/><path d="M22 100 A78 78 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="var(--card)" stroke="${c}" stroke-width="4"/><text x="22" y="116" font-family="Space Grotesk" font-size="11" fill="var(--mut)" text-anchor="middle">${esc(labL)}</text><text x="178" y="116" font-family="Space Grotesk" font-size="11" fill="var(--mut)" text-anchor="middle">${esc(labR)}</text></svg>`;
}
function spark(vals, c, h = 44) {
  if (vals.length < 2) return '';
  const mn = Math.min(...vals), mx = Math.max(...vals), r = mx - mn || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1) * 200).toFixed(1)},${(h - 4 - (v - mn) / r * (h - 8)).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 200 ${h}" width="100%" height="${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}

function weekTopicsHTML(wc, dow = -1) {
  if (wc.w0) return `<div style="display:grid;gap:12px;font-size:14.5px"><div><div class="lab" style="color:var(--terra)">December · analog hardware components course</div><div>Office time and evenings go to your course: one lesson a day, its exercises, and notes. Goal: course complete by 31 December.</div></div><div><div class="lab" style="color:var(--lilac)">1–3 January</div><div>Set up VS Code and the ARM GCC toolchain for your STM32F446RE, download the reference manual (RM0390), then rest. Embedded software starts on Monday, 4 January.</div></div><div><div class="lab" style="color:var(--sage)">Deep-dive</div><div>${esc(wc.deep)}</div></div></div>`;
  const E = wc.embSubs, G = wc.gateSubs, days = ['Mon', 'Tue', 'Wed', 'Thu'];
  const li = (arr, extra) => arr.map((t, k) => `<li style="${k + 1 === dow ? 'font-weight:500;color:var(--ink)' : ''}"><span class="lab">${days[k]}</span> ${esc(t)}</li>`).join('') + extra;
  return `<div style="display:grid;gap:12px;font-size:14.5px"><div><div class="lab" style="color:var(--terra)">Embedded · ${esc(wc.emb)}</div><ul style="margin:4px 0 0;padding-left:18px;color:var(--mut)">${li(E.slice(0, 4), `<li${dow === 5 ? ' style="font-weight:500;color:var(--ink)"' : ''}><span class="lab">Fri</span> Reference-manual reading</li><li${dow === 6 ? ' style="font-weight:500;color:var(--ink)"' : ''}><span class="lab">Sat</span> Teach it back + quiz</li>`)}</ul><div class="note" style="margin-top:4px"><b>Lab (Mon/Wed/Fri evenings):</b> ${esc(E[4])}</div></div>
  <div><div class="lab" style="color:var(--lilac)">GATE · about ${wc.hrs} h · ${esc(wc.gate)}</div><ul style="margin:4px 0 0;padding-left:18px;color:var(--mut)">${li(G, '<li><span class="lab">Fri</span> Previous-year questions</li><li><span class="lab">Sat</span> Formula sheet + revision</li>')}</ul></div>
  <div><div class="lab" style="color:var(--sage)">Deep-dive</div><div>${esc(wc.deep)}</div><div class="note">One angle a day at lunch, then film it on Sunday.</div></div>
  <div class="note"><b>Read:</b> ${esc(wc.embRes)}<br><b>GATE:</b> ${esc(wc.gateRes)}</div></div>`;
}

/* ---------- goal widgets ---------- */
const W = {
  sleep(g) {
    const w = g.w, sp = sleepPlan(today()), last = Object.keys(w.log).sort().slice(-14);
    const lv = last.length ? norm(toMin(w.log[last[last.length - 1]])) : null;
    const p = sp.start === sp.target ? 1 : clamp((sp.start - (lv ?? sp.bedMin)) / (sp.start - sp.target));
    return `${gauge(p, 'var(--lilac)', fromMin(sp.start), fromMin(sp.target))}
    <div class="row" style="justify-content:center;gap:20px;text-align:center"><div><div class="lab">Tonight, lights out</div><div class="big" style="font-size:26px">${sp.bed}</div></div><div><div class="lab">Wake</div><div class="big" style="font-size:26px">${sp.wake}</div></div>${lv != null ? `<div><div class="lab">Last logged</div><div class="big" style="font-size:26px">${fromMin(lv)}</div></div>` : ''}</div>
    <div class="row"><input type="time" id="sl-${g.id}" aria-label="Last night's bedtime"><button class="btn sm lime" data-a="logSleep" data-g="${g.id}">Log bedtime</button></div>
    <p class="note" style="margin:0">Moving ${w.shift} min earlier each week from ${fromMin(sp.start)} until ${fromMin(sp.target)}. ${last.length ? `${last.length} nights logged.` : 'Log a bedtime to see your trend.'}</p>`;
  },
  streak(g) {
    const w = g.w, wi = wkIndex(today()), ws = weekStart(wi);
    let wk = 0;
    const dots = Array.from({ length: 7 }, (_, i) => { const v = habitVal(ymd(addD(ws, i)), w.habit); if (v) wk++; return `<span class="${v === 1 ? 'd' : v ? 'l' : ''}" title="${DOW[addD(ws, i).getDay()]}"></span>`; }).join('');
    const cnt = habitCount(w.habit);
    return `<div class="row" style="justify-content:space-between;flex-wrap:wrap"><div><div class="lab">This week</div><div class="big">${wk}<span style="font-size:18px;color:var(--mut)"> / ${w.perWeek}</span></div></div><div class="dots" aria-label="This week's sessions">${dots}</div></div>
    <div><div class="row" style="justify-content:space-between"><span class="lab">${cnt} sessions in 2027</span><span class="lab">goal ${w.yearTarget}</span></div>${bar(cnt / w.yearTarget, 'var(--sage)')}</div>
    <p class="note" style="margin:0">Current streak: <b>${habitStreak(w.habit)} days</b>. Tick it in Today or Habits. Rest days still count when you do the stretch.</p>`;
  },
  weight(g) {
    const w = g.w;
    if (w.start == null || w.target == null) return `<p class="empty" style="margin:0">Add your starting weight and the target your doctor is comfortable with.</p><button class="btn sm lime" data-a="editWeight" data-g="${g.id}">Set start and target</button>`;
    const cur = w.logs.length ? w.logs[w.logs.length - 1].v : w.start, d = cur - w.start;
    return `<div class="row" style="justify-content:space-between;flex-wrap:wrap"><div><div class="lab">Now</div><div class="big">${cur}<span style="font-size:16px"> kg</span></div></div><div style="text-align:right"><div class="lab">Change</div><div class="big" style="font-size:24px;color:${d >= 0 ? 'var(--ok)' : 'var(--terra)'}">${d >= 0 ? '+' : ''}${d.toFixed(1)} kg</div></div></div>
    <div><div class="row" style="justify-content:space-between"><span class="lab">${w.start} kg start</span><span class="lab">${w.target} kg target</span></div>${bar(goalProg(g), 'var(--sage)')}</div>
    ${spark(w.logs.map((l) => l.v), 'var(--sage)')}
    <div class="row"><input type="number" step="0.1" id="wt-${g.id}" aria-label="Weight in kg" placeholder="kg"><button class="btn sm lime" data-a="logWeight" data-g="${g.id}">Log</button><button class="btn sm ghost" data-a="editWeight" data-g="${g.id}">Edit</button></div>`;
  },
  habits(g) {
    return g.w.habits.map((hid) => { const h = get('habits').find((x) => x.id === hid); if (!h) return ''; const r = habitRate([hid]); return `<div><div class="row" style="justify-content:space-between"><span style="font-size:15px">${esc(h.name)}</span><span class="lab">${pct(r)}% · ${habitStreak(hid)}-day streak</span></div>${bar(r, 'var(--sage)')}</div>`; }).join('') + `<p class="note" style="margin:0">Last 30 days. Low-energy versions count as half.</p>`;
  },
  checklist(g) {
    return `<div>${g.w.items.map((it, i) => `<div class="ms${it.done ? ' done' : ''}"><input type="checkbox" class="ck" data-a="item" data-g="${g.id}" data-i="${i}" ${it.done ? 'checked' : ''} aria-label="${esc(it.t)}"><span>${esc(it.t)}</span><button class="btn sm ghost" style="padding:0 8px" data-a="delItem" data-g="${g.id}" data-i="${i}" aria-label="Remove ${esc(it.t)}">${ICON.x}</button></div>`).join('')}</div>
    <div class="row"><input type="text" id="add-${g.id}" placeholder="Add a step" aria-label="New step"><button class="btn sm" data-a="addItem" data-g="${g.id}" aria-label="Add step">${ICON.plus}</button></div>`;
  },
  badges(g) {
    return `<div class="row" style="flex-wrap:wrap;gap:4px;justify-content:center">${g.w.items.map((it, i) => `<button class="badge" data-a="item" data-g="${g.id}" data-i="${i}" aria-pressed="${it.done}">${ART.badge(i, it.done, i + 1)}<span>${esc(it.t)}</span></button>`).join('')}</div><p class="note" style="margin:0;text-align:center">Tap a flower when you've earned it.</p>`;
  },
  path(g) {
    const it = g.w.items, ci = info(today()), cur = ci.phase === 'cyc' && ci.wk < 12 ? ci.cyc * 12 + ci.wk : -1;
    const next = it.findIndex((x) => !x.done);
    const a = AREA[g.area];
    return `${[0, 1, 2, 3].map((c) => `<div class="row" style="gap:8px;align-items:center"><span class="lab" style="width:24px">C${c + 1}</span><div class="pathv">${it.slice(c * 12, c * 12 + 12).map((x, j) => { const i = c * 12 + j; return `<button class="node${x.done ? ' d' : ''}${i === cur ? ' cur' : ''}" style="--c:${a.c}" data-a="node" data-g="${g.id}" data-i="${i}" title="${esc(x.t)}" aria-label="Week ${j + 1}: ${esc(x.t)}${x.done ? ', done' : ''}">${j + 1}</button>`; }).join('')}</div></div>`).join('')}
    ${it.length > 48 ? `<p class="note">+${it.length - 48} extra topics</p>` : ''}
    <div style="padding:12px;border-radius:14px;background:var(--card2)"><div class="lab">${next >= 0 ? 'Up next' : 'All done!'}</div><div style="font-size:15px">${next >= 0 ? esc(it[next].t) : 'You finished the whole path.'}</div>${next >= 0 ? `<button class="btn sm lime" style="margin-top:8px" data-a="nodeDone" data-g="${g.id}" data-i="${next}">Mark understood</button>` : ''}</div>
    <p class="note" style="margin:0">Tap a week to edit it. The highlighted node is this week. These topics feed your Today tasks.</p>`;
  },
  subjects(g) {
    return g.w.subjects.map((s, si) => { const p = s.done.filter(Boolean).length / s.done.length; return `<div class="subj">${ring(p, 'var(--lilac)', 44)}<div><div style="font:500 14px var(--ui)">${esc(s.name)} <span class="chip">C${s.cyc}</span></div><div class="tp">${s.topics.map((t, ti) => `<button class="${s.done[ti] ? 'd' : ''}" data-a="topic" data-g="${g.id}" data-i="${si}" data-j="${ti}" aria-pressed="${!!s.done[ti]}">${esc(t)}</button>`).join('')}</div></div></div>`; }).join('') + `<p class="note" style="margin:0">Based on your GATE 2027 EC syllabus. Check the 2028 syllabus when it comes out (usually around August).</p>`;
  },
  screen(g) {
    const w = g.w, t = ymd(today()), v = w.log[t];
    const days = Array.from({ length: 7 }, (_, i) => ymd(addD(today(), i - 6)));
    const mx = Math.max(w.cap * 3, ...days.map((d) => w.log[d] || 0));
    return `${gauge(v == null ? 0 : clamp(v / (w.cap * 3)), v == null ? 'var(--line)' : v <= w.cap ? 'var(--sage)' : 'var(--terra)', '0', w.cap * 3 + ' min')}
    <div style="text-align:center"><div class="lab">Reels today</div><div class="big" style="font-size:28px">${v == null ? '—' : v + ' min'}</div><div class="note">Cap: ${w.cap} min. Zero is even better.</div></div>
    <div style="display:flex;gap:6px;align-items:flex-end;height:60px">${days.map((d) => { const x = w.log[d]; return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:2px"><div style="width:100%;border-radius:6px 6px 2px 2px;height:${x == null ? 3 : Math.max(4, x / mx * 44)}px;background:${x == null ? 'var(--card2)' : x <= w.cap ? 'var(--sage)' : 'var(--terra)'}"></div><span class="lab" style="font-size:11px">${DOW[pd(d).getDay()][0]}</span></div>`; }).join('')}</div>
    <div class="row"><input type="number" id="sc-${g.id}" min="0" placeholder="Minutes today" aria-label="Reels minutes today"><button class="btn sm lime" data-a="logScreen" data-g="${g.id}">Log</button></div>`;
  },
  leaves(g) {
    const w = g.w, used = (w.planned || 0) + (w.sick || 0) + (w.unplanned || 0), left = Math.max(0, w.total - used);
    const seg = (n, c) => `<i style="display:block;height:100%;width:${n / w.total * 100}%;background:${c}"></i>`;
    return `<div class="row" style="justify-content:space-between"><div><div class="lab">Leaves left</div><div class="big">${left}<span style="font-size:16px;color:var(--mut)"> / ${w.total}</span></div></div><div style="text-align:right"><div class="lab">Unplanned</div><div class="big" style="font-size:28px;color:${w.unplanned ? 'var(--terra)' : 'var(--ok)'}">${w.unplanned || 0}</div></div></div>
    <div style="display:flex;height:14px;border-radius:99px;overflow:hidden;background:var(--card2)">${seg(w.planned || 0, 'var(--sage)')}${seg(w.sick || 0, 'var(--mari)')}${seg(w.unplanned || 0, 'var(--terra)')}</div>
    <div class="tally">${[['planned', 'Planned (trips)', 'var(--sage)'], ['sick', 'Sick', 'var(--mari)'], ['unplanned', 'Unplanned', 'var(--terra)']].map(([k, l, c]) => `<span class="row" style="gap:8px"><i style="width:10px;height:10px;border-radius:3px;background:${c}"></i>${l}</span><div class="stepper"><button data-a="leave" data-g="${g.id}" data-k="${k}" data-d="-1" aria-label="Less ${l}">−</button><b style="width:24px;text-align:center">${w[k] || 0}</b><button data-a="leave" data-g="${g.id}" data-k="${k}" data-d="1" aria-label="More ${l}">+</button></div>`).join('')}</div>
    <p class="note" style="margin:0">About 12 for trips, about 8 for sickness, the rest spare. Planned leave is guilt-free.</p>`;
  },
  tally(g) {
    return `<div class="tally">${g.w.items.map((it, i) => `<div><div style="font-size:15px">${esc(it.t)}</div><div class="row" style="gap:8px"><div style="flex:1">${bar(it.n / (it.target || 1), AREA[g.area].c)}</div><span class="lab">${it.n}/${it.target}</span></div></div><div class="stepper"><button data-a="tally" data-g="${g.id}" data-i="${i}" data-d="-1" aria-label="Minus ${esc(it.t)}">−</button><button data-a="tally" data-g="${g.id}" data-i="${i}" data-d="1" aria-label="Plus ${esc(it.t)}">+</button></div>`).join('')}</div>`;
  },
  rate(g) {
    const w = g.w, vals = Object.values(w.months), avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
    return `<div class="row" style="justify-content:space-between"><div><div class="lab">Average saved</div><div class="big">${vals.length ? Math.round(avg) + '%' : '—'}</div></div><div style="text-align:right"><div class="lab">Target</div><div class="big" style="font-size:26px">${w.target}%+</div></div></div>
    <div style="position:relative;height:16px;border-radius:99px;background:var(--card2);overflow:hidden"><i style="position:absolute;inset:0 auto 0 0;width:${clamp(avg / 100) * 100}%;background:var(--sage);border-radius:99px"></i><i style="position:absolute;top:0;bottom:0;left:${w.target}%;border-left:2px dashed var(--ink)"></i></div>
    <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px">${MON.map((m, i) => { const k = '2027-' + pad(i + 1), v = w.months[k]; return `<button class="btn sm" style="flex-direction:column;gap:0;padding:4px;min-height:48px;justify-content:center;${v != null ? `background:${v >= w.target ? 'var(--sage2)' : 'var(--blush)'}` : ''}" data-a="rateMonth" data-g="${g.id}" data-k="${k}"><span class="lab" style="font-size:11px">${m}</span><b style="font:700 13px var(--ui)">${v != null ? v + '%' : '+'}</b></button>`; }).join('')}</div>
    <p class="note" style="margin:0">Tap a month to log the % of income you saved.</p>`;
  },
  trips(g) {
    const w = g.w, f = w.goal ? clamp(w.fund / w.goal) : 0;
    return `<div class="row" style="gap:16px;flex-wrap:wrap"><svg viewBox="0 0 70 90" width="70" height="90" aria-hidden="true"><defs><clipPath id="jar-${g.id}"><path d="M14 22 h42 v6 q6 4 6 14 v34 q0 10-10 10 h-34 q-10 0-10-10 v-34 q0-10 6-14z"/></clipPath></defs><path d="M14 22 h42 v6 q6 4 6 14 v34 q0 10-10 10 h-34 q-10 0-10-10 v-34 q0-10 6-14z" fill="var(--card2)" stroke="var(--line)" stroke-width="2"/><rect x="0" y="${86 - f * 58}" width="70" height="90" fill="var(--mari)" clip-path="url(#jar-${g.id})" opacity=".85"/><rect x="12" y="12" width="46" height="10" rx="3" fill="var(--terra)"/></svg>
    <div style="flex:1"><div class="lab">Trip fund</div><div class="big" style="font-size:28px">₹${Number(w.fund || 0).toLocaleString('en-IN')}</div><div class="note">${w.goal ? `of ₹${Number(w.goal).toLocaleString('en-IN')} · ${pct(f)}%` : 'Set a yearly trip goal'}</div>
    <div class="row" style="margin-top:8px"><input type="number" id="tf-${g.id}" placeholder="Add ₹" aria-label="Add to trip fund"><button class="btn sm lime" data-a="addFund" data-g="${g.id}">Add</button><button class="btn sm ghost" data-a="tripGoal" data-g="${g.id}">Goal</button></div></div></div>
    <div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${w.trips.map((t, i) => `<div style="padding:12px;border-radius:16px;background:${t.done ? 'var(--sage2)' : 'var(--card2)'}"><div class="row" style="justify-content:space-between"><b style="font:700 14px var(--ui)">${esc(t.t)}</b><input type="checkbox" class="ck" data-a="tripDone" data-g="${g.id}" data-i="${i}" ${t.done ? 'checked' : ''} aria-label="${esc(t.t)} done"></div><button data-a="tripEdit" data-g="${g.id}" data-i="${i}" style="all:unset;cursor:pointer;display:block;font-family:var(--hd);font-size:22px;line-height:1.1;margin:4px 0">${t.where ? esc(t.where) : '<span style="color:var(--mut)">Pick a place</span>'}</button><div class="note">${esc(t.when)}</div></div>`).join('')}</div>
    <div class="tally"><span>Sunday day-trips</span><div class="stepper"><button data-a="dayTrip" data-g="${g.id}" data-d="-1" aria-label="Fewer day-trips">−</button><b style="width:24px;text-align:center">${w.day || 0}</b><button data-a="dayTrip" data-g="${g.id}" data-d="1" aria-label="More day-trips">+</button></div></div>`;
  },
  budget(g) {
    const w = g.w, k = curMonth(), s = w.spent[k] || 0;
    return `<div class="row" style="justify-content:space-between"><div><div class="lab">${MONL[Number(k.slice(5)) - 1]} spend</div><div class="big">₹${s.toLocaleString('en-IN')}</div></div><div style="text-align:right"><div class="lab">Left</div><div class="big" style="font-size:26px;color:${s > w.cap ? 'var(--terra)' : 'var(--ok)'}">₹${(w.cap - s).toLocaleString('en-IN')}</div></div></div>
    ${bar(s / w.cap, s > w.cap ? 'var(--terra)' : 'var(--mari)')}
    <div class="row"><input type="number" id="bd-${g.id}" placeholder="₹ spent (nails, rings, hair…)" aria-label="Amount spent"><button class="btn sm lime" data-a="spend" data-g="${g.id}">Add</button><button class="btn sm ghost" data-a="spendReset" data-g="${g.id}">Reset month</button></div>`;
  },
};

function goalCard(g) {
  const a = AREA[g.area] || AREA.mind, p = goalProg(g), pr = get('prios').findIndex((x) => x.id === g.prio);
  return `<article class="card gcard" id="goal-${esc(g.id)}"><div class="gtop"><div><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px"><span class="chip"><i style="background:${a.c}"></i>${esc(a.name)}</span>${pr >= 0 ? `<span class="chip" style="background:var(--lime);color:var(--limeink)">Priority ${pr + 1}</span>` : ''}</div><h3>${esc(g.title)}</h3>${g.note ? `<p class="note" style="margin:4px 0 0">${esc(g.note)}</p>` : ''}</div><div style="display:flex;flex-direction:column;align-items:center;gap:6px">${ring(p, a.c, 58)}<button class="btn sm ghost" style="padding:0 10px" data-a="editGoal" data-g="${esc(g.id)}" aria-label="Edit goal">${ICON.edit}</button></div></div>${(W[g.w.type] || (() => ''))(g)}</article>`;
}

/* ---------- OVERVIEW ---------- */
function wheelSVG() {
  const wh = get('wheel'), A = D.AREAS, cx = 200, cy = 200, R = 160, n = A.length;
  const arc = (r, a0, a1) => { const p = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`; };
  let s = `<svg viewBox="-40 -6 480 412" id="wheelSvg" role="img" aria-label="Wheel of Life. Tap a slice to set its score.">`;
  for (let k = 2; k <= 10; k += 2) s += `<circle cx="${cx}" cy="${cy}" r="${R * k / 10}" fill="none" stroke="var(--line)" stroke-width="1"/>`;
  A.forEach((ar, i) => {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n + 0.02, a1 = a0 + 2 * Math.PI / n - 0.04, [now, tg] = wh[ar.id] || [5, 8];
    const sel = UI.area === ar.id;
    s += `<g class="wedge" data-area="${ar.id}"><path d="${arc(R, a0, a1)}" fill="${ar.c}" opacity="${sel ? 0.16 : 0.07}"/><path d="${arc(R * now / 10, a0, a1)}" fill="${ar.c}" opacity="${sel ? 1 : 0.82}"/>`;
    const tp = (a) => [cx + R * tg / 10 * Math.cos(a), cy + R * tg / 10 * Math.sin(a)];
    const [tx0, ty0] = tp(a0), [tx1, ty1] = tp(a1);
    s += `<path d="M${tx0.toFixed(1)} ${ty0.toFixed(1)} A${R * tg / 10} ${R * tg / 10} 0 0 1 ${tx1.toFixed(1)} ${ty1.toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="4 4"/></g>`;
    const am = (a0 + a1) / 2, lx = cx + (R + 26) * Math.cos(am), ly = cy + (R + 26) * Math.sin(am);
    s += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${Math.abs(Math.cos(am)) < 0.3 ? 'middle' : Math.cos(am) > 0 ? 'start' : 'end'}" dominant-baseline="middle" font-family="Space Grotesk" font-weight="${sel ? 700 : 500}" font-size="16" fill="var(--ink)">${esc(ar.short)} ${now}</text>`;
  });
  return s + `<circle cx="${cx}" cy="${cy}" r="22" fill="var(--card)" stroke="var(--line)"/><text x="${cx}" y="${cy + 1}" text-anchor="middle" dominant-baseline="middle" font-family="Instrument Serif" font-size="20" fill="var(--terra)">2027</text></svg>`;
}
function renderOverview() {
  const t = today(), i = info(t), prof = get('profile'), xp = calcXP(), L = level(xp), sp = sleepPlan(t);
  const hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  let phase;
  if (i.phase === 'w0') phase = `<b>Week 0 · soft launch.</b> ${dayDiff(t, START)} days until Cycle 1 begins on Monday, 4 Jan.`;
  else if (i.phase === 'after') phase = '<b>2027 is complete.</b> Time for the year-in-review.';
  else { const C = D.CYCLES[i.cyc]; phase = i.wk === 12 ? `<b>Cycle ${C.n} · Week 13:</b> review, rest and ${C.trip.toLowerCase()}.` : `<b>Cycle ${C.n} · ${esc(C.name)}</b> · week ${i.wk + 1} of 12 · ${esc(C.line)}`; }
  const ds = ymd(t), dp = dayPct(ds), wsc = weekScore(Math.max(i.wi, -1));
  const gw = goal('g-gym').w; let gymWk = 0; for (let k = 0; k < 7; k++) if (habitVal(ymd(addD(weekStart(i.wi), k)), gw.habit)) gymWk++;
  const wh = get('wheel'), sel = AREA[UI.area], [sn, stg] = wh[UI.area] || [5, 8];
  const prios = get('prios');
  const rule = D.RULES[dayDiff(pd('2026-01-01'), t) % D.RULES.length];
  $('#overview').innerHTML = `
  <div class="hero"><div class="card heroTxt"><div class="lab">${greet}, <button data-a="editName" style="all:unset;cursor:pointer;border-bottom:2px dashed var(--line);color:var(--ink)">${esc(prof.name || 'tap to add your name')}</button></div>
    <h1 style="margin:12px 0">This is the year you <em>stop starting over.</em></h1>
    <p style="margin:0 0 18px;max-width:46ch">${phase}</p>
    <div class="row" style="gap:14px;flex-wrap:wrap"><span class="chip" style="background:var(--lime);color:var(--limeink);font-size:13px">Level ${L.n} · ${L.name}</span><div style="flex:1;min-width:140px">${bar(L.into / 500, 'var(--lilac)')}</div><span class="lab">${500 - L.into} XP to level ${L.n + 1}</span></div>
    <div class="row" style="gap:8px;margin-top:18px;flex-wrap:wrap"><a class="btn pri" href="#today">Open today</a><a class="btn" href="#planner">See the plan</a></div></div>
    <div class="card heroArt">${ART.hero()}</div></div>
  <div class="grid g4 sec">
    <div class="card stat row" style="gap:14px">${ring(dp, 'var(--sage)', 64)}<div><div class="lab">Today</div><div style="font:500 15px var(--ui)">${tasksFor(ds).filter((x) => (peekDay(ds) || { done: {} }).done[x.id]).length} of ${tasksFor(ds).length} tasks</div></div></div>
    <div class="card stat"><div class="lab">${i.phase === 'w0' ? 'Week 0' : 'This week'} execution</div><div class="big">${pct(wsc.score)}%</div><div class="note">Aim for 85%</div></div>
    <div class="card stat"><div class="lab">Gym this week</div><div class="big">${gymWk}<span style="font-size:18px;color:var(--mut)"> / 5</span></div><div class="note">Office → gym, never home first</div></div>
    <div class="card stat"><div class="lab">Tonight, lights out</div><div class="big">${sp.bed}</div><div class="note">Wake ${sp.wake}</div></div>
  </div>
  <div class="card sec" id="wheel"><div class="hd" style="margin-top:0"><div><h2>Wheel of Life</h2><p>Solid slices show where you are now; dashed lines show your December target. Tap a slice or a row, then drag the sliders.</p></div></div>
    <div class="wheelWrap"><div>${wheelSVG()}</div><div>
      ${D.AREAS.map((a) => { const [n, tg] = wh[a.id] || [5, 8]; return `<div class="areaRow" role="button" tabindex="0" data-a="area" data-k="${a.id}" aria-selected="${UI.area === a.id}"><span class="nm">${esc(a.short)}</span><div style="position:relative">${bar(n / 10, a.c)}<i style="position:absolute;top:-3px;bottom:-3px;left:${tg * 10}%;border-left:2px dashed var(--ink)"></i></div><span class="lab">${n} → ${tg}</span></div>`; }).join('')}
      <div style="margin-top:14px;padding:16px;border-radius:18px;background:var(--card2)"><div style="font:700 15px var(--ui);margin-bottom:8px;color:${sel.c}">${esc(sel.name)}</div>
        <label class="lab" for="wNow">Now: <b id="wNowV">${sn}</b></label><input type="range" id="wNow" min="1" max="10" step="1" value="${sn}" data-c="wheelNow">
        <label class="lab" for="wTg">December target: <b id="wTgV">${stg}</b></label><input type="range" id="wTg" min="1" max="10" step="1" value="${stg}" data-c="wheelTg">
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${get('goals').filter((g) => g.area === UI.area).map((g) => chip(g)).join('') || '<span class="note">No goals here yet. Add one in Goals.</span>'}</div></div>
    </div></div></div>
  <div class="sec">${secHead('Your top three', 'Each priority pulls several goals with it. Progress is the average of its goals.', '', '')}
    <div class="grid g3">${prios.map((p, k) => { const gs = get('goals').filter((g) => g.prio === p.id); const avg = gs.length ? gs.reduce((s, g) => s + goalProg(g), 0) / gs.length : 0; return `<article class="card prio" style="background:linear-gradient(160deg,var(--card),color-mix(in srgb,${['var(--mari)', 'var(--lilac)', 'var(--rose)'][k]} 14%,var(--card)))"><span class="n">${k + 1}</span><div class="lab">${esc(p.sub)}</div><h3 style="margin:6px 0 10px">${esc(p.title)}</h3><p style="margin:0 0 14px;font-size:15px">${esc(p.why)}</p><div class="row" style="gap:12px">${ring(avg, ['var(--mari)', 'var(--lilac)', 'var(--rose)'][k], 52)}<div class="row" style="gap:6px;flex-wrap:wrap">${gs.slice(0, 4).map((g) => chip(g)).join('')}</div></div><button class="btn sm ghost" style="margin-top:10px" data-a="editPrio" data-i="${k}">${ICON.edit} Edit</button></article>`; }).join('')}</div></div>
  <div class="grid g2 sec">
    ${i.phase === 'w0' ? `<div class="card"><h3>Week 0 checklist</h3><p class="note" style="margin:4px 0 10px">Get set before 4 January.</p>${prof.week0.map((it, k) => `<div class="ms${it.done ? ' done' : ''}"><input type="checkbox" class="ck" data-a="w0" data-i="${k}" ${it.done ? 'checked' : ''} aria-label="${esc(it.t)}"><span>${esc(it.t)}</span></div>`).join('')}</div>`
    : `<div class="card"><h3>This week's focus</h3><div style="margin-top:10px">${weekActions(i.wi).slice(0, 5).map((a) => `<div class="ms${weekDone(i.wi)[a.id] ? ' done' : ''}"><input type="checkbox" class="ck" data-a="wact" data-w="${i.wi}" data-k="${esc(a.id)}" ${weekDone(i.wi)[a.id] ? 'checked' : ''} aria-label="${esc(a.t)}"><span>${esc(a.t)}</span></div>`).join('')}</div><a class="btn sm" href="#planner" data-a="toWeek" data-w="${i.wi}">Full week</a></div>`}
    <div class="card" style="background:var(--lilac2)"><div class="lab">Rule of the day</div><h3 style="font-size:34px;margin:8px 0">${esc(rule[0])}</h3><p style="margin:0">${esc(rule[1])}</p>
      <div class="rules" style="margin-top:16px">${D.RULES.slice(0, 4).filter((r) => r !== rule).slice(0, 3).map((r) => `<div class="rule" style="background:var(--card)"><b>${esc(r[0])}</b><span class="note">${esc(r[1])}</span></div>`).join('')}</div></div>
  </div>`;
  const svg = $('#wheelSvg');
  svg.addEventListener('click', (e) => {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse()), dx = p.x - 200, dy = p.y - 200;
    const r = Math.hypot(dx, dy); if (r > 175) return;
    let a = Math.atan2(dy, dx) + Math.PI / 2; if (a < 0) a += 2 * Math.PI;
    const idx = Math.floor(a / (2 * Math.PI / D.AREAS.length)) % D.AREAS.length, id = D.AREAS[idx].id;
    const v = Math.max(1, Math.min(10, Math.round(r / 16)));
    if (UI.area === id && r > 24) { get('wheel')[id][0] = v; save('wheel'); }
    UI.area = id; renderOverview();
  });
  animate($('#overview'));
}

/* ---------- GOALS ---------- */
function renderGoals() {
  const gs = get('goals'), f = UI.gFilter;
  const list = f === 'all' ? gs : f === 'top' ? gs.filter((g) => g.prio) : gs.filter((g) => g.area === f);
  const areas = D.AREAS.filter((a) => list.some((g) => g.area === a.id));
  $('#goals').innerHTML = secHead('My goals', 'Every goal has its own tracker. Tasks in Today and Planner link back here.', ART.sprout(), `<button class="btn lime" data-a="addGoal">${ICON.plus} New goal</button>`) +
    `<div class="gfilter" role="group" aria-label="Filter goals"><button data-a="gf" data-k="all" aria-pressed="${f === 'all'}">All</button><button data-a="gf" data-k="top" aria-pressed="${f === 'top'}">Top 3 priorities</button>${D.AREAS.map((a) => `<button data-a="gf" data-k="${a.id}" aria-pressed="${f === a.id}"><i style="width:10px;height:10px;border-radius:50%;background:${a.c}"></i>${esc(a.short)}</button>`).join('')}</div>` +
    (areas.length ? areas.map((a) => `<div class="sec" style="margin-top:20px"><div class="row" style="margin-bottom:12px"><i style="width:14px;height:14px;border-radius:5px;background:${a.c}"></i><h3 style="font-size:28px">${esc(a.name)}</h3></div><div class="grid g2">${list.filter((g) => g.area === a.id).map(goalCard).join('')}</div></div>`).join('') : '<p class="empty">No goals here yet.</p>');
  animate($('#goals'));
}

/* ---------- TODAY ---------- */
function renderToday() {
  const ds = UI.date, d = pd(ds), x = peekDay(ds) || { done: {}, low: false, top3: ['', '', ''], t3d: [], custom: [], prep: {}, mood: 0 };
  const tasks = tasksFor(ds), dp = dayPlan(ds), wc = dp.wc, isT = ds === ymd(today()), p = dayPct(ds), prof = get('profile');
  const nowM = new Date().getHours() * 60 + new Date().getMinutes();
  const tmin = (s) => { const m = /^(\d+):(\d+)(am|pm)?$/.exec(s); if (!m) return null; let h = Number(m[1]) % 12; if (m[3] === 'pm' || (!m[3] && h < 6 && s !== '12')) h += 12; return h * 60 + Number(m[2]); };
  let curId = null;
  if (isT) { for (const t of tasks) { const m = tmin(t.tm); if (m != null && m <= nowM && !x.done[t.id]) curId = t.id; } }
  const ci = info(d);
  const sub = ci.phase === 'w0' ? 'Week 0 · soft launch' : ci.phase === 'cyc' ? `Cycle ${ci.cyc + 1} · week ${ci.wk + 1}${ci.wk === 12 ? ' (review)' : ''}` : '2028';
  $('#today').innerHTML = `<div class="hd" style="margin-top:0"><div class="row" style="gap:16px;align-items:flex-end"><div>${ART.sunrise()}</div><div><div class="lab">${esc(sub)}${isT ? ' · today' : ''}</div><h2>${fmtD(d)}</h2></div></div>
    <div class="tdHead"><button class="ib" data-a="dayNav" data-d="-1" aria-label="Previous day">${ICON.left}</button>${isT ? '' : '<button class="btn sm" data-a="dayNav" data-d="0">Today</button>'}<button class="ib" data-a="dayNav" data-d="1" aria-label="Next day">${ICON.right}</button>
    <button class="lowSw" role="switch" aria-checked="${!!x.low}" data-a="lowMode"><span class="sw"></span>Low-energy day</button></div></div>
  <div class="layoutT"><div>
    ${d.getDay() && !sleepPlan(d).morning ? `<div class="prompt" style="margin-bottom:12px">Your 45-min morning GATE block unlocks once your wake-up time reaches 7:00am. Until then, GATE happens in the 8:45pm slot.</div>` : ''}
    ${x.low ? '<div class="prompt" style="margin-bottom:12px;background:color-mix(in srgb,var(--mari) 22%,var(--card))"><b>Low-energy mode.</b> Each task shows its minimum version. It all still counts. Never miss twice.</div>' : ''}
    <div class="tl">${tasks.map((t) => { const dn = !!x.done[t.id]; return `<div class="task${dn ? ' done' : ''}${t.id === curId ? ' cur' : ''}"><span class="tm">${esc(t.tm)}</span><input type="checkbox" class="ck${x.low ? ' low' : ''}" data-a="task" data-k="${esc(t.id)}" ${dn ? 'checked' : ''} aria-label="${esc(x.low ? t.lw : t.tt)}"><div><div class="tt">${esc(x.low ? t.lw : t.tt)}</div><div class="meta">${chip(t.goal)}${x.low ? '' : `<span class="chip" title="Low-energy version">Low: ${esc(t.lw)}</span>`}</div>${t.study && !dn ? `<div class="row study" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm lime" data-a="copyPrompt" data-k="${t.study}">${ICON.copy} Copy Claude prompt</button>${t.study !== 'deep' ? `<span class="note">Also: ${esc(t.study === 'gate' ? wc.gateRes : wc.embRes)}</span>` : ''}</div>` : ''}</div></div>`; }).join('')}
    ${x.custom.map((c, k) => `<div class="task${c.done ? ' done' : ''}"><span class="tm">Extra</span><input type="checkbox" class="ck" data-a="ctask" data-i="${k}" ${c.done ? 'checked' : ''} aria-label="${esc(c.t)}"><div class="row" style="justify-content:space-between"><div><div class="tt">${esc(c.t)}</div><div class="meta">${c.goal ? chip(c.goal) : ''}</div></div><button class="btn sm ghost" data-a="delCtask" data-i="${k}" aria-label="Remove task">${ICON.x}</button></div></div>`).join('')}</div>
    <div class="card" style="margin-top:14px;padding:14px"><div class="row" style="flex-wrap:wrap"><input type="text" id="newTask" placeholder="Add a task for this day" aria-label="New task" style="flex:2;min-width:180px"><select id="newTaskGoal" aria-label="Link to goal" style="flex:1;min-width:150px"><option value="">No goal</option>${get('goals').map((g) => `<option value="${esc(g.id)}">${esc(shortTitle(g.title))}</option>`).join('')}</select><button class="btn lime" data-a="addCtask">${ICON.plus} Add</button></div></div>
    <button class="btn sm ghost" style="margin-top:10px" data-a="editRoutine">${ICON.edit} Edit my daily routine</button>
  </div><div class="grid" style="gap:16px">
    <div class="card row" style="gap:16px">${ring(p, 'var(--sage)', 84)}<div><div class="lab">Day progress</div><div style="font:500 16px var(--ui)">${tasks.filter((t) => x.done[t.id]).length + x.custom.filter((c) => c.done).length} of ${tasks.length + x.custom.length} done</div><div class="note">${p >= 1 ? 'Day complete. Proud of you.' : p >= 0.85 ? 'That counts as a winning day.' : 'One tick at a time.'}</div></div></div>
    <div class="card top3"><h3>Today's top three</h3><p class="note" style="margin:2px 0 8px">Filled in from your plan. Change any of them if your day needs something else (+15 XP each).</p>${[0, 1, 2].map((k) => `<div class="row" style="margin:6px 0"><input type="checkbox" class="ck" data-a="t3" data-i="${k}" ${x.t3d && x.t3d[k] ? 'checked' : ''} aria-label="Top task ${k + 1} done"><input type="text" data-c="top3" data-i="${k}" value="${esc(x.top3[k] || dp.top3[k])}" placeholder="Your top task" aria-label="Top task ${k + 1}"></div>`).join('')}</div>
    <div class="card"><h3>How's your energy?</h3><div class="mood" style="margin-top:10px" role="group" aria-label="Energy">${[0, 1, 2, 3, 4].map((k) => `<button data-a="mood" data-i="${k + 1}" aria-pressed="${x.mood === k + 1}" aria-label="${MOODN[k]}" title="${MOODN[k]}">${face(k, x.mood === k + 1)}</button>`).join('')}</div>${x.mood && x.mood <= 2 ? '<p class="note" style="margin:8px 0 0">Switch on low-energy mode above. The minimum still counts.</p>' : ''}</div>
    <div class="card"><div class="row" style="justify-content:space-between"><h3>Night-before prep</h3><button class="btn sm ghost" data-a="editPrep" aria-label="Edit prep list">${ICON.edit}</button></div><p class="note" style="margin:2px 0 8px">For tomorrow's put-together you.</p>${prof.prepList.map((t, k) => `<div class="ms${x.prep[k] ? ' done' : ''}"><input type="checkbox" class="ck" data-a="prep" data-i="${k}" ${x.prep[k] ? 'checked' : ''} aria-label="${esc(t)}"><span>${esc(t)}</span></div>`).join('')}</div>
    <div class="card" style="background:var(--lilac2)"><h3>This week's topics</h3><p class="note" style="margin:2px 0 10px">You don't need to pick anything. Each day's topic comes from here.</p>${weekTopicsHTML(wc, d.getDay())}</div>
  </div></div>`;
  animate($('#today'));
}

/* ---------- HABITS ---------- */
function renderHabits() {
  const H = get('habits'), wi = UI.hWeek, ws = weekStart(wi), t = today();
  const days = Array.from({ length: 7 }, (_, k) => addD(ws, k));
  const sel = H.find((h) => h.id === UI.hSel) || H[0];
  const hs = weekStart(-3), weeks = 56;
  let heat = '', monthsRow = '';
  for (let w = 0; w < weeks; w++) {
    const d0 = addD(hs, w * 7);
    monthsRow += `<span style="width:13px;flex:none;font:500 10px var(--ui);color:var(--mut);overflow:visible;white-space:nowrap">${d0.getDate() <= 7 ? MON[d0.getMonth()] : ''}</span>`;
    for (let k = 0; k < 7; k++) { const d = addD(d0, k), v = sel ? habitVal(ymd(d), sel.id) : 0; heat += `<i title="${fmtS(d)}" style="background:${v === 1 ? 'var(--sage)' : v ? 'var(--mari)' : d > t ? 'transparent' : 'var(--card2)'};${d > t ? 'border:1px dashed var(--line)' : ''}"></i>`; }
  }
  $('#habits').innerHTML = secHead('Habits', 'Tap once for done, twice for the low-energy version, a third time to clear.', ART.yarn(), `<button class="btn lime" data-a="addHabit">${ICON.plus} New habit</button>`) +
  `<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;margin-bottom:14px"><div class="row"><button class="ib" data-a="hWeek" data-d="-1" aria-label="Previous week">${ICON.left}</button><div><div class="lab">${wi < 0 ? 'Week 0' : 'Cycle ' + (Math.floor(wi / 13) + 1) + ' · week ' + (wi % 13 + 1)}</div><b style="font:700 16px var(--ui)">${fmtS(days[0])} – ${fmtS(days[6])}</b></div><button class="ib" data-a="hWeek" data-d="1" aria-label="Next week">${ICON.right}</button></div><div class="row" style="gap:12px;font-size:13px"><span class="row" style="gap:6px"><i style="width:12px;height:12px;border-radius:4px;background:var(--sage)"></i>Done</span><span class="row" style="gap:6px"><i style="width:12px;height:12px;border-radius:4px;background:var(--mari)"></i>Low-energy</span></div></div>
  <div class="scroll"><div class="hgrid"><span></span>${days.map((d) => `<span class="hday${ymd(d) === ymd(t) ? ' t' : ''}">${DOW[d.getDay()]}<br>${d.getDate()}</span>`).join('')}<span class="hday sk">Streak</span>
  ${H.map((h) => `<button class="hn" style="all:unset;cursor:pointer;font:500 14px var(--ui);line-height:1.2" data-a="editHabit" data-k="${esc(h.id)}">${esc(h.name)}<small>Low: ${esc(h.low)}</small></button>${days.map((d) => { const ds = ymd(d), v = habitVal(ds, h.id); return `<button class="hc${v === 1 ? ' d' : v ? ' l' : ''}${d > t ? ' fut' : ''}" data-a="hab" data-k="${esc(h.id)}" data-ds="${ds}" aria-label="${esc(h.name)} on ${fmtS(d)}: ${v === 1 ? 'done' : v ? 'low-energy' : 'not done'}">${v === 1 ? ICON.check : v ? ICON.half : ''}</button>`; }).join('')}<span class="streakN sk">${habitStreak(h.id)}</span>`).join('')}</div></div></div>
  <div class="card sec"><div class="row" style="justify-content:space-between;flex-wrap:wrap;margin-bottom:12px"><div><h3>Year garden</h3><p class="note" style="margin:2px 0 0">Every square is a day. Watch it fill in.</p></div><select data-c="hSel" aria-label="Habit to show" style="max-width:260px">${H.map((h) => `<option value="${esc(h.id)}"${sel && h.id === sel.id ? ' selected' : ''}>${esc(h.name)}</option>`).join('')}</select></div>
  <div class="scroll"><div style="display:flex;gap:3px;margin-bottom:4px">${monthsRow}</div><div class="heat">${heat}</div></div>
  ${sel ? `<div class="grid g4" style="margin-top:16px"><div><div class="lab">Current streak</div><div class="big">${habitStreak(sel.id)}</div></div><div><div class="lab">Last 30 days</div><div class="big">${pct(habitRate([sel.id]))}%</div></div><div><div class="lab">Days in 2027</div><div class="big">${habitCount(sel.id)}</div></div><div><div class="lab">Linked goal</div><div style="margin-top:6px">${sel.goal ? chip(sel.goal) : '—'}</div></div></div>` : ''}</div>`;
}

/* ---------- PLANNER ---------- */
function renderPlanner() {
  const v = UI.pview;
  const seg = `<div class="seg" role="group" aria-label="Planner view">${[['year', 'Year'], ['cycle', '12-week'], ['month', 'Month'], ['week', 'Week']].map(([k, l]) => `<button data-a="pview" data-k="${k}" aria-pressed="${v === k}">${l}</button>`).join('')}</div>`;
  let body = '';
  const cycCols = ['var(--mari)', 'var(--sage)', 'var(--lilac)', 'var(--rose)'];
  if (v === 'year') {
    const M = get('miles');
    body = `<div class="cyc">${D.CYCLES.map((c, k) => `<div style="background:color-mix(in srgb,${cycCols[k]} 22%,var(--card))"><div class="lab">Cycle ${c.n} · ${fmtS(pd(c.start))}</div><b style="font:700 16px var(--ui)">${esc(c.name)}</b><div class="note">${esc(c.line)}</div></div>`).join('')}</div>
    <div class="months">${MONL.map((mn, m) => { const ms = M[m + 1] || []; const c = Math.min(3, Math.floor(wkIndex(new Date(2027, m, 15)) / 13)); const trip = [[2, 3], [5, 6], [8, 9], [11]].findIndex((a) => a.includes(m)); const dn = ms.filter((x) => x.done).length; return `<div class="mon"><h3>${mn}<span class="chip">C${c + 1}</span></h3><div class="row" style="gap:8px;margin:8px 0">${bar(ms.length ? dn / ms.length : 0, cycCols[c])}<span class="lab">${dn}/${ms.length}</span></div>${ms.map((x, k) => `<div class="ms${x.done ? ' done' : ''}"><input type="checkbox" class="ck" data-a="mile" data-m="${m + 1}" data-i="${k}" ${x.done ? 'checked' : ''} aria-label="${esc(x.t)}"><span data-a="editMile" data-m="${m + 1}" data-i="${k}" style="cursor:pointer">${esc(x.t)}</span></div>`).join('')}<div class="row" style="justify-content:space-between;margin-top:6px"><button class="btn sm ghost" data-a="addMile" data-m="${m + 1}">${ICON.plus} Milestone</button><button class="btn sm ghost" data-a="toMonth" data-m="${m}">Open</button></div>${trip >= 0 && [2, 5, 8, 11].includes(m) ? `<div class="chip" style="margin-top:6px;background:var(--blush);color:var(--ink)">Week 13 · ${esc(D.CYCLES[trip].trip)}</div>` : ''}</div>`; }).join('')}</div>`;
  } else if (v === 'cycle') {
    const c = UI.pCycle, C = D.CYCLES[c], cur = info(today()).wi;
    body = `<div class="row" style="justify-content:space-between;flex-wrap:wrap;margin-bottom:14px"><div class="seg" role="group" aria-label="Cycle">${D.CYCLES.map((x, k) => `<button data-a="pCycle" data-k="${k}" aria-pressed="${c === k}">Cycle ${x.n}</button>`).join('')}</div><div><span class="lab">${fmtS(pd(C.start))} – ${fmtS(addD(pd(C.start), 90))}</span></div></div>
    <div class="card" style="margin-bottom:14px;background:color-mix(in srgb,${cycCols[c]} 18%,var(--card))"><h3 style="font-size:32px">${esc(C.name)}</h3><p style="margin:4px 0 0">${esc(C.line)} · GATE about ${D.GATEHRS[c]} h a week · Week 13 is for review and ${esc(C.trip.toLowerCase())}.</p></div>
    ${Array.from({ length: 13 }, (_, w) => { const wi = c * 13 + w, wc = weekContent(wi), sc = weekScore(wi); return `<button class="wk${wi === cur ? ' cur' : ''}" data-a="toWeek" data-w="${wi}"><div><b>W${w + 1}</b><div class="note">${fmtS(weekStart(wi))}</div></div><div>${w === 12 ? '<b>Review + trip week</b>' : esc(wc.emb)}</div><div class="x note">${w === 12 ? '' : 'GATE: ' + esc(wc.gate)}</div><div class="x note">${w === 12 ? '' : 'Deep-dive: ' + esc(wc.deep)}</div><div class="x">${sc.started ? `${bar(sc.score, sc.score >= 0.85 ? 'var(--sage)' : 'var(--mari)')}<span class="lab">${pct(sc.score)}%</span>` : '<span class="lab">upcoming</span>'}</div></button>`; }).join('')}`;
  } else if (v === 'month') {
    const m = UI.pMonth, first = new Date(2027, m, 1), off = (first.getDay() + 6) % 7, nd = new Date(2027, m + 1, 0).getDate(), t = ymd(today());
    const ms = get('miles')[m + 1] || [];
    let cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => `<div class="dh">${x}</div>`).join('');
    for (let k = 0; k < off; k++) cells += '<div></div>';
    for (let dd = 1; dd <= nd; dd++) { const ds = `2027-${pad(m + 1)}-${pad(dd)}`, p = dayPct(ds), wk = info(pd(ds)); cells += `<button class="${ds === t ? 't' : ''}" data-a="toDay" data-ds="${ds}" aria-label="${fmtD(pd(ds))}, ${pct(p)}% done" style="${wk.wk === 12 ? 'background:color-mix(in srgb,var(--blush) 50%,var(--card))' : ''}"><span>${dd}</span><span class="fill"><i style="width:${pct(p)}%"></i></span></button>`; }
    body = `<div class="row" style="justify-content:space-between;margin-bottom:14px"><button class="ib" data-a="pMonth" data-d="-1" aria-label="Previous month" ${m === 0 ? 'disabled' : ''}>${ICON.left}</button><h3 style="font-size:32px">${MONL[m]} 2027</h3><button class="ib" data-a="pMonth" data-d="1" aria-label="Next month" ${m === 11 ? 'disabled' : ''}>${ICON.right}</button></div>
    <div class="layoutT"><div class="card"><div class="cal">${cells}</div><p class="note" style="margin:10px 0 0">Tap a day to open it. Pink days are Week 13 (review and trips).</p></div><div class="card"><h3>Milestones</h3>${ms.map((x, k) => `<div class="ms${x.done ? ' done' : ''}"><input type="checkbox" class="ck" data-a="mile" data-m="${m + 1}" data-i="${k}" ${x.done ? 'checked' : ''} aria-label="${esc(x.t)}"><span data-a="editMile" data-m="${m + 1}" data-i="${k}" style="cursor:pointer">${esc(x.t)}</span></div>${x.goal ? `<div style="margin:-4px 0 6px 38px">${chip(x.goal)}</div>` : ''}`).join('') || '<p class="empty">No milestones yet.</p>'}<button class="btn sm ghost" data-a="addMile" data-m="${m + 1}">${ICON.plus} Milestone</button></div></div>`;
  } else {
    const wi = UI.pWeek, ws = weekStart(wi), acts = weekActions(wi), dn = weekDone(wi), sc = weekScore(wi), wc = weekContent(wi);
    const lbl = wi < 0 ? 'Week 0 · soft launch' : wi >= 52 ? '2028' : `Cycle ${Math.floor(wi / 13) + 1} · week ${wi % 13 + 1}${wi % 13 === 12 ? ' (review)' : ''}`;
    body = `<div class="row" style="justify-content:space-between;margin-bottom:14px"><button class="ib" data-a="pWeek" data-d="-1" aria-label="Previous week">${ICON.left}</button><div style="text-align:center"><div class="lab">${esc(lbl)}</div><h3 style="font-size:28px">${fmtS(ws)} – ${fmtS(addD(ws, 6))}</h3></div><button class="ib" data-a="pWeek" data-d="1" aria-label="Next week">${ICON.right}</button></div>
    <div class="layoutT"><div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3>Weekly actions</h3><span class="chip" style="background:var(--lime);color:var(--limeink)">${pct(sc.a)}% done</span></div>
      ${acts.map((a) => `<div class="wa"><input type="checkbox" class="ck" data-a="wact" data-w="${wi}" data-k="${esc(a.id)}" ${dn[a.id] ? 'checked' : ''} aria-label="${esc(a.t)}"><span data-a="editWact" data-w="${wi}" data-k="${esc(a.id)}" style="cursor:pointer${dn[a.id] ? ';text-decoration:line-through;color:var(--mut)' : ''}">${esc(a.t)}<br>${a.goal ? chip(a.goal) : ''}</span><button class="x" data-a="delWact" data-w="${wi}" data-k="${esc(a.id)}" aria-label="Remove action">${ICON.x}</button></div>`).join('')}
      <div class="row" style="margin-top:10px;flex-wrap:wrap"><input type="text" id="newWact" placeholder="Add a weekly action" aria-label="New weekly action" style="flex:1;min-width:180px"><button class="btn sm lime" data-a="addWact" data-w="${wi}">${ICON.plus} Add</button><button class="btn sm ghost" data-a="resetWeek" data-w="${wi}">Reset to plan</button></div></div>
    <div class="grid" style="gap:16px"><div class="card row" style="gap:16px">${ring(sc.score, sc.score >= 0.85 ? 'var(--sage)' : 'var(--mari)', 84)}<div><div class="lab">Execution score</div><div class="note">Average of weekly actions (${pct(sc.a)}%) and daily tasks so far (${pct(sc.daily)}%). 85% is a win.</div></div></div>
    <div class="card" style="background:var(--lilac2)"><h3>Daily topics</h3>${weekTopicsHTML(wc)}</div></div></div>
    <div class="wdays sec">${Array.from({ length: 7 }, (_, k) => { const d = addD(ws, k), ds = ymd(d), p = dayPct(ds); return `<button class="wday" data-a="toDay" data-ds="${ds}" style="${ds === ymd(today()) ? 'border:2px solid var(--terra)' : ''}"><div class="lab">${DOW[d.getDay()]} ${d.getDate()}</div>${ring(p, 'var(--sage)', 48)}<div class="note" style="margin-top:4px">${esc(D.GYM[d.getDay()].split(':')[0])}</div></button>`; }).join('')}</div>`;
  }
  $('#planner').innerHTML = secHead('Planner', 'Year, 12-week cycles, months and weeks. Everything links to your goals.', ART.cal(), seg) + body;
  animate($('#planner'));
}

/* ---------- PROGRESS ---------- */
function radarSVG() {
  const wh = get('wheel'), A = D.AREAS, n = A.length, cx = 200, cy = 190, R = 140;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + R * v / 10 * Math.cos(a), cy + R * v / 10 * Math.sin(a)]; };
  const poly = (k) => A.map((a, i) => pt(i, (wh[a.id] || [5, 8])[k]).map((z) => z.toFixed(1)).join(',')).join(' ');
  let s = `<svg viewBox="-30 0 460 390" class="chart" role="img" aria-label="Radar of Wheel of Life now versus target">`;
  for (let k = 2; k <= 10; k += 2) s += `<polygon points="${A.map((_, i) => pt(i, k).join(',')).join(' ')}" fill="none" stroke="var(--line)"/>`;
  s += `<polygon points="${poly(1)}" fill="none" stroke="var(--terra)" stroke-width="2.5" stroke-dasharray="6 5"/><polygon points="${poly(0)}" fill="color-mix(in srgb,var(--lilac) 22%,transparent)" stroke="var(--lilac)" stroke-width="2.5"/>`;
  A.forEach((a, i) => { const [x, y] = pt(i, 11.6); s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="Space Grotesk" font-size="15" fill="var(--ink)">${esc(a.short)}</text>`; });
  return s + '</svg>';
}
function lineSVG(vals, labels, c, fmt = (v) => v) {
  if (vals.length < 2) return '<p class="empty">Log a few entries to see the trend.</p>';
  const mn = Math.min(...vals), mx = Math.max(...vals), r = mx - mn || 1, Wd = 400, H = 150;
  const x = (i) => 30 + i / (vals.length - 1) * (Wd - 50), y = (v) => 20 + (1 - (v - mn) / r) * (H - 50);
  return `<svg viewBox="0 0 ${Wd} ${H}" class="chart" role="img" aria-label="Trend line"><polyline points="${vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${vals.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4.5" fill="${c}" stroke="var(--card)" stroke-width="2"><title>${esc(labels[i])}: ${esc(fmt(v))}</title></circle>`).join('')}<text x="30" y="${H - 8}" font-family="Space Grotesk" font-size="13" fill="var(--mut)">${esc(labels[0])}</text><text x="${Wd - 20}" y="${H - 8}" text-anchor="end" font-family="Space Grotesk" font-size="13" fill="var(--mut)">${esc(labels[labels.length - 1])}</text><text x="${Wd - 20}" y="14" text-anchor="end" font-family="Space Grotesk" font-size="13" fill="var(--ink)">${esc(fmt(vals[vals.length - 1]))}</text></svg>`;
}
function renderProgress() {
  const t = today(), i = info(t), c = UI.prCycle, xp = calcXP(), L = level(xp), H = get('habits');
  const weeks = Array.from({ length: 13 }, (_, w) => { const wi = c * 13 + w; return { wi, ...weekScore(wi) }; });
  const started = weeks.filter((w) => w.started), cyc = started.length ? started.reduce((s, w) => s + w.score, 0) / started.length : 0;
  let total = 0; for (const k in S) if (k.startsWith('m-')) for (const ds in S[k].days) { const x = S[k].days[ds]; total += Object.values(x.done).filter(Boolean).length + x.custom.filter((z) => z.done).length; }
  const best = H.reduce((m, h) => Math.max(m, habitStreak(h.id)), 0);
  const last28 = Array.from({ length: 28 }, (_, k) => addD(t, k - 27));
  const prios = get('prios'), gs = get('goals');
  const groups = [...prios.map((p, k) => [`${k + 1}. ${p.title}`, gs.filter((g) => g.prio === p.id)]), ['Supporting goals', gs.filter((g) => !g.prio)]];
  const wg = goal('g-weight').w, sl = goal('g-sleep').w, slk = Object.keys(sl.log).sort().slice(-21);
  const scw = i.phase === 'w0' ? weekScore(-1) : weekScore(i.wi);
  $('#progress').innerHTML = secHead('Progress', 'The 12-Week Year measures what you did, not only what you got. 85% execution is a winning week.', ART.peak()) + `
  <div class="grid g4"><div class="card stat"><div class="lab">Cycle ${c + 1} execution</div><div class="big" style="color:${cyc >= 0.85 ? 'var(--ok)' : 'var(--ink)'}">${started.length ? pct(cyc) + '%' : '—'}</div><div class="note">${started.length ? started.length + ' weeks counted' : i.phase === 'w0' ? `Week 0 so far: ${pct(scw.score)}%` : 'Not started'}</div></div>
  <div class="card stat"><div class="lab">Level ${L.n} · ${L.name}</div><div class="big">${xp.toLocaleString('en-IN')}</div><div class="note">XP earned</div></div>
  <div class="card stat"><div class="lab">Best current streak</div><div class="big">${best}<span style="font-size:16px;color:var(--mut)"> days</span></div></div>
  <div class="card stat"><div class="lab">Tasks completed</div><div class="big">${total}</div></div></div>
  <div class="card sec"><div class="row" style="justify-content:space-between;flex-wrap:wrap;margin-bottom:14px"><h3>Weekly execution score</h3><div class="seg" role="group" aria-label="Cycle">${D.CYCLES.map((x, k) => `<button data-a="prCycle" data-k="${k}" aria-pressed="${c === k}">C${x.n}</button>`).join('')}</div></div>
    <div style="position:relative;height:200px;display:flex;align-items:flex-end;gap:6px;padding-top:10px;border-bottom:1px solid var(--line)"><div style="position:absolute;left:0;right:0;bottom:85%;border-top:1.5px dashed var(--mut)"><span class="lab" style="position:absolute;right:0;top:-18px">85% target</span></div>${weeks.map((w, k) => `<div title="Week ${k + 1}: ${pct(w.score)}%" style="flex:1;height:${w.started ? Math.max(2, pct(w.score)) : 2}%;border-radius:8px 8px 2px 2px;background:${!w.started ? 'var(--card2)' : w.score >= 0.85 ? 'var(--sage)' : 'var(--mari)'};transition:height .8s"></div>`).join('')}</div>
    <div style="display:flex;gap:6px;margin-top:6px">${weeks.map((_, k) => `<span class="lab" style="flex:1;text-align:center;font-size:11px">${k === 12 ? 'R' : k + 1}</span>`).join('')}</div></div>
  <div class="grid g2 sec"><div class="card"><h3>Daily completion · last 28 days</h3><div style="height:140px;display:flex;align-items:flex-end;gap:3px;margin-top:14px">${last28.map((d) => { const p = dayPct(ymd(d)); return `<div title="${fmtS(d)}: ${pct(p)}%" style="flex:1;height:${Math.max(3, pct(p))}%;border-radius:4px;background:${p >= 0.85 ? 'var(--sage)' : p > 0 ? 'var(--mari)' : 'var(--card2)'}"></div>`; }).join('')}</div><div class="row" style="justify-content:space-between"><span class="lab">${fmtS(last28[0])}</span><span class="lab">Today</span></div></div>
    <div class="card"><h3>Habit consistency · 30 days</h3><div style="margin-top:12px">${H.map((h) => { const r = habitRate([h.id]); return `<div class="hb"><span>${esc(h.name)}</span>${bar(r, 'var(--sage)')}<span class="lab">${pct(r)}%</span></div>`; }).join('')}</div></div></div>
  <div class="grid g2 sec"><div class="card"><h3>Wheel: now vs target</h3><div class="row" style="gap:16px;font-size:13px;margin:8px 0"><span class="row" style="gap:6px"><i style="width:16px;border-top:3px solid var(--lilac)"></i>Now</span><span class="row" style="gap:6px"><i style="width:16px;border-top:3px dashed var(--terra)"></i>Target</span></div>${radarSVG()}</div>
    <div class="card"><h3>Goals</h3>${groups.map(([n, list]) => list.length ? `<div style="margin-top:14px"><div class="lab" style="margin-bottom:6px">${esc(n)}</div>${list.map((g) => `<div class="hb"><span>${esc(shortTitle(g.title))}</span>${bar(goalProg(g), (AREA[g.area] || AREA.mind).c)}<span class="lab">${pct(goalProg(g))}%</span></div>`).join('')}</div>` : '').join('')}</div></div>
  <div class="grid g2 sec"><div class="card"><h3>Weight trend</h3>${wg.logs.length ? lineSVG(wg.logs.map((l) => l.v), wg.logs.map((l) => fmtS(pd(l.d))), 'var(--sage)', (v) => v + ' kg') : '<p class="empty">Log your weight in Goals → Body & health.</p>'}</div>
    <div class="card"><h3>Bedtime trend</h3>${slk.length ? lineSVG(slk.map((k) => -norm(toMin(sl.log[k]))), slk.map((k) => fmtS(pd(k))), 'var(--lilac)', (v) => fromMin(-v)) + '<p class="note" style="margin:0">Higher means earlier.</p>' : '<p class="empty">Log bedtimes in Goals → Reset sleep.</p>'}</div></div>`;
  animate($('#progress'));
}

/* ---------- REFLECT ---------- */
function renderReflect() {
  const R = get('reviews'), wi = UI.rWeek, rv = R.w[wi] || {}, sc = weekScore(wi), c = UI.rCycle, cv = R.c[c] || {}, prios = get('prios');
  const ws = weekStart(wi);
  const pastW = Object.keys(R.w).filter((k) => R.w[k].saved).map(Number).sort((a, b) => b - a), pastC = Object.keys(R.c).filter((k) => R.c[k].saved).map(Number).sort((a, b) => a - b);
  $('#reflect').innerHTML = secHead('Reflect', 'A short weekly review keeps the year honest. A deeper one closes each 12-week cycle.', ART.diya()) + `
  <div class="layoutT"><div class="card rv"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><div class="row"><button class="ib" data-a="rWeek" data-d="-1" aria-label="Previous week">${ICON.left}</button><div><div class="lab">${wi < 0 ? 'Week 0' : 'Cycle ' + (Math.floor(wi / 13) + 1) + ' · week ' + (wi % 13 + 1)}</div><h3>Weekly review</h3><div class="note">${fmtS(ws)} – ${fmtS(addD(ws, 6))}</div></div><button class="ib" data-a="rWeek" data-d="1" aria-label="Next week">${ICON.right}</button></div>${ring(sc.score, sc.score >= 0.85 ? 'var(--sage)' : 'var(--mari)', 64)}</div>
    ${[['wins', 'What went well? (wins, however small)'], ['block', 'What got in the way?'], ['lesson', 'What did I learn about myself?'], ['grat', 'Grateful for…'], ['focus', 'My one focus for next week']].map(([k, l]) => `<label class="lab">${l}<textarea data-c="rv" data-k="${k}" rows="2">${esc(rv[k] || '')}</textarea></label>`).join('')}
    <div><div class="lab">Energy this week</div><div class="mood" style="margin-top:6px">${[1, 2, 3, 4, 5].map((k) => `<button data-a="rvEnergy" data-i="${k}" aria-pressed="${rv.energy === k}" aria-label="Energy ${k} of 5">${face(k - 1, rv.energy === k)}</button>`).join('')}</div></div>
    <div class="row"><button class="btn pri" data-a="saveRv">${R.w[wi] && R.w[wi].saved ? 'Update review' : 'Save review (+50 XP)'}</button><span class="note" id="rvMsg">${R.w[wi] && R.w[wi].saved ? 'Saved.' : ''}</span></div></div>
  <div class="grid" style="gap:16px"><div class="prompt"><b>Questions to sit with</b><ul style="margin:8px 0 0;padding-left:18px;font-size:15px"><li>Where did I choose comfort over growth this week?</li><li>Which low-energy version saved a streak?</li><li>What would 85% look like next week?</li><li>Did I create more than I consumed?</li></ul></div>
    <div class="card"><h3>Past weekly reviews</h3>${pastW.length ? pastW.slice(0, 12).map((w) => { const r = R.w[w]; return `<details class="past"><summary>${w < 0 ? 'Week 0' : 'C' + (Math.floor(w / 13) + 1) + ' W' + (w % 13 + 1)} · ${fmtS(weekStart(w))}</summary><div class="note" style="margin-top:8px">${r.wins ? `<p><b>Wins:</b> ${esc(r.wins)}</p>` : ''}${r.lesson ? `<p><b>Lesson:</b> ${esc(r.lesson)}</p>` : ''}${r.focus ? `<p><b>Focus:</b> ${esc(r.focus)}</p>` : ''}</div></details>`; }).join('') : '<p class="empty">Your first review will appear here.</p>'}</div></div></div>
  <div class="card sec rv"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><div><h3 style="font-size:30px">12-week review</h3><p class="note" style="margin:2px 0 0">Do this in Week 13, before your trip.</p></div><div class="seg" role="group" aria-label="Cycle">${D.CYCLES.map((x, k) => `<button data-a="rCycle" data-k="${k}" aria-pressed="${c === k}">Cycle ${x.n}</button>`).join('')}</div></div>
    <div class="grid g3">${prios.map((p, k) => `<div style="padding:14px;border-radius:16px;background:var(--card2)"><label class="lab" for="pr${k}">${esc(p.title)}: <b id="prv${k}">${(cv.rate || [])[k] || 5}</b>/10</label><input type="range" id="pr${k}" min="1" max="10" step="1" value="${(cv.rate || [])[k] || 5}" data-c="cvRate" data-i="${k}"></div>`).join('')}</div>
    <div class="grid g3">${[['keep', 'Keep doing'], ['stop', 'Stop doing'], ['start', 'Start doing']].map(([k, l]) => `<label class="lab">${l}<textarea data-c="cv" data-k="${k}" rows="3">${esc(cv[k] || '')}</textarea></label>`).join('')}</div>
    <label class="lab">Biggest win of this cycle<textarea data-c="cv" data-k="win" rows="2">${esc(cv.win || '')}</textarea></label>
    <div class="row" style="flex-wrap:wrap"><button class="btn pri" data-a="saveCv">${cv.saved ? 'Update 12-week review' : 'Save 12-week review (+150 XP)'}</button><a class="btn" href="#overview" data-a="toWheel">Re-score my wheel</a><span class="note">${pastC.length ? 'Done: ' + pastC.map((x) => 'Cycle ' + (x + 1)).join(', ') : ''}</span></div></div>`;
}

/* ---------- routing ---------- */
const TABS = [['overview', 'Overview'], ['goals', 'My goals'], ['planner', 'Planner'], ['today', 'Today'], ['habits', 'Habits'], ['progress', 'Progress'], ['reflect', 'Reflect']];
const RENDER = { overview: renderOverview, goals: renderGoals, planner: renderPlanner, today: renderToday, habits: renderHabits, progress: renderProgress, reflect: renderReflect };
function render() {
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<a href="#${k}" ${UI.tab === k ? 'aria-current="page"' : ''}>${ICON[k]}<span>${l}</span></a>`).join('');
  $$('section[data-tab]').forEach((s) => s.classList.toggle('on', s.dataset.tab === UI.tab));
  try { RENDER[UI.tab](); } catch (e) { console.error(e); $('#' + UI.tab).innerHTML = `<p class="empty">Something went wrong drawing this tab: ${esc(e.message)}</p>`; }
}
function route() {
  const h = (location.hash || '').slice(1);
  const tab = TABS.find(([k]) => k === h) ? h : (h === 'wheel' ? 'overview' : UI.tab);
  const changed = tab !== UI.tab;
  UI.tab = tab;
  render();
  if (h === 'wheel') setTimeout(() => $('#wheel')?.scrollIntoView({ behavior: 'smooth' }), 60);
  else if (changed) window.scrollTo({ top: 0 });
}
