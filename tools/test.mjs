// End-to-end checks for the app and the sales page, with Supabase mocked. Run: node tools/test.mjs [screenshot folder]
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), SHOTS = process.argv[2], errs = [];
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const ok = (c, m) => { if (!c) errs.push(m); };
const MOCK = `window.supabase={createClient(){
  const ld=()=>JSON.parse(localStorage.getItem('mockdb')||'{"rows":{},"session":null}'),sv=d=>localStorage.setItem('mockdb',JSON.stringify(d));
  return {auth:{onAuthStateChange(){},getSession:async()=>({data:{session:ld().session}}),
    signUp:async({email})=>{const d=ld();d.session={user:{id:'u_'+email,email}};d.rows['u_'+email]=d.rows['u_'+email]||{state:null,photos:{},unlocked:false};sv(d);return{data:{session:d.session,user:d.session.user},error:null}},
    signInWithPassword:async({email,password})=>{const d=ld();if(!d.rows['u_'+email]||password!=='password1')return{data:{},error:{message:'Invalid login credentials'}};d.session={user:{id:'u_'+email,email}};sv(d);return{data:{session:d.session,user:d.session.user},error:null}},
    signOut:async()=>{const d=ld();d.session=null;sv(d);return{}},resetPasswordForEmail:async()=>({}),updateUser:async()=>({data:{user:ld().session.user}})},
   from(){return{update(v){return{eq(){const d=ld();if(d.session)Object.assign(d.rows[d.session.user.id],JSON.parse(JSON.stringify(v)));sv(d);return Promise.resolve({error:null})}}},select(){return{eq(){return{single:async()=>{const d=ld();return{data:d.rows[d.session.user.id],error:null}}}}}}}},
   rpc:async()=>{if(localStorage.getItem('paid')){const d=ld();d.rows[d.session.user.id].unlocked=true;sv(d)}return{data:true}}}}};`;
