/* MyPuppy app. Tame the gremlins: short training rounds, a living puppy at home, progress saved to the account.
   Content lives in content.js, artwork in /assets/art.js, looks in app.css. No build step. */
(function () {
'use strict';
const C = window.CONTENT, A = window.Art, I = A.icons, CFG = window.MYPUPPY_CONFIG || {};
const G = Object.fromEntries(C.gremlins.map(g => [g.id, g])), IDS = C.gremlins.map(g => g.id);
const KEY = 'mypuppy-v1', AFFKEY = 'mypuppy-aff', FREE_DAYS = 3, REST_AFTER = 3;
const LADDER = [5, 10, 20, 30, 45, 60, 120, 300, 600, 1200];
const app = document.getElementById('app'), live = document.getElementById('live');

/* ---------- small helpers ---------- */
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => iso(new Date());
const plus = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const gapDays = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const tell = t => { live.textContent = t; };
const calmMotion = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const span = s => s < 60 ? s + ' sec' : s % 60 ? Math.floor(s / 60) + ' min ' + s % 60 : s / 60 + ' min';
function toast(t) { const o = document.querySelector('.toast'); if (o) o.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 2800); }

/* ---------- state ---------- */
const blank = () => ({ v: 2, rev: 0, uid: null, profile: null, first: null, active: null, g: {}, sk: {}, days: [], rounds: {}, pot: { next: 0, last: 0, adj: 0 }, q: {}, title: 0, sound: true, photo: null, unlocked: false });
/* accounts from the earlier 90-day version: keep the puppy, start the gremlins fresh, and keep the old data untouched inside "old" */
function migrate(s) {
  if (!s || s.v === 2) return s ? Object.assign(blank(), s) : null;
  if (!s.profile) return null;
  const n = blank(), p = s.profile, map = { biting: 'shark', potty: 'puddle', crying: 'howler', crate: 'escape', chewing: 'sock', jumping: 'kanga' };
  n.profile = { name: String(p.name || 'Puppy').slice(0, 14), age: +p.age || 11, set: p.start || today(), coat: 'golden', ears: 'floppy' };
  n.active = (p.concerns || []).map(c => map[c]).find(Boolean) || 'shark';
  n.unlocked = !!s.unlocked; n.rev = (s.rev || 0) + 1; const old = Object.assign({}, s); delete old.photos; n.old = old;
  return n;
}
let mem = null;
function load() { try { return migrate(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return mem; } }
let S = load() || blank();
function save() { S.rev = (S.rev || 0) + 1; mem = S; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} pushCloud(); }

const nm = () => S.profile ? S.profile.name : 'your puppy';
const N = () => esc(nm()), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fill = (t, x) => esc(t.replace(/\{N\}/g, cap(nm())).replace(/\{n\}/g, nm()).replace(/\{g\}/g, x ?? ''));
const plain = t => t.replace(/\{N\}/g, cap(nm())).replace(/\{n\}/g, nm());
const g = id => S.g[id] || (S.g[id] = { pts: 0, ease: 0, best: 0, step: 0, log: {} });
const day = (id, d) => { const l = g(id).log; return l[d || today()] || (l[d || today()] = {}); };
const seen = (id, d) => (S.g[id] && S.g[id].log[d]) || {};
const pct = id => S.g[id] ? S.g[id].pts : 0;
const level = id => Math.min(3, Math.floor(pct(id) / 25));
const mood = id => { const p = pct(id); return p >= 100 ? 'asleep' : p >= 60 ? 'calm' : p >= 25 ? 'grumpy' : 'wild'; };
const tamed = () => IDS.filter(i => pct(i) >= 100);
const ageNow = () => S.profile ? S.profile.age + Math.max(0, Math.floor(gapDays(S.profile.set || today(), today()) / 7)) : 11;
const pupLook = o => A.puppy(Object.assign({ coat: S.profile && S.profile.coat, ears: S.profile && S.profile.ears, tamed: tamed().length }, o));
const roundsToday = () => S.rounds[today()] || 0;
/* free: 3 training days with the first gremlin */
const paused = () => !S.unlocked && S.days.length >= FREE_DAYS && !S.days.includes(today());
const openG = id => S.unlocked || (!paused() && (!S.first || S.first === id));
const openS = id => S.unlocked || (!paused() && id === 'name');
function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); } S.rounds = { [t]: roundsToday() + 1 }; }
/* The meter moves once a day, more for a good day. About a month of practice tames a gremlin. */
function award(id, q) {
  if (!S.first) S.first = id;
  const G_ = g(id), l = day(id), p = q >= .8 ? 4 : q >= .5 ? 3 : 2, was = level(id), full = G_.pts >= 100;
  if (p > (l.p || 0)) { G_.pts = Math.min(100, G_.pts + p - (l.p || 0)); l.p = p; }
  l.n = (l.n || 0) + 1; markDay();
  return { up: level(id) > was, tamed: !full && G_.pts >= 100 };
}
function quote(list) { const a = C.quotes[list]; if (S.q[list] === undefined) S.q[list] = Math.floor(Math.random() * a.length); S.q[list] = (S.q[list] + 1) % a.length; return a[S.q[list]]; }
const says = k => { const a = C.says[k]; return plain(a[Math.floor(Math.random() * a.length)]); };

/* ---------- sound ---------- */
let ac;
function beep(f, d = .12, type = 'triangle', v = .16, at = 0) { if (!S.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {} }
const chime = () => [523, 659, 784].forEach((f, i) => beep(f, i === 2 ? .3 : .14, 'triangle', .16, i * .13));
const yip = () => { beep(620, .08, 'square', .05); beep(880, .1, 'square', .05, .08); };
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const track = e => { try { window.mypuppyTrack && window.mypuppyTrack(e); } catch (x) {} };

/* ---------- accounts and cloud save (Supabase) ---------- */
const cloud = CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey) : null;
let user = null, pushT = null, note = '', profAff = null, profSrc = null;
/* Affiliate: visitors arrive as trymypuppy.com/?a=<id>. Kept on the account and added to checkout so the affiliate is credited on any device. */
const affOk = v => /^[A-Za-z0-9_-]{1,40}$/.test(v || ''), srcOk = v => /^[a-z0-9_.-]{1,60}$/.test(v || '');
const aff = (() => { try { const q = new URLSearchParams(location.search), v = q.get('a') || q.get('affiliate_id'); if (affOk(v)) localStorage.setItem(AFFKEY, v); } catch (e) {} try { const v = localStorage.getItem(AFFKEY); return affOk(v) ? v : null; } catch (e) { return null; } })();
const readSrc = () => { try { const v = localStorage.getItem('mypuppy-src'); return srcOk(v) ? v : null; } catch (e) { return null; } };
const fail = e => console.error(e);
function saveAff() {
  if (!cloud || !user) return;
  const up = {}, s = readSrc();
  if (!profAff && aff) up.affiliate_id = profAff = aff;
  if (!profSrc && s) up.source = profSrc = s;
  if (Object.keys(up).length) cloud.from('profiles').update(up).eq('id', user.id).then(r => { if (r && r.error) fail(r.error); }, fail);
}
function pushCloud() { if (!cloud || !user || !S.profile) return; clearTimeout(pushT); pushT = setTimeout(flush, 700); }
function flush() {
  clearTimeout(pushT); pushT = null;
  if (!cloud || !user || !S.profile) return;
  const state = Object.assign({}, S), photos = S.photo ? { card: S.photo } : {}; delete state.unlocked; delete state.photo;
  cloud.from('profiles').update({ state, photos, puppy_name: S.profile.name, cur_day: Math.max(1, S.days.length), last_active: S.days[S.days.length - 1] || today(), updated_at: new Date().toISOString() }).eq('id', user.id).then(r => { if (r && r.error) fail(r.error); }, fail);
}
async function pull(fresh) {
  if (!cloud || !user) return;
  try {
    const { data, error } = await cloud.from('profiles').select('state,photos,unlocked,affiliate_id,source').eq('id', user.id).single();
    if (error || !data) return;
    profAff = affOk(data.affiliate_id) ? data.affiliate_id : null; profSrc = srcOk(data.source) ? data.source : null; saveAff();
    const theirs = migrate(data.state), mine = S.profile && (fresh || (S.uid === user.id && (S.rev || 0) > ((data.state || {}).rev || 0)));
    if (theirs && theirs.profile && !mine) { S = theirs; const ph = data.photos || {}; S.photo = typeof ph.card === 'string' ? ph.card : null; }
    S.uid = user.id; S.unlocked = !!data.unlocked; save();
  } catch (e) { fail(e); }
}
async function access(quiet) {
  if (!cloud || !user) return;
  try { await cloud.rpc('claim_purchase'); } catch (e) {}
  const was = S.unlocked;
  try { const { data } = await cloud.from('profiles').select('unlocked').eq('id', user.id).single(); if (data) { S.unlocked = !!data.unlocked; save(); } } catch (e) {}
  if (S.unlocked && !was) { chime(); go('home'); toast('Everything is unlocked. Go get them!'); }
  else if (!quiet) toast(S.unlocked ? 'Everything is already unlocked' : 'No payment found yet for this email. It can take a minute.');
}
function buyLink() {
  const u = (CFG.gumroad || {}).pass || '', a = profAff || aff, s = profSrc || readSrc();
  return u + (u.includes('?') ? '&' : '?') + 'wanted=true' + (user && user.email ? '&email=' + encodeURIComponent(user.email) : '') + (a ? '&a=' + encodeURIComponent(a) : '') + (s ? '&utm_source=' + encodeURIComponent(s) : '');
}
const mailOk = v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);

/* ---------- navigation ---------- */
let V = 'pick', X = {}, D = null, R = null, timer = 0, draft = null, pupT = 0;
const TABS = ['home', 'grem', 'school', 'me'];
function stop() { clearInterval(timer); timer = 0; R = null; clearTimeout(pupT); }
function go(v, x, back) {
  stop(); V = v; X = x || {}; const o = document.querySelector('.toast'); if (o) o.remove();
  if (!back) try { history[TABS.includes(v) || v === 'pick' ? 'replaceState' : 'pushState']({ v, x: X }, ''); } catch (e) {}
  draw();
}
window.addEventListener('popstate', e => { const s = e.state; closeSheet(); if (s && s.v && !['play', 'count', 'quote', 'done', 'trip', 'calm', 'night'].includes(s.v)) go(s.v, s.x, true); else go(base(), {}, true); });
const base = () => S.profile && (!cloud || user) ? 'home' : 'pick';
function draw(keep) {
  const y = scrollY; app.innerHTML = VIEWS[V](X) + (TABS.includes(V) ? tabs() : '');
  if (keep) scrollTo(0, y); else { scrollTo(0, 0); const h = $('[tabindex="-1"]'); h && h.focus({ preventScroll: true }); }
  if (V === 'home') wakePup(); ticks();
}
const tabs = () => `<nav class="tabs" aria-label="Main">${[['home', 'Home', I.home], ['grem', 'Gremlins', I.grem], ['school', 'School', I.school], ['me', nm().length < 9 ? N() : 'My puppy', I.me]].map(t => `<button data-tab="${t[0]}" ${V === t[0] ? 'aria-current="page"' : ''}>${t[2]}${t[1]}</button>`).join('')}</nav>`;
const top_ = (back, right) => `<div class="top">${back ? `<button class="ico" data-back="${back}" aria-label="Back">${I.back}</button>` : `<span class="brand">${I.paw}MyPuppy</span>`}<span class="row" style="gap:8px">${right || ''}</span></div>`;
const snd = () => `<button class="ico" data-act="sound" aria-label="${S.sound ? 'Turn sound off' : 'Turn sound on'}">${S.sound ? I.on : I.off}</button>`;
const helpB = id => `<button class="btn c s" data-help="${id || ''}">Help me now</button>`;
const howList = (h, tap) => `<ul class="how">${h.map((t, i) => `<li>${tap ? [I.one, I.good, I.bad][i] : I.good}<span>${fill(t)}</span></li>`).join('')}</ul>`;
const subj = x => x.sk ? Object.assign({ skill: true, name: C.skills.find(k => k.id === x.sk).t, good: ['Yes!', 'Nailed it'], bad: ['Missed', 'Not this time'], unit: 'good reps', slip: 'miss', slips: 'misses', result: 'good reps from {n}', clean: 'Not one miss', idle: 'Say it once, then wait…', next: 'Treat, reset, go again.', cues: { good: ['idle', '{N} did it!'], bad: ['idle', '{N} got distracted'] } }, C.skills.find(k => k.id === x.sk)) : G[x.g];
const howOf = x => x.sk ? subj(x).how : G[x.g].levels[level(x.g)].how;
const tipsOf = x => x.sk ? ['Say the word once.', 'Treat within two seconds.', 'Move somewhere quieter if it’s hard.', 'End on an easy one.'] : G[x.g].levels[level(x.g)].tips;