const TYPE = { js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', html: 'text/html', ico: 'image/x-icon' };
const csp = fs.readFileSync(ROOT + '/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1];
const b = await chromium.launch();
async function mk(opt = {}) {
  const ctx = await b.newContext({ viewport: { width: opt.w || 390, height: opt.h || 800 }, acceptDownloads: true }), ev = [];
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname === 'trymypuppy.com') { let p = u.pathname; if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ status: 200, contentType: TYPE[f.split('.').pop()], headers: { 'content-security-policy': csp }, body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }); }
    if (u.pathname.endsWith('/site_events')) { ev.push(JSON.parse(r.request().postData() || '{}')); return r.fulfill({ status: 201, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '' }); }
    return r.abort();
  });
  const p = await ctx.newPage(); p.ev = ev;
  p.on('pageerror', e => errs.push((opt.n || '') + ' PAGE ERROR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errs.push((opt.n || '') + ' console: ' + m.text().slice(0, 200)); });
  if (opt.at) await p.clock.install({ time: new Date(opt.at) });
  await p.addInitScript(MOCK); return p;
}
const T = p => p.innerText('body'), S = p => p.evaluate(() => JSON.parse(localStorage.getItem('mypuppy-v1')));
let shotN = 0;
const shot = async (p, n) => { const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(o <= 0, 'sideways scroll on ' + n); if (SHOTS) await p.screenshot({ path: `${SHOTS}/${String(++shotN).padStart(2, '0')}-${n}.png`, animations: 'disabled' }); };
const URL_ = 'https://trymypuppy.com/app/';
async function who(p, name, g) { await p.click(`[data-first="${g}"]`); await p.fill('#nm', name); await p.click('[data-act=saveWho]'); }
async function round(p, good, bad) { await p.click('[data-ready]'); await p.clock.runFor(2700); for (let i = 0; i < good; i++) { await p.click('#tg'); await p.clock.runFor(200); } for (let i = 0; i < bad; i++) { await p.click('#to'); await p.clock.runFor(10600); } await p.clock.runFor(95000); }

/* 1. visitor: pretend round, real round, sign up, home, three free days, payment */
{ const p = await mk({ at: '2027-01-04T10:00:00', n: 'shark' });
  await p.goto(URL_ + '?a=aff_1&src=fb-groups'); await shot(p, 'pick'); await p.click('[data-first=shark]'); await p.click('[data-act=saveWho]'); ok((await T(p)).includes('Give your puppy a name'), 'name not required');
  await p.fill('#nm', 'Max'); await p.click('[data-coat=brown]'); ok(await p.inputValue('#nm') === 'Max', 'coat choice lost the name'); await shot(p, 'who'); await p.click('[data-act=saveWho]'); await shot(p, 'meet-shark');
  await p.click('[data-pretend]'); await shot(p, 'quote'); await p.click('[data-ready]'); await p.clock.runFor(2700);
  for (let i = 0; i < 700 && await p.$('#cue'); i++) { const c = await p.getAttribute('#cue', 'class').catch(() => ''); if (!await p.$('.frz')) { if (/good/.test(c)) { if (i < 40) await shot(p, 'play-good'); await p.click('#tg'); } else if (/bad/.test(c)) { await p.click('#to'); await shot(p, 'freeze'); } } await p.clock.runFor(100); }
  let t = await T(p); ok(/pretend puppy/.test(t), 'pretend note missing'); ok(!(await S(p)).days.length, 'pretend round counted'); await shot(p, 'done-pretend');
  await p.click('[data-back],[data-go=signup]'); await p.click('[data-back]'); await p.click('[data-start]'); await round(p, 9, 1);
  t = await T(p); ok(/9\s*times Max chose the toy/.test(t), 'score wrong: ' + t.slice(0, 200)); ok(/1 nip/.test(t), 'nip count'); ok((await S(p)).g.shark.pts === 4, 'points ' + (await S(p)).g.shark.pts); await p.click('[data-feel="0"]'); await shot(p, 'done-great');
  await p.click('[data-go=signup]'); await shot(p, 'signup'); await p.fill('#em', 'ali@example.com'); await p.fill('#pw', 'short'); await p.click('[type=submit]'); ok((await T(p)).includes('at least 8'), 'short password accepted');
  await p.fill('#pw', 'password1'); await p.click('[type=submit]'); await p.waitForSelector('#pup svg'); await p.clock.runFor(1500); await shot(p, 'home');
  const db = () => p.evaluate(() => JSON.parse(localStorage.getItem('mockdb')).rows['u_ali@example.com']); let r = await db();
  ok(r.state && r.state.g.shark.pts === 4 && r.state.profile.name === 'Max', 'progress not saved to account'); ok(!('unlocked' in r.state), 'unlocked leaked'); ok(r.affiliate_id === 'aff_1' && r.source === 'fb-groups', 'affiliate/source not saved'); ok(r.cur_day === 1, 'cur_day');
  ok(p.ev.some(e => e.event === 'signup') && p.ev.some(e => e.event === 'play'), 'events missing');
  await p.click('#pup'); ok((await p.innerText('#bub')).length > 3, 'no reply when petted'); await p.click('[data-life="1"]'); ok(await p.innerText('#life') === '1', 'life counter');
  await p.click('[data-help=""]'); await shot(p, 'help'); await p.click('.sheet [data-help=howler]'); await shot(p, 'help-night'); await p.keyboard.press('Escape'); ok(!await p.$('.sheet'), 'sheet stays open');
  await p.click('[data-tab=grem]'); await shot(p, 'gremlins'); ok(await p.$$eval('.pick.locked', a => a.length) === 5, 'other gremlins should be locked'); await p.click('[data-g=puddle]'); ok(/\$29/.test(await T(p)), 'locked gremlin should show price'); await shot(p, 'pay');
  const want = 'https://noumanibad.gumroad.com/l/mypuppy?wanted=true&email=ali%40example.com&a=aff_1&utm_source=fb-groups'; ok(await p.getAttribute('a.btn.y', 'href') === want, 'buy link ' + await p.getAttribute('a.btn.y', 'href'));
  await p.click('[data-back]'); await p.click('[data-tab=school]'); await shot(p, 'school'); await p.click('[data-skill=name]'); await shot(p, 'skill'); await p.click('[data-start]'); await round(p, 3, 6); ok(/3\s*good reps from Max/.test(await T(p)) && /6 misses/.test(await T(p)), 'skill result'); await shot(p, 'done-low');
  await p.click('[data-go=home]'); await p.click('[data-tab=me]'); await shot(p, 'me');
  for (const d of ['2027-01-05T18:30:00', '2027-01-06T18:30:00']) { await p.clock.setFixedTime(new Date(d)); await p.clock.install({ time: new Date(d) }).catch(() => {}); await p.reload(); await p.waitForSelector('#pup svg'); await p.click('[data-quick]'); await p.click('[data-start]'); await round(p, 10, 0); ok(/New record|Best round|beat yesterday/.test(await T(p)) === (d < '2027-01-06'), 'best quote on ' + d); await p.click('[data-go=home]'); }
  ok((await S(p)).days.length === 3, 'days ' + (await S(p)).days.length); ok(!/three free days/.test(await T(p)), 'locked too early');
  await p.clock.setFixedTime(new Date('2027-01-07T09:00:00')); await p.reload(); await p.waitForSelector('#pup svg'); ok(/three free days are done/.test(await T(p)), 'no lock on day 4'); await shot(p, 'locked');
  await p.click('[data-act=paid]'); await p.waitForTimeout(200); ok(/No payment found/.test(await T(p)), 'false unlock'); await p.evaluate(() => localStorage.setItem('paid', 1)); await p.waitForTimeout(100); await p.click('[data-act=paid]'); await p.waitForSelector('[data-quick]'); await p.click('[data-tab=grem]'); ok(!await p.$('.pick.locked'), 'still locked after paying');
  await p.click('[data-tab=me]'); await p.click('[data-go=card]'); await shot(p, 'card'); const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-act=share]')]); if (SHOTS) await dl.saveAs(SHOTS + '/shared-card.png'); await p.click('[data-back]');
  await p.click('[data-act=signout]'); await p.waitForSelector('[data-first]'); await p.click('[data-go=signin]'); await p.fill('#em', 'ali@example.com'); await p.fill('#pw', 'wrongpass'); await p.click('[type=submit]'); await p.waitForTimeout(100); ok(/Invalid/.test(await T(p)), 'wrong password'); await p.fill('#pw', 'password1'); await p.click('[type=submit]'); await p.waitForSelector('#pup svg'); ok((await S(p)).g.shark.pts > 8 && (await S(p)).unlocked, 'progress lost after sign in');
  await p.context().close(); }