/* ---------- screens ---------- */
const VIEWS = {
  /* first visit: pick the trouble */
  pick: () => `<section class="scr pad">${top_('', cloud && !user ? '<button class="btn g s" data-go="signin">Sign in</button>' : snd())}
    <div><h1 tabindex="-1">Who’s causing trouble today?</h1><p class="soft" style="margin-top:8px">Every puppy brings home a few gremlins. Pick one and tame it together, a few minutes a day.</p></div>
    <div class="picks">${C.gremlins.map(x => `<button class="pick" style="background:${x.color}" data-first="${x.id}">${A.gremlin(x.id, 'wild', '')}<b>${x.name}</b><span>${x.problem}</span></button>`).join('')}</div>
    <p class="soft sm">The gremlin is the habit. Your puppy is on your team.</p></section>`,

  who: () => {
    const d = draft, ed = X.edit;
    return `<section class="scr pad">${top_(ed ? 'me' : 'pick')}<h1 tabindex="-1">${ed ? 'Change your puppy' : 'Who’s on your team?'}</h1>
    <div class="mirror" id="mirror">${A.puppy({ coat: d.coat, ears: d.ears, cls: 'happy' })}</div>
    <label for="nm">Your puppy’s name<input id="nm" type="text" maxlength="14" autocomplete="off" autocapitalize="words" placeholder="Biscuit" value="${esc(d.name)}"></label>
    <fieldset class="chips six"><legend>Coat</legend>${Object.entries(A.COATS).map(([k, c]) => `<button type="button" class="sw" data-coat="${k}" aria-pressed="${d.coat === k}" aria-label="${c.n}" style="background:${k === 'patchy' ? 'linear-gradient(135deg,#FBF7EF 50%,#B87B4B 50%)' : c.b}"></button>`).join('')}</fieldset>
    <fieldset class="chips"><legend>Ears</legend>${[['floppy', 'Floppy'], ['pointy', 'Pointy']].map(e => `<button type="button" class="chip" data-ears="${e[0]}" aria-pressed="${d.ears === e[0]}">${e[1]}</button>`).join('')}</fieldset>
    <fieldset class="chips"><legend>Age</legend>${C.ages.map(a => `<button type="button" class="chip" data-age="${a[1]}" aria-pressed="${d.age === a[1]}">${a[0]}</button>`).join('')}</fieldset>
    <div class="end"><button class="btn" data-act="saveWho">${ed ? 'Save' : `Meet the ${G[S.active].name}`}</button></div></section>`;
  },

  /* a gremlin's own page */
  meet: x => {
    const s = subj(x), id = x.g, lv = id ? level(id) : 0, guest = cloud && !user, n = N();
    const eng = x.sk ? 'tap' : s.engine, first = id && !pct(id);
    const line = id ? (pct(id) >= 100 ? 'Zzz. I’m a good gremlin now. Zzz.' : pct(id) >= 60 ? plain('Fine. {N} wins most days. I respect it.') : pct(id) >= 25 ? plain('{N} keeps getting it right. Rude.') : plain(s.hello)) : '';
    let act = '';
    if (eng === 'tap') act = `<button class="btn y" data-start>${n} is here: start</button><button class="btn g" data-pretend>No puppy nearby? Try a pretend round</button>`;
    if (eng === 'calm') { const t = LADDER[g(id).step]; act = `<p class="soft" style="text-align:center">Today’s target: <b>${span(t)}</b> of calm${t < 120 ? ', three times' : ''}</p><button class="btn y" data-start>Start</button>`; }
    if (eng === 'night') { const h = new Date().getHours(), done = seen(id, today()).wake !== undefined; act = `<button class="btn ${h >= 12 || done ? 'y' : 'g'}" data-start>Start bedtime</button><button class="btn ${h < 12 && !done ? 'y' : 'g'}" data-go="wake">${done ? 'Change last night' : 'How was last night?'}</button>`; }
    if (eng === 'potty') act = `<button class="btn y" data-go="${S.pot.next ? 'potty' : 'pset'}">${S.pot.next ? 'Open the potty clock' : 'Start the potty clock'}</button>`;
    return `<section class="scr pad dark">${top_(x.sk ? 'school' : guest ? 'who' : 'grem', (id ? helpB(id) : '') + snd())}
    ${id ? `<p class="say">“${esc(line)}”</p><div class="stage sml" style="margin-top:-8px">${A.gremlin(id, mood(id), 'bob', s.name)}</div>` : `<div class="stage"><div style="width:190px">${pupLook({ cls: 'happy' })}</div></div>`}
    <div><h1 tabindex="-1" style="font-size:28px">${s.name}</h1><p class="soft">${id ? `${fill(s.rule)}` : fill(s.why)}</p></div>
    ${id && !first ? `<div><div class="row sm"><b>${pct(id)}% tamed</b><span class="soft">Level ${lv + 1}: ${s.levels[lv].t}</span></div><div class="bar" style="margin-top:8px"><i style="width:${pct(id)}%"></i></div></div>` : ''}
    ${howList(howOf(x), eng === 'tap')}
    ${s.need ? `<p class="soft sm">You’ll need: ${s.need.charAt(0).toLowerCase() + s.need.slice(1)}.${s.guide ? ` <a href="${s.guide}" target="_blank" rel="noopener">Read the full guide</a>` : ''}</p>` : ''}
    <div class="end">${act}</div></section>`;
  },

  /* a thought before every round */
  quote: x => `<section class="scr pad dark">${top_('meet', snd())}<div class="quote">${pupLook({ cls: 'happy', mouth: 'closed' })}<blockquote tabindex="-1">${fill(x.text)}</blockquote></div><div class="end"><button class="btn y" data-ready>${x.night ? 'Let’s settle down' : 'We’re ready'}</button></div></section>`,
  count: () => `<section class="scr pad dark"><div class="quote"><div class="count" id="cnt" aria-live="assertive">3</div><p class="big">Phone in one hand, ${X.g === 'shark' ? 'toy' : 'treats'} in the other</p></div></section>`,

  play: x => {
    const s = subj(x);
    return `<section class="scr pad dark play">${top_('meet', snd())}<h2 tabindex="-1" style="position:absolute;clip-path:inset(50%)">Round in progress</h2>
    <div class="hud"><div><b id="good">0</b><span>${s.unit}</span></div><div><b id="secs"></b><span>seconds left</span></div></div><div class="bar"><i id="tb"></i></div>
    <div class="stage" id="sk">${x.g ? A.gremlin(x.g, 'wild', 'bob') : `<div style="width:180px">${pupLook()}</div>`}</div>
    <div class="cue" id="cue">${cueArt('idle')}<p>${fill(s.idle)}</p></div>
    <div class="taps"><button class="tap a" id="tg">${s.good[0]}<small>${fill(s.good[1])}</small></button><button class="tap o" id="to">${s.bad[0]}<small>${fill(s.bad[1])}</small></button></div></section>`;
  },

  calm: x => `<section class="scr pad dark">${top_('meet', snd())}<h2 tabindex="-1" id="ct">Go ${R.go} of ${R.goes}</h2>
    <div class="ring">${ring()}<div class="in"><div id="sk">${A.gremlin('escape', 'smug', 'bob')}</div><b id="secs">${span(R.target)}</b><span class="soft" id="cs">of calm</span></div></div>
    <p class="big" id="cm" style="text-align:center">Treat in, ${N()} in, door closed. Then tap Start.</p>
    <div class="end" id="cb"><button class="btn y" data-calm="start">Start</button></div></section>`,

  pset: () => `<section class="scr pad" style="background:${G.puddle.color}">${top_('meet')}<div class="stage sml">${A.gremlin('puddle', 'smug', 'bob', 'Puddle Bandit')}</div>
    <h1 tabindex="-1">When did ${N()} last go?</h1><p>The potty clock counts down to the next trip, based on ${N()}’s age.</p>
    <div class="col">${[['Just now', 0], ['About 30 minutes ago', 30], ['About an hour ago', 60], ['Longer, or not sure', 999]].map(o => `<button class="chip" data-ago="${o[1]}">${o[0]}</button>`).join('')}</div></section>`,

  potty: () => {
    const l = seen('puddle', today()), guest = cloud && !user;
    return `<section class="scr pad dark">${top_(guest ? 'meet' : 'home', helpB('puddle') + snd())}
    <div class="ring">${ring()}<div class="in"><div>${A.gremlin('puddle', mood('puddle'), 'bob')}</div><b data-due></b><span class="soft" data-dueat></span></div></div>
    <h1 tabindex="-1" style="text-align:center;font-size:26px" data-duetitle>Next potty trip</h1>
    <div class="card row" style="text-align:center"><div style="flex:1"><b class="big">${l.out || 0}</b><br><span class="sm soft">outside today</span></div><div style="flex:1"><b class="big">${l.acc || 0}</b><br><span class="sm soft">accidents today</span></div></div>
    <p class="soft sm">Always go straight after sleep, food and play, whatever the clock says. Phones sleep too: for trips while this is closed, set an alarm for <b data-dueclock></b>.</p>
    <div class="end">${guest && (l.out || S.pot.next) ? `<button class="btn y" data-go="signup">Save ${N()}’s potty clock</button><button class="btn g" data-start>We’re going out now</button>` : `<button class="btn y" data-start>We’re going out now</button>`}<div class="two"><button class="btn g" data-act="accident">Accident</button><button class="btn g" data-go="pset">Reset clock</button></div></div></section>`;
  },
  trip: x => `<section class="scr pad dark">${top_('potty', snd())}<div class="ring" style="width:min(100%,230px)">${ring()}<div class="in"><b id="secs">3:00</b><span class="soft">stay quiet and still</span></div></div>
    <blockquote class="big" style="margin:0;text-align:center" tabindex="-1">${fill(x.text)}</blockquote>${howList(G.puddle.levels[level('puddle')].how)}
    <div class="end"><button class="btn y" data-went>${N()} went!</button><button class="btn g" data-act="nothing">Nothing happened</button></div></section>`,
  treat: () => `<section class="scr pad" style="background:var(--ball)"><div class="quote"><div style="height:220px;display:grid;place-items:center">${pupLook({ cls: 'happy hop' })}</div><h1 tabindex="-1" style="font-size:52px">Treat. Now!</h1><p class="big">Right there, on the spot, within 2 seconds.</p></div><div class="end"><button class="btn" data-act="treated">Done, treat given</button></div></section>`,

  night: () => {
    const st = G.howler.steps, i = R.i, s = st[i];
    return `<section class="scr pad night">${top_('meet', snd())}<div class="steps5">${st.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="stage">${A.gremlin('howler', ['wild', 'smug', 'grumpy', 'calm', 'calm'][i], 'bob', 'Midnight Howler')}</div>
    <div><p class="soft">Step ${i + 1} of ${st.length}</p><h1 tabindex="-1" style="margin:4px 0 10px">${s[0]}</h1><p style="font-size:18px">${fill(s[1])}</p></div>
    <div class="end"><button class="btn y" data-act="nextNight">${i === st.length - 1 ? `Goodnight, ${N()}` : 'Done'}</button></div></section>`;
  },
  sleepy: () => `<section class="scr pad night">${top_('home')}<div class="quote"><div class="stage sml">${A.gremlin('howler', 'asleep', '', 'Midnight Howler')}</div><h1 tabindex="-1">Goodnight, both of you.</h1><p style="font-size:18px">${fill(X.text)}</p><p class="soft">Tell me how it went in the morning. If ${N()} cries, open the app and tap Help me now. It stays dark.</p></div><div class="end">${cloud && !user ? `<button class="btn y" data-go="signup">Save tonight</button>` : `<button class="btn g" data-go="home">Close</button>`}</div></section>`,
  wake: () => `<section class="scr pad" style="background:${G.howler.color}">${top_('meet')}<div class="stage sml">${A.gremlin('howler', 'grumpy', 'bob', 'Midnight Howler')}</div><h1 tabindex="-1">How many times did ${N()} wake you?</h1><p>Quick toilet trips count. One is normal for a young puppy.</p><div class="feel five">${['0', '1', '2', '3', '4+'].map((t, i) => `<button class="chip" data-wake="${i}">${t}</button>`).join('')}</div></section>`,

  done: () => {
    const d = D, x = d.x, s = subj(x), id = x.g, guest = cloud && !user, rest = roundsToday() >= REST_AFTER && !d.pretend;
    const again = d.engine === 'tap' || d.engine === 'calm';
    const again1 = `<button class="btn ${guest || rest ? 'g' : 'y'}" data-start>${d.pretend ? `Another pretend round` : rest ? 'One more anyway' : d.q >= .8 ? `One more while ${N()}’s on a roll` : 'One more round'}</button>`;
    const leave = guest ? `<button class="btn y" data-go="signup">Save ${N()}’s ${d.pretend ? 'spot' : 'score'}</button>` : `<button class="btn ${again && !rest ? 'g' : 'y'}" data-go="home">Back to ${N()}</button>`;
    return `<section class="scr pad dark">${top_('', snd())}
    <div class="stage sml">${d.happy ? `<div style="width:172px">${pupLook({ cls: 'happy', mouth: d.engine === 'tap' && id === 'shark' ? 'toy' : 'smile' })}</div>` : id ? A.gremlin(id, d.face, 'bob', s.name) : `<div style="width:172px">${pupLook({ mouth: 'closed', cls: 'tilt' })}</div>`}</div>
    <p class="big" tabindex="-1" style="text-align:center">${fill(d.text)}</p>
    <div class="score"><b>${d.big}</b><span><b class="big" style="font-size:18px">${d.head}</b><br><span class="soft">${d.sub}</span></span></div>
    ${d.pretend ? `<p class="card lime sm"><b>That was a pretend puppy</b>, so it isn’t saved. ${N()}’s first real round is where it counts.</p>` : ''}
    ${d.tamed ? `<div class="card lime"><h2>You tamed the ${s.name}!</h2><p style="margin-top:6px">${N()} did the work and so did you. Its portrait is now on ${N()}’s wall. A quick round now and then keeps it asleep.</p></div>` : d.up ? `<div class="card lime"><h3>Level ${level(id) + 1}: ${s.levels[level(id)].t}</h3><p class="sm" style="margin-top:4px">The next round has a new step. ${N()} is ready for it.</p></div>` : ''}
    ${id && !d.pretend ? `<div class="card"><div class="row"><h3>${s.name}</h3><b>${pct(id)}% tamed</b></div><div class="meter"><i style="width:${pct(id)}%"></i></div><p class="sm soft" style="margin-top:8px">The meter moves once a day. Good rounds move it more.</p></div>` : ''}
    ${d.engine === 'tap' && !d.pretend ? `<div class="card"><h3>How did that feel?</h3><div class="feel">${['Too wild', 'Just right', 'Too easy'].map((f, i) => `<button class="chip" data-feel="${i - 1}" aria-pressed="${d.feel === i - 1}">${f}</button>`).join('')}</div>${d.feel !== undefined ? `<p class="sm" style="margin-top:12px"><b>${[`Next round is 30 seconds. Try it straight after a nap.`, `Same length next time. ${d.good} to beat.`, `Next round is 90 seconds. ${N()} can handle it.`][d.feel + 1]}</b></p>` : ''}</div>` : ''}
    <div class="end">${guest || rest || !again ? leave + (again ? again1 : '') : again1 + leave}</div></section>`;
  },

  signup: () => `<section class="scr pad">${top_('meet')}<div class="mirror">${pupLook({ cls: 'happy' })}</div><div><h1 tabindex="-1">Save ${N()}’s progress</h1><p class="soft" style="margin-top:8px">A free account keeps ${N()}’s scores on any device. The first ${FREE_DAYS} training days are free. No card.</p></div>
    <form class="col" data-form="signup"><label for="em">Email<input id="em" type="email" autocomplete="email" value="${esc(X.email || '')}"></label><label for="pw">Password <span class="soft">At least 8 characters</span><input id="pw" type="password" autocomplete="new-password"></label>
    <button class="btn" type="submit">Create free account</button></form>
    <p class="soft sm">Already paid? Use the email you paid with and everything unlocks. By signing up you agree to the <a href="/#terms">terms, refund and privacy policy</a>.</p><button class="lnk" data-go="signin">I already have an account</button></section>`,
  signin: () => `<section class="scr pad">${top_('pick')}<div class="mirror">${A.puppy({ cls: 'happy' })}</div><h1 tabindex="-1">Welcome back</h1>${note ? `<p class="card lime">${esc(note)}</p>` : ''}
    <form class="col" data-form="signin"><label for="em">Email<input id="em" type="email" autocomplete="email" value="${esc(X.email || '')}"></label><label for="pw">Password<input id="pw" type="password" autocomplete="current-password"></label><button class="btn" type="submit">Sign in</button></form>
    <button class="lnk" data-act="forgot">Forgot password</button></section>`,
  newpass: () => `<section class="scr pad">${top_()}<h1 tabindex="-1">Choose a new password</h1><form class="col" data-form="newpass"><label for="pw">New password <span class="soft">At least 8 characters</span><input id="pw" type="password" autocomplete="new-password"></label><button class="btn" type="submit">Save password</button></form></section>`,

  /* home: the puppy lives here */
  home: () => {
    const h = new Date().getHours(), id = S.active, s = G[id], l = seen(id, today()), t = today(), p = paused(), last = S.days[S.days.length - 1];
    const mon = plus(t, -((new Date().getDay() + 6) % 7)), wk = [...Array(7)].map((_, i) => plus(mon, i)), cnt = wk.filter(d => S.days.includes(d)).length;
    const y = Object.keys(g(id).log).filter(d => d < t && g(id).log[d].good).sort().pop(), prev = y ? g(id).log[y].good : 0;
    const key = !S.days.length ? 'first' : p ? 'locked' : gapDays(last, t) >= 3 ? 'away' : l.p ? 'done' : h >= 21 || h < 5 ? 'night' : h < 11 ? 'morning' : h >= 17 ? 'evening' : 'day';
    const sub = s.engine === 'potty' ? (S.pot.next ? `<span data-dueline></span>` : 'Start the potty clock') : s.engine === 'night' ? (h < 12 && l.wake === undefined ? 'How was last night?' : 'Five calm steps before bed') : s.engine === 'calm' ? `Today’s target: ${span(LADDER[g(id).step])} of calm` : l.good ? `Best today: ${l.top || l.good}. One more?` : prev ? `${prev} last time. Can ${N()} beat it?` : 'One round. About a minute.';
    const cta = s.engine === 'potty' ? 'Potty clock' : s.engine === 'night' ? (h < 12 && l.wake === undefined ? 'Log last night' : 'Start bedtime') : l.n ? 'Play again' : 'Play today’s round';
    return `<h1 tabindex="-1" style="position:absolute;clip-path:inset(50%)">${N()}’s room</h1>
    <div class="home" id="home">${A.room(h, tamed())}<div class="bub" id="bub" role="status">${esc(says(key))}</div><div class="topbar">${snd()}</div>
      <button class="pupbox" id="pup" aria-label="Pet ${N()}"></button><button class="toyball" data-act="ball" aria-label="Throw the ball">${I.ball}</button>
      ${p ? '' : `<button class="peek" data-g="${id}" aria-label="Open ${s.name}">${A.gremlin(id, mood(id), '')}</button>`}</div>
    <section class="scr pad tabbed sheetup">
      ${p ? pay() : `<div class="card"><div class="today">${A.gremlin(id, mood(id), '')}<div><h2 style="font-size:21px">${s.name}</h2><p class="sm soft">${pct(id)}% tamed · ${sub}</p></div></div><button class="btn y" style="margin-top:14px" data-g="${id}" data-quick>${cta}</button></div>`}
      <div class="card"><div class="row"><h3>This week</h3><span class="sm soft">${cnt >= 4 ? `${cnt} days. Good week!` : `${cnt} of 4 days`}</span></div><div class="week">${wk.map((d, i) => `<span><i class="${S.days.includes(d) ? 'on' : ''} ${d === t ? 'now' : ''}">${S.days.includes(d) ? I.paw : ''}</i>${'MTWTFSS'[i]}</span>`).join('')}</div><p class="sm soft" style="margin-top:10px">Four days is a good week. Miss one and nothing resets.</p></div>
      <button class="btn c" data-help="">Help me now</button>
      ${s.life && s.engine === 'tap' && !p ? `<div class="card"><div class="counter"><h3>${s.life}</h3><button data-life="-1" aria-label="One less">−</button><b id="life">${l.life || 0}</b><button data-life="1" aria-label="One more">+</button></div>${bars(id)}</div>` : !p && S.g[id] ? `<div class="card">${bars(id, true)}</div>` : ''}
      <div class="card row"><div><h3>${N()}’s puppy card</h3><p class="sm soft">New title, new numbers, ready to share.</p></div><button class="btn y s" data-go="card">Open</button></div>
      ${!S.unlocked && !p ? `<p class="soft sm" style="text-align:center">Free training day ${Math.min(FREE_DAYS, S.days.length + (S.days.includes(t) ? 0 : 1))} of ${FREE_DAYS}. <button class="lnk" style="min-height:0;padding:0" data-go="pay">Unlock everything for $29</button></p>` : ''}
    </section>`;
  },

  grem: () => `<section class="scr pad tabbed">${top_('', helpB())}<div><h1 tabindex="-1">The gremlins</h1><p class="soft" style="margin-top:6px">${tamed().length ? `${tamed().length} tamed, ${IDS.length - tamed().length} to go.` : 'Tame one at a time. They fall asleep when the habit does.'}</p></div>
    <div class="picks">${C.gremlins.map(x => { const o = openG(x.id); return `<button class="pick ${o ? '' : 'locked'}" style="background:${x.color}" data-g="${x.id}">${o ? '' : `<span class="lk">${I.lock}</span>`}${A.gremlin(x.id, mood(x.id), '')}<b>${x.name}</b><span>${x.problem}</span><span class="bar2" role="img" aria-label="${pct(x.id)}% tamed"><i style="width:${pct(x.id)}%"></i></span></button>`; }).join('')}</div></section>`,

  school: () => `<section class="scr pad tabbed">${top_('', snd())}<div><h1 tabindex="-1">Puppy school</h1><p class="soft" style="margin-top:6px">One-minute skills for when the gremlins are quiet.</p></div>
    <div class="picks">${C.skills.map(k => { const o = openS(k.id), st = stars(k.id); return `<button class="skill" data-skill="${k.id}">${o ? '' : `<span class="lk">${I.lock}</span>`}<b>${k.t}</b><span class="soft">${fill(k.why)}</span><span class="stars" role="img" aria-label="${st} of 3 stars">${[1, 2, 3].map(i => `<span class="${i <= st ? 'on' : ''}">${I.star}</span>`).join('')}</span></button>`; }).join('')}</div>
    <p class="soft sm">Stars come from your best round: 5 good reps for one, 10 for two, 15 for three.</p></section>`,

  me: () => {
    const played = IDS.filter(i => S.g[i] && Object.keys(S.g[i].log).length);
    return `<section class="scr pad tabbed">${top_('', snd())}<h1 tabindex="-1">${N()}</h1>
    <div class="card row"><div><h3>Puppy card</h3><p class="sm soft">Share this week’s ${N()}.</p></div><button class="btn y s" data-go="card">Open</button></div>
    ${played.length ? played.map(i => `<div class="card"><div class="row"><h3>${G[i].name}</h3><b>${pct(i)}% tamed</b></div><div class="meter"><i style="width:${pct(i)}%"></i></div>${bars(i, true)}</div>`).join('') : `<p class="card">Progress charts appear after ${N()}’s first round.</p>`}
    <div class="card col"><h3>Daily reminder</h3><p class="sm soft">Adds a repeating reminder to your phone’s calendar.</p><div class="two"><input id="rt" type="time" value="18:00" aria-label="Reminder time"><button class="btn s" style="width:100%;min-height:56px" data-act="remind">Add it</button></div></div>
    ${S.unlocked ? '' : `<div class="card row"><div><h3>Unlock everything</h3><p class="sm soft">All six gremlins and puppy school. $29 once.</p></div><button class="btn y s" data-go="pay">See</button></div>`}
    <div class="card col"><h3>${user ? 'Your account' : 'This device'}</h3>${user ? `<p class="sm soft">Signed in as ${esc(user.email)}.${S.unlocked ? ' Everything is unlocked.' : ''}</p>` : ''}<button class="btn g" data-act="edit">Change name, coat or age</button>${user ? '<button class="btn g" data-act="signout">Sign out</button>' : ''}<button class="lnk" data-act="reset">Start over with a new puppy</button></div>
    <p class="soft sm">MyPuppy is general, reward-based training guidance. It doesn’t replace your vet. <a href="/#terms">Terms, refunds and privacy</a>. Questions or account deletion: noumanibad@gmail.com</p></section>`;
  },

  card: () => {
    const top = IDS.slice().sort((a, b) => pct(b) - pct(a))[0], age = ageNow();
    return `<section class="scr pad">${top_(TABS.includes(X.from) ? X.from : 'home')}<h1 tabindex="-1">${N()}’s puppy card</h1>
    <div class="pc"><div><div class="pic">${S.photo ? `<img alt="${N()}" src="${esc(S.photo)}">` : pupLook({ cls: 'happy', mouth: 'ball' })}</div><div class="pt"><div><h2>${N()}</h2><p style="font-weight:700;color:var(--leaf)">${C.titles[S.title % C.titles.length]}</p></div>
    <div class="stats"><div><b>${pct(top)}%</b><span>${G[top].name} tamed</span></div><div><b>${S.days.length}</b><span>training day${S.days.length === 1 ? '' : 's'}</span></div><div><b>~${age}</b><span>weeks old</span></div></div></div></div></div>
    <div class="two" style="margin-top:8px"><button class="btn g" data-act="title">New title</button><div class="file"><span class="btn g">${S.photo ? 'Change photo' : 'Add photo'}</span><input id="ph" type="file" accept="image/*" aria-label="Add a photo of ${N()}"></div></div>
    <div class="end"><button class="btn y" data-act="share">Share or save the card</button>${S.photo ? '<button class="lnk" data-act="nophoto">Remove photo</button>' : ''}</div></section>`;
  },

  pay: () => `<section class="scr pad">${top_('home')}<div class="mirror">${pupLook({ cls: 'happy' })}</div>${pay()}</section>`
};
const ring = () => `<svg class="r" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="5"/><circle id="rg" cx="50" cy="50" r="46" fill="none" stroke="#D9F25B" stroke-width="5" stroke-linecap="round" stroke-dasharray="289" stroke-dashoffset="0"/></svg>`;
const setRing = f => { const r = $('#rg'); if (r) r.style.strokeDashoffset = 289 * (1 - clamp(f, 0, 1)); };
const stars = id => { const b = S.sk[id] || 0; return b >= 15 ? 3 : b >= 10 ? 2 : b >= 5 ? 1 : 0; };
const cueArt = w => A.cueArt(w, S.profile && S.profile.coat, S.profile && S.profile.ears);
function pay() {
  const has = (CFG.gumroad || {}).pass, p = paused();
  return `<div class="card col"><h2>${p ? `${N()}’s three free days are done` : 'Unlock everything'}</h2><p>${p ? `Everything ${N()} learned is saved. Carry on whenever you like.` : 'Works from today. Your progress stays exactly where it is.'}</p>
  <p class="price">$29<small>once, no subscription</small></p><ul class="tickl"><li>All six gremlins, all four levels</li><li>Puppy school: eight one-minute skills</li><li>Progress saved on every device</li><li>7-day refund</li></ul>
  ${has ? `<a class="btn y" href="${esc(buyLink())}" target="_blank" rel="noopener">Unlock everything · $29</a><p class="sm soft">Checkout is on Gumroad. Pay with ${user ? `<b>${esc(user.email)}</b>` : 'the email you use here'} and it unlocks by itself.</p><button class="btn g" data-act="paid">I’ve paid. Unlock it</button>` : `<button class="btn y" data-act="test">Unlock for testing</button>`}</div>`;
}
/* last 14 days, one bar a day */
function bars(id, title) {
  const s = G[id], L = (S.g[id] || {}).log || {}, up = s.engine === 'calm';
  const val = d => { const l = L[d]; if (!l) return null; return s.engine === 'tap' ? (l.life === undefined && l.bad === undefined ? null : (l.life || 0) + (l.bad || 0)) : s.engine === 'potty' ? (l.out || l.acc ? l.acc || 0 : null) : s.engine === 'night' ? (l.wake ?? null) : l.secs ?? null; };
  const v = [...Array(14)].map((_, i) => val(plus(today(), i - 13))), have = v.filter(x => x !== null);
  const h = title ? `<div class="row" style="margin-top:${V === 'home' ? 0 : 16}px"><h3 style="font-size:15px">${s.chart}</h3>${have.length > 1 ? `<span class="sm soft">${up ? span(have[0]) : have[0]} → ${up ? span(have[have.length - 1]) : have[have.length - 1]}</span>` : ''}</div>` : '';
  if (have.length < 2) return h + `<p class="sm soft" style="margin-top:8px">Two days of numbers and your chart starts here.</p>`;
  const m = Math.max(1, ...have);
  return h + `<div class="bars" role="img" aria-label="${s.chart}, last 14 days: ${have.join(', ')}">${v.map(x => `<i class="${x === null ? 'off' : up ? 'up' : ''}" style="height:${x === null ? 3 : Math.max(3, x / m * 100)}%"></i>`).join('')}</div><div class="lab"><span>2 weeks ago</span><span>today</span></div>`;
}

/* ---------- the potty clock ---------- */
const potGap = () => { const w = ageNow(); return clamp((w < 10 ? 60 : w < 13 ? 120 : w < 17 ? 180 : 240) + (S.pot.adj || 0), 30, 300); };
function setPot(minsAgo) { const now = Date.now(); S.pot.last = now - minsAgo * 6e4; S.pot.next = Math.max(now, S.pot.last + potGap() * 6e4); S.pot.told = false; save(); }
function ticks() {
  const n = S.pot.next, left = n - Date.now(), due = left <= 0, set = (s, t) => $$(s).forEach(e => { e.textContent = t; });
  if (!n) return;
  const m = Math.ceil(left / 6e4), txt = due ? 'Now' : m >= 60 ? Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') : m + ' min';
  set('[data-due]', txt); set('[data-dueat]', due ? 'potty time' : 'at ' + clock(n)); set('[data-dueclock]', clock(due ? Date.now() + potGap() * 6e4 : n));
  set('[data-duetitle]', due ? 'Time to go out!' : 'Next potty trip'); set('[data-dueline]', due ? 'Potty time now' : 'Next trip in ' + txt);
  if (V === 'potty') setRing(due ? 0 : left / (potGap() * 6e4));
  if (due && !S.pot.told) { S.pot.told = true; save(); if (Date.now() - n < 12e4) { chime(); toast(`Potty time for ${nm()}`); } }
}
setInterval(ticks, 1000);