/* 2. potty clock as a visitor */
{ const p = await mk({ at: '2027-01-04T14:00:00', n: 'potty' }); await p.goto(URL_ + '?g=puddle'); await p.fill('#nm', 'Luna'); await p.click('[data-age="8"]'); await p.click('[data-act=saveWho]'); await shot(p, 'meet-potty'); await p.click('[data-go=pset]'); await shot(p, 'potty-set'); await p.click('[data-ago="30"]'); ok(/30 min/.test(await T(p)), 'potty countdown ' + (await T(p)).slice(0, 120)); await shot(p, 'potty-clock');
  await p.click('[data-start]'); await shot(p, 'potty-trip'); await p.click('[data-went]'); await shot(p, 'potty-treat'); await p.click('[data-act=treated]'); ok(/1\s*outside today/.test(await T(p)), 'potty result'); await shot(p, 'potty-done'); await p.click('[data-go=signup]'); await p.fill('#em', 'l@example.com'); await p.fill('#pw', 'password1'); await p.click('[type=submit]'); await p.waitForSelector('#pup svg'); await p.click('[data-quick]'); await p.click('[data-act=accident]'); ok(/Accident right now/.test(await T(p)), 'accident help'); await p.keyboard.press('Escape'); ok((await S(p)).pot.adj === -15, 'gap not shortened'); await p.clock.runFor(46 * 6e4); ok(/Time to go out/.test(await T(p)), 'clock does not finish: ' + (await T(p)).slice(0, 150)); await p.context().close(); }