/* ---------- rounds ---------- */
function begin(x, pretend) {
  if (x.g && !openG(x.g) || x.sk && !openS(x.sk)) return go('pay');
  if (x.g) S.active = x.g;
  const e = x.sk ? 'tap' : G[x.g].engine;
  track('play');
  if (e === 'potty') return go('trip', { g: x.g, text: quote('beforePotty') }), startTrip();
  go('quote', { g: x.g, sk: x.sk, pretend, night: e === 'night', text: quote(e === 'night' ? 'beforeNight' : 'before') });
  save();
}
function ready() {
  const x = { g: X.g, sk: X.sk, pretend: X.pretend }, e = x.sk ? 'tap' : G[x.g].engine;
  if (e === 'night') { stop(); V = 'night'; X = x; R = { i: 0 }; draw(); return; }
  if (e === 'calm') { stop(); V = 'calm'; X = x; const t = LADDER[g(x.g).step]; R = { target: t, go: 1, goes: t < 120 ? 3 : 1, ok: 0, best: 0, on: false }; draw(); return; }
  V = 'count'; X = x; draw(); let n = 3; beep(440, .1);
  timer = setInterval(() => { n--; if (n > 0) { const c = $('#cnt'); c.textContent = n; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; beep(440, .1); } else { beep(880, .22); startTap(x); } }, 850);
}
function startTap(x) {
  stop(); V = 'play'; X = x; draw();
  const s = subj(x), len = x.pretend ? 25 : x.g ? [30, 60, 90][g(x.g).ease + 1] : 60;
  R = { s, x, len, left: len, good: 0, bad: 0, last: performance.now(), cue: null, next: 1.3, frz: 0, tip: 0, n: 0 };
  tick(); timer = setInterval(tick, 100);
}
const face = (m, c) => { const e = $('#sk'); if (e && R && R.x.g) e.innerHTML = A.gremlin(R.x.g, m, c); };
function cue(k, art, t) { const e = $('#cue'); if (!e) return; e.className = 'cue ' + (k || ''); e.innerHTML = cueArt(art) + `<p>${fill(t)}</p>`; }
function tick() {
  if (!R || V !== 'play') return;
  const now = performance.now(), dt = Math.min(.5, (now - R.last) / 1000); R.last = now; if (document.hidden) return;
  const s = R.s;
  if (R.frz > 0) { R.frz -= dt; const b = $('#fz'); if (b) b.textContent = Math.max(1, Math.ceil(R.frz)); if (R.frz <= 0) { const f = $('.frz'); f && f.remove(); face('wild', 'bob'); cue('', 'idle', s.freeze.after); tell(plain(s.freeze.after)); R.cue = null; R.next = 1.4; beep(620, .12); const t = $('#tg'); t && t.focus({ preventScroll: true }); } return; }
  R.left -= dt;
  if (R.left <= 0) { chime(); buzz([40, 50, 40]); return endTap(); }
  $('#secs').textContent = Math.ceil(R.left); $('#tb').style.width = R.left / R.len * 100 + '%';
  R.next -= dt; if (R.next > 0) return;
  if (R.x.pretend) {
    if (R.cue) { R.cue = null; cue('', 'idle', 'Too slow. Eyes on {n}…'); R.next = .8; }
    else { R.n++; R.cue = R.n === 4 || R.n === 9 ? 'bad' : 'good'; const c = s.cues[R.cue]; cue(R.cue, c[0], c[1]); tell(plain(c[1])); R.next = 2.1; }
  } else { const t = tipsOf(R.x); cue('', 'idle', t[R.tip++ % t.length]); R.next = 7; }
}
function tapGood() {
  if (!R || R.frz > 0) return; const s = R.s;
  if (R.x.pretend && R.cue !== 'good') { cue(R.cue || '', R.cue ? s.cues.bad[0] : 'idle', R.cue ? `Not that one. Tap ${s.bad[0]}!` : 'Wait for {n}…'); beep(180, .1, 'sine'); return; }
  R.good++; $('#good').textContent = R.good; face('hit', 'hit'); setTimeout(() => { if (R && V === 'play' && R.frz <= 0) face('wild', 'bob'); }, 420);
  const e = $('#sk'), p = document.createElement('span'); p.className = 'pop'; p.textContent = ['Yes!', 'Good puppy!', 'Nice!', `Go ${nm()}!`][R.good % 4]; p.style.marginLeft = (R.good % 2 ? -120 : 30) + 'px'; e.appendChild(p); setTimeout(() => p.remove(), 820);
  const k = Math.pow(2, Math.min(R.good, 12) / 12); beep(440 * k, .14); beep(660 * k, .18, 'triangle', .1, .07); buzz(25);
  if (R.x.pretend) { R.cue = null; cue('', 'idle', s.next); R.next = .9; }
}
function tapBad() {
  if (!R || R.frz > 0) return; const s = R.s;
  if (R.x.pretend && R.cue !== 'bad') { cue(R.cue || '', R.cue ? s.cues.good[0] : 'idle', R.cue ? `That was a good one. Tap ${s.good[0]}` : 'Nothing yet. Watch {n}…'); beep(180, .1, 'sine'); return; }
  R.bad++; beep(150, .3, 'sawtooth', .07); buzz(100);
  if (!s.freeze) { cue('', 'idle', 'Shake it off. Make the next one easier.'); R.cue = null; R.next = R.x.pretend ? 1.1 : 5; return; }
  R.frz = R.x.pretend ? Math.min(4, s.freeze.s) : s.freeze.s;
  app.firstElementChild.insertAdjacentHTML('beforeend', `<div class="frz"><h2>${s.freeze.title}</h2><b id="fz">${R.frz}</b><p style="font-weight:600">${fill(s.freeze.text)}</p>${R.x.pretend && s.freeze.s > 4 ? `<p class="sm">${s.freeze.s} seconds in a real round. Shorter here.</p>` : ''}</div>`); tell(s.freeze.title);
}
/* which quote: the best score, a great, fine or low round, or time for a nap */
const pickLine = (q, best, pretend) => !pretend && roundsToday() >= REST_AFTER ? quote('rest') : best ? quote('best') : quote(q >= .8 ? 'great' : q >= .5 ? 'fine' : 'low');
function endTap() {
  const { x, s, good, bad } = R, n = good + bad; let q = n ? good / n : 0, up = {}, best = false;
  if (good < 3) q = Math.min(q, .5);
  if (!x.pretend && n) {
    if (x.g) { const G_ = g(x.g); best = G_.best > 0 && good > G_.best && q >= .5; G_.best = Math.max(G_.best, good); up = award(x.g, q); const l = day(x.g); l.good = (l.good || 0) + good; l.bad = (l.bad || 0) + bad; l.top = Math.max(l.top || 0, good); }
    else { best = (S.sk[x.sk] || 0) > 0 && good > S.sk[x.sk]; S.sk[x.sk] = Math.max(S.sk[x.sk] || 0, good); markDay(); }
  }
  const slips = bad === 1 ? s.slip : s.slips || s.slip + 's';
  D = { x: { g: x.g, sk: x.sk, pretend: x.pretend }, engine: 'tap', good, q, pretend: x.pretend, happy: q >= .8, face: q >= .5 ? 'grumpy' : 'smug', big: good, head: good === 1 && s.result.startsWith('times') ? fill(s.result.replace('times', 'time')) : fill(s.result), up: up.up, tamed: up.tamed,
    sub: !n ? 'No taps that time. Phone in one hand, treats in the other.' : bad ? `${bad} ${slips}${s.freeze ? '. You handled it right.' : ''}` : s.clean, text: n ? pickLine(q, best, x.pretend) : 'Setting up is half the job. The next one will count.' };
  if (D.tamed) D.face = 'asleep', D.happy = false;
  stop(); save(); V = 'done'; X = D.x; draw();
}
/* crate: seconds of calm, longer when it goes well, shorter when it doesn't */
function calm(a) {
  if (a === 'start') { R.on = true; R.t0 = performance.now(); $('#cm').textContent = 'Door closed. Stay close.'; $('#cs').textContent = 'to go'; $('#cb').innerHTML = `<button class="btn c" data-calm="fuss">${N()} fussed</button>`; $('#sk').innerHTML = A.gremlin('escape', 'grumpy', 'bob'); beep(520, .12);
    timer = setInterval(() => { if (!R || !R.on) return; const e = (performance.now() - R.t0) / 1000, l = Math.max(0, R.target - e), n = Math.ceil(l); $('#secs').textContent = n >= 60 ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') : n; setRing(l / R.target); if (l <= 0) calm('win'); }, 100); return; }
  clearInterval(timer); R.on = false; const win = a === 'win';
  if (a === 'next') { if (R.go >= R.goes) return endCalm(); R.go++; return draw(); }
  if (win) { R.ok++; R.best = R.target; chime(); buzz([40, 40]); } else beep(200, .2, 'sine');
  $('#sk').innerHTML = A.gremlin('escape', win ? 'hit' : 'smug', win ? 'hit' : ''); setRing(win ? 1 : 0); $('#secs').textContent = win ? 'Open!' : 'Okay'; $('#cs').textContent = win ? 'before they ask' : 'no big deal';
  $('#cm').textContent = win ? plain('Open the door now, calmly. Treat for {n}.') : plain('Wait for one second of quiet, then open. That step was a bit long.');
  $('#cb').innerHTML = `<button class="btn y" data-calm="next">${R.go >= R.goes ? 'See how it went' : 'Door’s open. Next go'}</button>`; $('#cb button').focus({ preventScroll: true });
}
function endCalm() {
  const id = 'escape', q = R.ok / R.goes, G_ = g(id), t = R.target, was = Math.max(0, ...Object.values(G_.log).map(l => l.secs || 0)), up = award(id, q), l = day(id), best = was > 0 && R.best > was;
  l.secs = Math.max(l.secs || 0, R.best); const goes = R.goes, ok = R.ok;
  if (q === 1) G_.step = Math.min(LADDER.length - 1, G_.step + 1); else if (q < .5) G_.step = Math.max(0, G_.step - 1);
  D = { x: { g: id }, engine: 'calm', q, happy: q >= .8, face: q >= .5 ? 'grumpy' : 'smug', big: `${ok}/${goes}`, head: `calm goes of ${span(t)}`, sub: q === 1 ? `Next target: ${span(LADDER[G_.step])}` : q < .5 ? `Next target is easier: ${span(LADDER[G_.step])}` : 'Same target next time.', text: pickLine(q, best), up: up.up, tamed: up.tamed };
  if (D.tamed) D.face = 'asleep', D.happy = false;
  stop(); save(); V = 'done'; X = D.x; draw();
}
function startTrip() { const t0 = performance.now(); timer = setInterval(() => { const l = Math.max(0, 180 - (performance.now() - t0) / 1000), n = Math.ceil(l), e = $('#secs'); if (!e) return; e.textContent = n ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') : 'Time'; setRing(l / 180); }, 250); }
function potDone(ok) {
  const l = day('puddle'); if (ok) l.out = (l.out || 0) + 1; else l.acc = (l.acc || 0) + 1;
  const q = (l.out || 0) / ((l.out || 0) + (l.acc || 0)); let up = {};
  if (ok) {
    up = award('puddle', q);
    /* three clean days in a row stretch the gap a little; an accident shortens it */
    const c = [0, 1, 2].every(i => { const d = seen('puddle', plus(today(), -i)); return d.out && !d.acc; });
    if (c && S.pot.grew !== today()) { S.pot.adj = Math.min(60, (S.pot.adj || 0) + 15); S.pot.grew = today(); }
  } else S.pot.adj = Math.max(-60, (S.pot.adj || 0) - 15);
  setPot(0);
  if (!ok) { save(); help('puddle'); draw(true); toast(`Clock shortened to ${span(potGap() * 60)}`); return; }
  D = { x: { g: 'puddle' }, engine: 'potty', q, happy: true, face: 'grumpy', big: l.out, head: `outside today`, sub: `Next trip around ${clock(S.pot.next)}`, text: pickLine(q >= .5 ? 1 : .6, false, true), up: up.up, tamed: up.tamed };
  if (D.tamed) D.face = 'asleep', D.happy = false;
  save(); go('done', D.x);
}
function logWake(n) {
  const l = day('howler'), prev = Object.keys(g('howler').log).filter(d => d < today() && g('howler').log[d].wake !== undefined).sort().pop(), was = prev ? g('howler').log[prev].wake : null;
  l.wake = n; const q = n <= 1 ? 1 : n === 2 ? .6 : .3, up = award('howler', q);
  D = { x: { g: 'howler' }, engine: 'night', q, happy: n <= 1, face: n <= 2 ? 'grumpy' : 'smug', big: n === 4 ? '4+' : n, head: n === 1 ? 'wake-up last night' : 'wake-ups last night', sub: was === null ? 'Tomorrow we’ll compare.' : n < was ? `Down from ${was}. It’s working.` : n > was ? `Up from ${was}. One rough night is normal.` : 'Same as last time. Steady.', text: pickLine(q, was !== null && n < was, true), up: up.up, tamed: up.tamed };
  if (D.tamed) D.face = 'asleep', D.happy = false;
  save(); go('done', D.x);
}

/* ---------- the puppy at home ---------- */
let P = {};
function pose(o, cls) { const b = $('#pup'); if (b) b.innerHTML = pupLook(Object.assign({ cls }, o)); }
const bub = t => { const b = $('#bub'); if (b) b.textContent = t; };
const sleepy = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };
function wakePup() {
  P = { busy: false, naps: sleepy() || roundsToday() >= REST_AFTER };
  P.naps ? pose({ pose: 'lie', eyes: 'shut', mouth: 'closed' }) : pose({}, 'happy');
  clearTimeout(pupT); pupT = setTimeout(idle, 2600);
}
function idle() {
  if (V !== 'home') return;
  if (!P.busy && !document.hidden) {
    if (P.naps) pose({ pose: 'lie', eyes: 'shut', mouth: Math.random() < .3 ? 'yawn' : 'closed' });
    else { const a = [() => pose({ mouth: 'closed' }, 'tilt'), () => pose({}, 'happy'), () => pose({ mouth: 'yawn', eyes: 'shut' }), () => pose({ mouth: 'closed' }, 'scratch'), () => pose({ pose: 'lie' }), () => pose({ mouth: 'toy' }, 'happy'), () => pose({}), () => pose({})]; let i; do i = Math.floor(Math.random() * a.length); while (i === P.was); P.was = i; a[i](); }
  }
  pupT = setTimeout(idle, 3200 + Math.random() * 2600);
}
function petPup(ev) {
  if (P.busy) return; P.naps = false; pose({ eyes: 'shut' }, 'happy'); yip(); buzz(20); bub(says('pet'));
  const h = $('#home'), r = h.getBoundingClientRect(), b = $('#pup').getBoundingClientRect(), px = ev && ev.clientX ? ev.clientX - r.left : b.left - r.left + b.width / 2, py = ev && ev.clientY ? ev.clientY - r.top : b.top - r.top + 40;
  for (let i = 0; i < 3; i++) { const e = document.createElement('span'); e.className = 'heart'; e.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 20S3.500 14.500 3.500 8.800A4.600 4.600 0 0 1 12 6.500a4.600 4.600 0 0 1 8.500 2.300C20.500 14.500 12 20 12 20z"/></svg>'; e.style.cssText = `left:${px - 13 + (i - 1) * 26}px;top:${py - 20 - i % 2 * 14}px;animation-delay:${i * .1}s`; h.appendChild(e); setTimeout(() => e.remove(), 1250); }
  clearTimeout(pupT); pupT = setTimeout(idle, 2600);
}
async function fetchBall() {
  if (P.busy) return; P.busy = true; P.naps = false; clearTimeout(pupT);
  const b = $('.toyball'), p = $('#pup'), h = $('#home'); if (!b || !p.animate || calmMotion()) { pose({ mouth: 'ball' }, 'happy'); bub(says('ball')); P.busy = false; pupT = setTimeout(idle, 3000); return; }
  const far = h.clientWidth - 150, run = clamp(h.clientWidth / 2 - 70, 60, 150); beep(500, .1); beep(300, .2, 'triangle', .1, .1);
  const wait = a => a.finished.catch(() => {});
  try {
    pose({ mouth: 'closed' }, 'tilt');
    await wait(b.animate([{ transform: 'none' }, { transform: `translate(${far * .5}px,-150px) rotate(360deg)`, offset: .45 }, { transform: `translate(${far}px,-6px) rotate(700deg)`, offset: .85 }, { transform: `translate(${far}px,0) rotate(720deg)` }], { duration: 850, easing: 'ease-in-out', fill: 'forwards' }));
    pose({}, 'happy hop'); yip(); await wait(p.animate([{ transform: 'none' }, { transform: `translateX(${run}px)` }], { duration: 720, fill: 'forwards' }));
    b.style.visibility = 'hidden'; pose({ mouth: 'ball' }, 'happy hop'); await wait(p.animate([{ transform: `translateX(${run}px)` }, { transform: 'none' }], { duration: 900, fill: 'forwards' }));
    pose({ mouth: 'ball' }, 'happy'); bub(says('ball')); yip();
  } catch (e) {}
  setTimeout(() => { if (V !== 'home') return; b.getAnimations().forEach(a => a.cancel()); p.getAnimations().forEach(a => a.cancel()); b.style.visibility = ''; P.busy = false; pose({}, 'happy'); pupT = setTimeout(idle, 3000); }, 1500);
}
document.addEventListener('pointermove', e => { if (V !== 'home') return; const el = $('#pup .glint'); if (!el) return; const r = $('#pup').getBoundingClientRect(); el.style.transform = `translate(${clamp((e.clientX - r.left - r.width / 2) / 40, -4, 5)}px,${clamp((e.clientY - r.top - r.height / 3) / 40, -3, 5)}px)`; }, { passive: true });

/* ---------- help me now ---------- */
let lastFocus = null;
function closeSheet() { const s = document.querySelector('.sheet'); if (s) { s.remove(); if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); } }
function help(id) {
  if (!document.querySelector('.sheet')) lastFocus = document.activeElement; const o = document.querySelector('.sheet'); if (o) o.remove();
  const h = id && G[id].help, dark = h && h.night, x = `<button class="ico" data-close aria-label="Close">${I.close}</button>`;
  document.body.insertAdjacentHTML('beforeend', `<div class="sheet ${dark ? 'nite' : ''}" role="dialog" aria-modal="true" aria-label="${h ? h.title : 'What’s happening?'}"><div class="pad">` + (h ? `<div class="row"><h2 tabindex="-1">${h.title}</h2>${x}</div><ol>${h.steps.map(t => { const [a, ...b] = plain(t).split(/(?<=[.?])\s/); return `<li><b>${esc(a)}</b> ${esc(b.join(' '))}</li>`; }).join('')}</ol><p class="warn"><b>${dark ? 'Not normal:' : 'Not play:'}</b> ${esc(h.warn)}</p><button class="btn ${dark ? 'y' : ''}" data-close>All calm now</button><button class="lnk" data-help="">Something else</button>`
    : `<div class="row"><h2 tabindex="-1">What’s happening?</h2>${x}</div><div class="hl">${C.gremlins.map(q => `<button style="background:${q.color}" data-help="${q.id}">${A.gremlin(q.id, 'wild', '')}<span>${{ shark: 'Biting me', puddle: 'Accident on the floor', howler: 'Crying at night', escape: 'Crying in the crate', sock: 'Stole or chewed something', kanga: 'Jumping up' }[q.id]}</span></button>`).join('')}</div>`) + `</div></div>`);
  document.querySelector('.sheet h2').focus({ preventScroll: true });
}

/* ---------- sharing the card as a picture ---------- */
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function cardPNG() {
  await (document.fonts ? Promise.all(['800 90px Manrope', '700 40px Manrope', '600 30px Inter'].map(f => document.fonts.load(f).catch(() => {}))) : 0);
  const c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1350, k = c.getContext('2d'), rr = (x, y, w, h, r) => { k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); };
  k.fillStyle = '#0C3B30'; k.fillRect(0, 0, W, H); k.fillStyle = '#D9F25B'; rr(60, 60, 960, 1130, 70); k.fill(); k.save(); rr(92, 92, 896, 1066, 50); k.clip(); k.fillStyle = '#fff'; k.fillRect(0, 0, W, H); k.fillStyle = '#8FD0BF'; k.fillRect(92, 92, 896, 640);
  if (S.photo) { const i = await img(S.photo), s = Math.max(896 / i.width, 640 / i.height), w = i.width * s, h = i.height * s; k.save(); k.beginPath(); k.rect(92, 92, 896, 640); k.clip(); k.drawImage(i, 540 - w / 2, 412 - h / 2, w, h); k.restore(); }
  else { const svg = pupLook({ mouth: 'ball' }).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="660"'); k.drawImage(await img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)), 240, 100, 600, 660); k.fillStyle = '#fff'; k.fillRect(92, 732, 896, 440); }
  k.restore(); k.textAlign = 'left'; k.fillStyle = '#0E211C'; k.font = '800 92px Manrope, Arial, sans-serif'; k.fillText(nm(), 140, 838); k.fillStyle = '#1C6B5E'; k.font = '700 40px Manrope, Arial, sans-serif'; k.fillText(C.titles[S.title % C.titles.length], 140, 898);
  const top = IDS.slice().sort((a, b) => pct(b) - pct(a))[0];
  [[pct(top) + '%', G[top].name, 'tamed'], [String(S.days.length), 'training', S.days.length === 1 ? 'day' : 'days'], ['~' + ageNow(), 'weeks', 'old']].forEach((s, i) => { const x = 140 + i * 290; k.fillStyle = '#0E211C'; k.font = '800 68px Manrope, Arial, sans-serif'; k.fillText(s[0], x, 1010); k.fillStyle = '#48605A'; k.font = '600 30px Inter, Arial, sans-serif'; k.fillText(s[1], x, 1056); k.fillText(s[2], x, 1094); });
  k.fillStyle = '#fff'; k.font = '800 46px Manrope, Arial, sans-serif'; k.fillText('MyPuppy', 80, 1286); k.textAlign = 'right'; k.fillStyle = '#A9C7BC'; k.font = '600 34px Inter, Arial, sans-serif'; k.fillText('trymypuppy.com', 1000, 1284);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function shareCard() {
  try { const b = await cardPNG(), f = new File([b], 'my-puppy-card.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: `Meet ${nm()}, ${C.titles[S.title % C.titles.length].toLowerCase()}. trymypuppy.com` }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    download(b, 'my-puppy-card.png'); toast('Card saved to your downloads');
  } catch (e) { fail(e); toast('Couldn’t make the picture. Try again.'); }
}
function remind() {
  const v = ($('#rt') || {}).value || '18:00', d = today().replace(/-/g, ''), t = v.replace(':', '') + '00';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MyPuppy//EN', 'BEGIN:VEVENT', `UID:mypuppy-${Date.now()}@trymypuppy.com`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${t}`, 'DURATION:PT5M', 'RRULE:FREQ=DAILY;COUNT=30', `SUMMARY:One round with ${nm().replace(/[,;\\]/g, '')}`, 'DESCRIPTION:https://trymypuppy.com/app/', 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Puppy time', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  download(new Blob([ics], { type: 'text/calendar' }), 'mypuppy-reminder.ics'); toast('Open the file to add it to your calendar');
}
function readPhoto(f) { if (!f) return; const r = new FileReader(); r.onload = async () => { try { const i = await img(r.result), s = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); S.photo = c.toDataURL('image/jpeg', .8); save(); draw(true); } catch (e) { toast('That photo didn’t open. Try another one.'); } }; r.readAsDataURL(f); }

/* ---------- taps ---------- */
const ACT = {
  sound(b) { S.sound = !S.sound; save(); b.innerHTML = S.sound ? I.on : I.off; b.setAttribute('aria-label', S.sound ? 'Turn sound off' : 'Turn sound on'); if (S.sound) beep(660, .12); },
  saveWho() {
    const d = draft; d.name = (($('#nm') || {}).value || '').trim(); if (!d.name) { toast('Give your puppy a name first'); $('#nm').focus(); return; }
    const p = S.profile || {}; S.profile = { name: d.name, coat: d.coat, ears: d.ears, age: d.age, set: d.age === p.shown ? p.set : today(), shown: d.age };
    save(); if (X.edit) { go('me'); toast('Saved'); } else go('meet', { g: S.active });
  },
  edit() { const p = S.profile; draft = { name: p.name, coat: p.coat, ears: p.ears, age: C.ages.map(a => a[1]).reduce((a, b) => Math.abs(b - ageNow()) < Math.abs(a - ageNow()) ? b : a) }; go('who', { edit: 1 }); },
  accident() { potDone(false); }, treated() { potDone(true); },
  nothing() { S.pot.next = Date.now() + 12 * 6e4; S.pot.told = false; save(); go('potty'); toast('Back in, crate or pen. Try again in 12 minutes.'); },
  nextNight() { if (R.i < G.howler.steps.length - 1) { R.i++; beep(520 - R.i * 60, .25, 'sine', .1); draw(); } else { day('howler').bed = 1; award('howler', .5); save(); go('sleepy', { text: quote('beforeNight') }); } },
  ball: fetchBall, title() { S.title = (S.title + 1) % C.titles.length; save(); draw(true); const b = $('[data-act=title]'); b && b.focus({ preventScroll: true }); },
  share: shareCard, nophoto() { S.photo = null; save(); draw(true); }, remind,
  paid(b) { b.disabled = true; access(false).then(() => { b.disabled = false; }); }, test() { if (cloud) return; S.unlocked = true; save(); go('home'); },
  signout() { if (pushT) flush(); cloud.auth.signOut().finally(() => { user = null; S = blank(); mem = S; try { localStorage.removeItem(KEY); } catch (e) {} note = ''; go('pick'); }); },
  reset(b) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to erase all progress'; return; } const u = S.unlocked, id = S.uid, d = S.days, f = S.first, r = S.rev; S = blank(); S.unlocked = u; S.uid = id; S.days = d; S.first = f; S.rev = r; save(); go('pick'); },
  forgot() { const em = (($('#em') || {}).value || '').trim(); if (!mailOk(em)) return toast('Type your email first'); cloud.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname }).then(() => toast('If that email has an account, a reset link is on its way.')); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { if (e.target.classList && e.target.classList.contains('sheet')) closeSheet(); return; }
  const d = b.dataset;
  if (b.id === 'tg') return tapGood(); if (b.id === 'to') return tapBad(); if (b.id === 'pup') return petPup(e);
  if ('close' in d) return closeSheet();
  if ('help' in d) return help(d.help);
  if (d.act) return ACT[d.act](b);
  if (d.tab) return go(d.tab);
  if (d.back) { const k = d.back === 'meet' ? { g: X.g || (X.sk ? null : S.active), sk: X.sk } : {}; return go(d.back === 'home' ? base() : d.back, k); }
  if (d.first) { beep(480, .1); S.active = d.first; const p = S.profile; if (p && (!cloud || user)) { save(); return go('meet', { g: d.first }); } draft = draft || (p ? { name: p.name, coat: p.coat, ears: p.ears, age: p.shown || 11 } : { name: '', coat: 'golden', ears: 'floppy', age: 11 }); return go('who'); }
  if (d.g) { if (!openG(d.g)) return go('pay'); S.active = d.g; save(); if ('quick' in d) { const s = G[d.g], h = new Date().getHours(); if (s.engine === 'potty') return go(S.pot.next ? 'potty' : 'pset', { g: d.g }); if (s.engine === 'night' && h < 12 && seen(d.g, today()).wake === undefined) return go('wake', { g: d.g }); } return go('meet', { g: d.g }); }
  if (d.skill) return openS(d.skill) ? go('meet', { sk: d.skill }) : go('pay');
  if ('start' in d) { const x = V === 'done' ? D.x : X; return begin({ g: x.sk ? undefined : x.g || S.active, sk: x.sk }, V === 'done' && D.pretend); }
  if ('pretend' in d) return begin({ g: X.g, sk: X.sk }, true);
  if ('ready' in d) return ready(); if ('went' in d) { chime(); buzz(60); return go('treat', { g: 'puddle' }); }
  if (d.calm) return calm(d.calm);
  if (d.go) return go(d.go, { g: d.go === 'potty' || d.go === 'pset' ? 'puddle' : d.go === 'wake' ? 'howler' : X.g, from: V });
  if (d.ago) { const m = +d.ago; m === 999 ? setPot(999) : setPot(m); return go('potty', { g: 'puddle' }); }
  if (d.wake) return logWake(+d.wake);
  if (d.feel) { D.feel = +d.feel; if (D.x.g) g(D.x.g).ease = clamp(D.feel, -1, 1); save(); draw(true); $(`[data-feel="${d.feel}"]`).focus({ preventScroll: true }); return; }
  if (d.life) { const l = day(S.active); l.life = Math.max(0, (l.life || 0) + +d.life); save(); $('#life').textContent = l.life; return; }
  if (d.coat || d.ears || d.age) { draft.name = $('#nm').value; if (d.coat) draft.coat = d.coat; if (d.ears) draft.ears = d.ears; if (d.age) draft.age = +d.age; const k = d.coat ? 'coat' : d.ears ? 'ears' : 'age'; $$(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); if (k !== 'age') { $('#mirror').innerHTML = A.puppy({ coat: draft.coat, ears: draft.ears, cls: 'happy' }); yip(); } }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target.dataset.form, em = (($('#em') || {}).value || '').trim(), pw = ($('#pw') || {}).value || '', b = e.target.querySelector('button[type=submit]');
  if (f !== 'newpass' && !mailOk(em)) return toast('Check the email address');
  if (f !== 'signin' && pw.length < 8) return toast('Use a password of at least 8 characters'); if (!pw) return toast('Type your password');
  b.disabled = true; const bad = m => { b.disabled = false; toast(m); }, off = () => bad('Couldn’t reach the server. Try again.');
  if (f === 'signup') cloud.auth.signUp({ email: em, password: pw }).then(async ({ data, error }) => {
    if (error) return bad(/registered/i.test(error.message) ? 'That email already has an account. Sign in instead.' : error.message);
    track('signup');
    if (data.session) { user = data.user; await pull(true); go('home'); access(true); chime(); } else { note = 'Check your email to confirm your account, then sign in here.'; go('signin', { email: em }); }
  }, off);
  if (f === 'signin') cloud.auth.signInWithPassword({ email: em, password: pw }).then(async ({ data, error }) => { if (error) return bad(error.message); user = data.user; note = ''; await pull(); go(base()); access(true); }, off);
  if (f === 'newpass') cloud.auth.updateUser({ password: pw }).then(async ({ data, error }) => { if (error) return bad(error.message); user = data.user; await pull(); go(base()); toast('Password saved'); }, off);
});
document.addEventListener('change', e => { if (e.target.id === 'ph') readPhoto(e.target.files[0]); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); if (e.key === 'Enter' && e.target.id === 'nm') ACT.saveWho(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && pushT) flush(); if (document.visibilityState === 'visible') { ticks(); if (V === 'home' && !P.busy) draw(true); } });
window.addEventListener('focus', () => { if (user && S.profile && !S.unlocked) access(true); });

/* ---------- start ---------- */
async function boot() {
  let recover = false;
  if (cloud) try {
    cloud.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') { recover = true; go('newpass'); } });
    const { data } = await cloud.auth.getSession();
    if (data && data.session) { user = data.session.user; await pull(); access(true); }
    else if (S.uid) S = blank(); /* signed out elsewhere: don't show the last person's puppy */
  } catch (e) { fail(e); }
  if (recover) return;
  if (S.profile && !G[S.active]) S.active = S.first || 'shark';
  let want = null; try { want = new URLSearchParams(location.search).get('g'); } catch (e) {}
  if (want && G[want]) { S.active = want; if (S.profile && (!cloud || user)) return openG(want) ? go('meet', { g: want }) : go('home'); draft = S.profile ? { name: S.profile.name, coat: S.profile.coat, ears: S.profile.ears, age: S.profile.shown || 11 } : { name: '', coat: 'golden', ears: 'floppy', age: 11 }; return go('who'); }
  if (cloud && !user && S.profile && S.days.length) return go('signup');
  go(base());
}
boot();
})();