/* 3. crate and bedtime */
{ const p = await mk({ at: '2027-01-04T21:30:00', n: 'crate' }); await p.goto(URL_); await who(p, 'Rex', 'escape'); await shot(p, 'meet-crate'); await p.click('[data-start]'); await p.click('[data-ready]'); await shot(p, 'crate'); for (let i = 0; i < 3; i++) { await p.click('[data-calm=start]'); await p.clock.runFor(5300); if (!i) await shot(p, 'crate-open'); await p.click('[data-calm=next]'); } ok(/3\/3/.test(await T(p)) && /Next target: 10 sec/.test(await T(p)), 'crate result'); ok((await S(p)).g.escape.step === 1, 'crate target'); await shot(p, 'crate-done'); await p.context().close();
  const q = await mk({ at: '2027-01-04T21:30:00', n: 'night' }); await q.goto(URL_); await who(q, 'Bella', 'howler'); await q.click('[data-start]'); await q.click('[data-ready]'); await shot(q, 'night'); for (let i = 0; i < 5; i++) await q.click('[data-act=nextNight]'); ok(/Goodnight, both/.test(await T(q)), 'night end'); await shot(q, 'goodnight'); await q.click('[data-go=signup]'); await q.fill('#em', 'b@example.com'); await q.fill('#pw', 'password1'); await q.click('[type=submit]'); await q.waitForSelector('#pup svg'); await q.clock.runFor(1500); await shot(q, 'home-night'); await q.clock.setFixedTime(new Date('2027-01-05T07:30:00')); await q.reload(); await q.waitForSelector('#pup svg'); ok(/How was last night/.test(await T(q)), 'morning prompt'); await q.click('[data-quick]'); await shot(q, 'wake'); await q.click('[data-wake="1"]'); ok(/1\s*wake-up last night/.test(await T(q)), 'wake result'); await q.context().close(); }

/* 4. an account from the earlier 90-day version keeps its puppy; a tamed gremlin sleeps and hangs on the wall */
{ const p = await mk({ at: '2027-01-04T12:00:00', n: 'old' }); await p.goto('https://trymypuppy.com/config.js'); await p.evaluate(() => { localStorage.setItem('mockdb', JSON.stringify({ session: { user: { id: 'u_o@x.com', email: 'o@x.com' } }, rows: { 'u_o@x.com': { unlocked: true, photos: { 1: 'x' }, state: { rev: 9, cur: 2, done: { 1: {} }, profile: { name: 'Craze', age: 10, start: '2026-11-15', concerns: ['potty'], story: 'x' } } } } })); });
  await p.goto(URL_); await p.waitForSelector('#pup svg'); let s = await S(p); ok(s.v === 2 && s.profile.name === 'Craze' && s.active === 'puddle' && s.unlocked && s.old.profile.story === 'x', 'old account not carried over');
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('mypuppy-v1')); s.active = 'shark'; s.rev += 5; const log = {}; for (let i = 1; i < 20; i++) log['2026-12-' + String(12 + i).padStart(2, '0')] = { p: 4, good: 6 + i, bad: Math.max(0, 9 - i / 2 | 0), life: Math.max(0, 6 - i / 3 | 0), n: 1 }; s.g = { shark: { pts: 97, ease: 0, best: 30, step: 0, log }, howler: { pts: 100, ease: 0, best: 0, step: 0, log: {} } }; localStorage.setItem('mypuppy-v1', JSON.stringify(s)); });
  await p.reload(); await p.waitForSelector('#pup svg'); await p.clock.runFor(1000); await shot(p, 'home-late'); await p.click('[data-quick]'); await p.click('[data-start]'); await round(p, 12, 0); ok(/You tamed the Land Shark/.test(await T(p)), 'taming message'); await shot(p, 'tamed'); await p.click('[data-tab],[data-go=home]'); await p.click('[data-tab=me]'); await shot(p, 'me-late'); await p.context().close(); }

/* 5. sales page */
for (const [w, n] of [[390, 'phone'], [1280, 'desk']]) { const p = await mk({ w, h: 900, n: 'landing' }), B = 'https://noumanibad.gumroad.com/l/mypuppy?wanted=true';
  await p.goto('https://trymypuppy.com/?a=aff_9'); const L = await p.$$eval('a.buy', a => a.map(x => x.getAttribute('href'))); ok(L.length >= 2 && L.every(h => h.startsWith(B) && h.includes('a=aff_9')), 'landing buy links ' + L); const A = await p.$$eval('a[href*="/app/"]', a => a.map(x => x.getAttribute('href'))); ok(A.length >= 6 && A.every(h => /^\/app\/(\?g=\w+)?$/.test(h)), 'landing app links ' + A);
  ok(!/90[- ]day pass|13 stages/i.test(await T(p)), 'old offer still on the sales page'); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(o <= 0, 'landing overflow ' + n); if (SHOTS) await p.screenshot({ path: `${SHOTS}/landing-${n}.png`, fullPage: true }); await p.context().close(); }
await b.close(); console.log(errs.length ? errs.join('\n') : 'ALL OK'); process.exit(errs.length ? 1 : 0);
