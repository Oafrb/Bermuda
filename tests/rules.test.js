/* The rules are written twice: in js/game/ for one phone, and in js/referee.js for friends. This plays the same games by both and
   stops at the first go where they part. Run it with `node --test`; there is nothing to install.

   Both run as they are. The screen, the sound and three.js are replaced by a stand-in that swallows everything, and every
   animation ends the moment it starts. Each go begins from the same position on both sides, with the same dice and the same answers. */
'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const file = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
/* the solo game's own files, in the order the page loads them */
const SOLO = [...file('index.html').matchAll(/<script src="(js\/game\/[^"?]+)/g)].map(m => m[1]);
const GAMES = 12, LONGEST_GAME = 400; /* and twice as many on the first map, the only one with everything on it: pirates who bargain, chance, the monsoon; and four times on the night map, where catches are rare */

/* a stand-in: whatever is asked of it is another stand-in, unless it has been told otherwise; as a number it is 0, as a list it is empty */
const nothing = () => {
  const f = Object.setPrototypeOf(function () { }, null); delete f.name; delete f.length;
  return new Proxy(f, {
    get: (o, k) => k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? () => [][Symbol.iterator]() : Object.hasOwn(o, k) ? o[k] : o[k] = nothing(),
    apply: nothing, construct: nothing,
  });
};

/* chance, the same for both: a number depends only on the game, the go, the answers so far and how many were drawn since the last fresh start */
const luck = { seed: 0, k: 0, draw() { let h = Math.imul(luck.seed ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(++luck.k, 0xc2b2ae35); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); h = Math.imul(h ^ h >>> 12, 0x297a2d39); return ((h ^ h >>> 15) >>> 0) / 4294967296; }, fresh() { luck.k = 0; } };
const R = { rnd: n => Math.floor(luck.draw() * n), coin: () => luck.draw() };

/* one page with one map. The solo board is as long as the screen allows, 1.12 to 1.5; the referee's is always 1.2. How tall a phone 1000 wide is for each: */
const tall = long => 104 + 1000 * (long * 24.5 + 1.35) / 19.45;
function blank(map, high = tall(1.2), kept) {
  /* with every star won, so that the people on this phone can buy all that friends can */
  const store = { 'bermuda-map': map, 'bermuda-stars': JSON.stringify(Object.fromEntries(['bermuda', 'banana', 'slick', 'mayhem', 'volcano', 'triple', 'pirates', 'night', 'shark'].map(k => [k, 3]))), ...kept }, page = vm.createContext({
    THREE: nothing(), document: nothing(), navigator: {}, location: { hash: '', protocol: 'file:', search: '', pathname: '/' }, innerWidth: 1000, innerHeight: high, devicePixelRatio: 1,
    localStorage: { getItem: k => store[k] ?? null, setItem() { }, removeItem() { } }, sessionStorage: { getItem: () => null, setItem() { }, removeItem() { } }, matchMedia: () => ({ matches: false }), getComputedStyle: () => ({}),
    crypto, structuredClone, performance, TextEncoder, TextDecoder, console, setTimeout() { }, clearTimeout() { }, setInterval() { }, clearInterval() { }, requestAnimationFrame() { }, addEventListener() { },
    Image: nothing(), Path2D: nothing(), FontFace: class { load() { return new Promise(() => { }); } }, ResizeObserver: nothing(), luck,
  });
  page.window = page; vm.runInContext('Math.random = luck.draw', page);
  return page;
}
function open(map, high, kept) {
  const page = blank(map, high, kept);
  /* one line let into each file as it is read, so that the test can see and steer what is inside */
  const load = (name, after, add) => { const code = file(name); assert.equal(code.split(after).length, 2, `${name} should have exactly one "${after}"`); vm.runInContext(code.replace(after, () => after + add), page, { filename: name }); };
  load('js/maps.js', "'use strict';", ''); load('js/referee.js', "'use strict';", 'window.referee=code=>eval(code);');
  /* the solo game's files share one scope, as they do on the page. Here they are run as one, because Node is slow to look up a name shared between scripts */
  vm.runInContext(`(()=>{${SOLO.map(file).join('\n')}\nwindow.inside=code=>eval(code)})()`, page, { filename: 'js/game' });
  return page;
}
/* no waiting, no thrown dice, and a stop at the end of each go */
const STEADY = `
  throwDice=async n=>{luck.fresh();return[n||1+rnd(6)]};
  {const h=stalk;stalk=()=>{luck.fresh();return h()};const a=choose,b=target4cpu,c=wander,g=beams,d=begin,e=card;window.told=()=>!!answer&&buttons===1;let buttons=0;card=(t,x,b=[],art)=>{buttons=b.length;return e(t,x,b,art)};choose=()=>{luck.fresh();return a()};target4cpu=i=>{luck.fresh();return b(i)};beams=first=>{if(!first)luck.fresh();return g()};wander=(i,far,first)=>{if(!first)luck.fresh();return c(i,far,first)};
   window.ended=false;window.play1=s=>{G=s;plan=[];token++;ended=false;tweens=[];tweens.push=t=>{t.f(1);luck.fresh();t.r()};begin=()=>{ended=true};lay();luck.fresh();d()};win=async p=>{G.over=p;ended=true}}
  enter=banner=()=>{}`;

const SEAT = { human: 'you', bot: 'cpu', off: 'off' }, near = v => Math.round(v * 1e6) / 1e6 + 0;
/* everything in a position that the rules look at */
const position = G => ({
  turn: G.turn, first: G.first, over: G.over ?? null, last: G.last ?? null, level: G.level, round: G.round, sold: G.sold.map(l => l.map(s => [...s])), lost: [...G.lost], swept: [...G.swept], boom: [...G.boom], anchor: [...G.anchor], wet: G.wet, cash: [...G.cash], stock: [...G.stock], hold: [...G.hold], pirate: [...G.pirate], aim: [...G.aim], cops: G.cops.map(c => ({ at: c.at, to: [...c.to], gone: c.gone || 0, fresh: !!c.fresh })), sharks: G.sharks.map(s => ({ at: s.at, prey: s.prey })), storms: [G.tri, ...G.more].map(q => [...q].map(near)),
  boats: G.boats.map(b => ({ id: b.id, p: b.p, n: b.n, at: b.at, port: b.port ?? null, slot: b.port == null ? null : b.slot, last: b.last, hold: [...b.hold], tank: !!b.tank, fast: !!b.fast, sub: !!b.sub, deep: !!b.deep, war: !!b.war, gone: b.gone || 0, sunk: !!b.sunk, fresh: !!b.fresh })),
});
/* let everything under way finish; a card with one button only tells the player something, so press it */
const settle = async page => { do await new Promise(done => setImmediate(done)); while (page.told() && (page.inside('answer(0)'), true)); };

/* the same question, put by both, with the same answer given to both */
async function goBoth(page, G, seed) {
  const { Go } = page.Referee, solo = page.inside, tell = k => { luck.seed = seed * 64 + k; luck.fresh(); };
  /* the referee's go, noting each question and its answer */
  const mark = Go.prototype.mark, auto = Go.prototype.auto, patrol = Go.prototype.patrol, nick = Go.prototype.nick, fire = Go.prototype.fire; let out = false;
  /* and whether the police, out on their round, catch anyone */
  Go.prototype.patrol = function () { out = true; try { return patrol.call(this); } finally { out = false; } }; Go.prototype.nick = function (b) { if (out) seen.caught = (seen.caught || 0) + 1; return nick.call(this, b); };
  Go.prototype.fire = function (b) { seen['fired on'] = 1; return fire.call(this, b); };
  Go.prototype.mark = function (k, make) { luck.fresh(); return mark.call(this, k, make); }; Go.prototype.auto = function (need) { if (need.k !== 'offer') luck.fresh(); /* solo decides on a pirate's offer in the same breath as the raid */ return auto.call(this, need); };
  const asked = []; let go;
  try {
    tell(0); go = new Go(G, [], R);
    while (go.need) {
      const need = go.need, n = asked.length + 1; tell(n);
      /* the buttons on the yard's card, in order: what this ship can still have done to it, a new ship where they are sold, and no */
      const ship = need.k === 'yard' && go.G.boats[need.b], jobs = ship && go.G.cash[ship.p] >= page.referee('FEE') ? page.referee('jobs')(ship, go.G) : [], buys = !ship ? [] : [...jobs, ...go.roomy(ship.port, ship) ? [3] : [], 2];
      const pick = need.k === 'sail' ? R.rnd(need.opts.length) : need.k === 'yard' ? R.rnd(buys.length) : need.k === 'offer' ? Math.min(1, R.rnd(5)) : need.k === 'aim' ? R.rnd(4) : 0;
      luck.fresh(); asked.push({ k: need.k, pick, of: need.k === 'sail' ? need.opts.map(o => [o.b, o.port ?? null, o.slot ?? null, ...o.path]) : null });
      go.answer(need.k === 'roll' ? {} : need.k === 'sail' ? { o: pick } : need.k === 'aim' ? go.gust(need.i, pick) : { a: need.k === 'yard' ? buys[pick] : pick });
    }
  } finally { Object.assign(Go.prototype, { mark, auto, patrol, nick, fire }); }
  /* and the solo game's */
  const s = structuredClone(G); s.seats = s.seats.map(k => SEAT[k]); s.over = null; s.boats.forEach(b => { b.prev = -1; b.log = []; });
  tell(0); page.play1(s); await settle(page);
  for (const [i, q] of asked.entries()) {
    assert.equal(solo(`ended?'end':answer?'card':phase`), { roll: 'roll', sail: 'pick', yard: 'card', offer: 'card', aim: 'aim' }[q.k], `question ${i + 1} is "${q.k}" for the referee`);
    if (q.of) assert.deepEqual(JSON.parse(solo('JSON.stringify(OPTS.map(o=>[o.b.id,o.port??null,o.slot??null,...o.path]))')), q.of, 'where the ships can go');
    tell(i + 1);
    if (q.k === 'roll') solo('toss()'); else if (q.k === 'sail') solo(`sendOff(OPTS[${q.pick}])`);
    else if (q.k === 'aim') solo(`{const [x,z]=hurl(aiming,${q.pick});aimers({x,z})}`); else solo(`answer(${q.pick})`);
    await settle(page);
  }
  assert.ok(solo('ended'), 'the solo go should be over when the referee’s is, but it is at "' + solo('phase') + '"');
  assert.deepEqual(position(solo('G')), position(go.G));
  return { G: go.G, tape: go.tape };
}
const MAPS = open('bermuda').MAPS.map(M => M.id), SEATS = [['human', 'bot', 'bot', 'off'], ['bot', 'bot', 'bot', 'bot'], ['human', 'human', 'off', 'off'], ['off', 'human', 'bot', 'human']];
const seen = {};
for (const map of MAPS) test(map + ': solo and online play alike', async () => {
  const page = open(map); page.inside(STEADY);
  assert.ok(Math.abs(page.inside('LONG') - page.Referee.MAP.LONG) < 1e-9, 'both boards should be the same length');
  for (let game = 0; game < ({ bermuda: 2, night: 4 }[map] || 1) * GAMES; game++) {
    const seats = SEATS[game % SEATS.length], seed = (MAPS.indexOf(map) * 100 + game) * 1000;
    luck.seed = seed; luck.fresh(); const level = [1, 2, 0][game % 3]; let G = page.Referee.newGame(seats, R, level);
    luck.fresh(); page.inside(`grade=${level};G.seats=${JSON.stringify(seats.map(k => SEAT[k]))};start()`); assert.deepEqual(position(page.inside('G')), position(G), 'how a game begins');
    for (let n = 1; G.over === null && n < LONGEST_GAME; n++) {
      const at = `${map}, game ${game + 1}, go ${n}`; let done;
      try { done = await goBoth(page, G, seed + n); } catch (e) { e.message = `Solo (actual) and online (expected) differ: ${at}\n${e.message}`; throw e; }
      const was = G; G = done.G; for (const t of done.tape) seen[t.k] = (seen[t.k] || 0) + 1;
      if (was.anchor.some((a, p) => a && !G.anchor[p])) seen['held by an anchor'] = 1; if (was.boom.some((k, p) => k && !G.boom[p])) seen['sold for double'] = 1; if (G.over !== null && G.round > 50) seen['out of turns'] = 1; if (G.level === 2 && was.seats[was.turn] === 'bot') seen['a deadly bot'] = 1;
      if (done.tape.some(t => t.k === 'shark' && t.now.some(s => s.bite >= 0))) seen['sunk by the shark'] = 1;
      if (was.cops.some((c, i) => !c.gone && G.cops[i].gone)) seen['police lost'] = 1; if (G.boats.length > was.boats.length) seen['new ship'] = 1; for (const k of ['sub', 'war']) if (G.boats.some(b => b[k])) seen[k] = 1; if (was.boats.some((b, i) => b.deep && b.port == null && G.boats[i].sub)) seen['under water'] = 1;
      if (was.cops.length && G.turn !== G.first && was.boats.some((b, i) => b.p === was.turn && b.hold.length && !G.boats[i].gone && G.boats[i].port != null) && was.stock[0] < G.stock[0]) seen['caught beside the police'] = 1;
    }
  }
});
test('the police catch a ship on their step or one ahead of them, and not one behind', () => {
  const page = open('night'), next = JSON.parse(page.inside('JSON.stringify(NEXT)')); let behind = 0;
  next.forEach((ahead, at) => next.forEach((_, ship) => {
    const cops = [{ at }], caught = at === ship || ahead.includes(ship); if (!caught && next[ship].includes(at)) behind++;
    assert.equal(page.Referee.Go.prototype.watched.call({ G: { cops } }, ship), caught, `online, police on ${at}, ship on ${ship}`);
    assert.equal(page.inside(`G.cops=${JSON.stringify(cops)};watched(${ship})`), caught, `solo, police on ${at}, ship on ${ship}`);
  }));
  assert.ok(behind, 'some steps should lie behind the police');
});
test('the fixed numbers are the same', () => {
  for (const map of MAPS) { const page = open(map); for (const k of ['CATCH', 'APART', 'FAN', 'GOAL', 'ROOM', 'SPURT', 'LEAN', 'TIER', 'DRAG', 'FEE', 'LOST', 'AWOL', 'RANSOM', 'SUNK', 'PRICE', 'PAY', 'POLICE', 'BEAT', 'TICKET', 'BOAT', 'MOST', 'SHARK', 'SCENT', 'FLEE', 'HEADINGS', 'TURNS', 'KIND', 'LEVELS']) assert.equal(page.inside(`JSON.stringify(${k})`), page.referee(`JSON.stringify(${k})`), `${k} on ${map}`); }
});
test('only a speedster sails further than it rolled, at every level of bot', () => {
  for (const map of MAPS) { const page = open(map); for (const level of [0, 1, 2]) for (const seat of ['cpu', 'you']) {
    const far = JSON.parse(page.inside(`G=fresh();G.level=${level};G.seats=G.seats.map(()=>'${seat}');JSON.stringify([1,2,3,4,5,6].map(n=>G.boats.map(b=>[{},{fast:true},{tank:true},{sub:true},{war:true}].map(k=>{const s={...b,...k};return[legs(s,n),Math.max(0,...routes(s,legs(s,n)).map(o=>o.path.length))]}))))`));
    far.forEach((ships, i) => ships.forEach(kinds => kinds.forEach(([may, went], k) => { const n = i + 1; assert.equal(may, k === 1 ? n + 2 : k === 2 ? Math.max(1, n - 2) : n, `${map}, level ${level}, ${seat}, a roll of ${n}`); assert.ok(went <= may, `${map}: ${went} steps from a roll of ${n}`); })));
  } }
});
test('a storm keeps a ship for one go where players start with one ship, and for five elsewhere', () => {
  for (const map of MAPS) { const page = open(map); assert.equal(page.inside('LOST'), ['mayhem', 'lesson'].includes(map) ? 1 : 5, map); assert.equal(page.inside('AWOL'), 5, map); }
});
test('those games had everything in them', () => { for (const k of ['die', 'sail', 'aim', 'wind', 'luck', 'raid', 'offer', 'mood', 'yard', 'rocks', 'beam', 'caught', 'caught beside the police', 'police lost', 'new ship', 'sub', 'war', 'under water', 'fired on', 'held by an anchor', 'sold for double', 'out of turns', 'a deadly bot', 'shark', 'sunk by the shark']) assert.ok(seen[k], 'nothing of this kind happened: ' + k); });
test('the shipyard costs what the maps can earn, and both sides know as many colours', () => {
  const page = open('bermuda'), all = JSON.parse(page.inside('JSON.stringify(WARES)')); assert.equal(Object.values(all).flat().reduce((t, w) => t + w[1], 0), 3 * MAPS.filter(m => m !== 'lesson').length);
  assert.equal(page.inside('PAINTS.length'), page.referee('PAINTS')); assert.ok(all.f.length <= 10 && all.s.length <= 10, 'an outfit has room for nine flags and nine stickers');
  const dyes = JSON.parse(page.inside('JSON.stringify(DYES)')); for (const [name, , art, long] of [...all.f.slice(1), ...all.s.slice(1)]) for (const [dye, path, line] of [...art, ...long ? long[2] : []]) assert.ok(dyes[dye] && /^M[-\d.\sa-zA-Z]+$/.test(path) && !/NaN|undefined/.test(path) && (line === undefined || line > 0), name);
  const dots = JSON.parse(page.inside('JSON.stringify(DOTS)')); for (const [k, w, h] of [['f', 15, 10], ['s', 11, 11]]) for (const [name] of all[k].slice(1)) { const rows = dots[name]; assert.ok(rows.length <= h && rows.every(l => l.length === rows[0].length && l.length <= w && [...l].every(c => c === '.' || dyes[c])), name); }
  const looks = JSON.parse(page.inside('JSON.stringify(FLAGS.map((_,f)=>STICKERS.map((_,s)=>{const n=lookOf(f,s);return[n,flagOf(n),stickerOf(n)]})))')); looks.forEach((l, f) => l.forEach(([n, a, b], s) => { assert.deepEqual([a, b], [f, s]); if (f < 7 && s < 7) assert.equal(n, f * 7 + s, 'outfits saved when there were six of each'); }));
});
test('the code for trying things out gives 999 stars to copies of the saves, and leaves the real ones alone', () => {
  const store = { 'bermuda-stars': '{"bermuda":3}', 'bermuda-won-save-2': '["volcano"]', 'bermuda-slot': '2' }, was = { ...store };
  /* the page as it loads with what the phone keeps, and then writes to it */
  const load = () => { const page = open('bermuda', undefined, store); Object.assign(page.localStorage, { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } }); page.location.reload = () => { }; return page; };
  const see = (page, code) => JSON.parse(page.inside(`JSON.stringify(${code})`));
  let page = load(); assert.deepEqual(see(page, '[slot,starSum()]'), [2, 1]); page.inside('tryOut()');
  page = load(); assert.deepEqual(see(page, '[slot,starSum(),purse(),wins()]'), [2, 999, 999, ['volcano']]);
  page.inside("write('bermuda-bought',['c'+PAINTS.findIndex(q=>q[2]===1)]);award('night',3);wipe(1)"); assert.equal(see(page, 'purse()'), 998);
  for (const k in was) assert.equal(store[k], was[k], k);
  page.inside('tryOut()'); assert.deepEqual(store, was); assert.deepEqual(see(load(), '[slot,starSum()]'), [2, 1]);
});
test('stars unlock the ships one after another, bots know what the map says, and friends know them all', async () => {
  const page = open('mayhem'), store = {}, see = code => JSON.parse(page.inside(`JSON.stringify(${code})`)); page.inside(STEADY);
  Object.assign(page.localStorage, { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } });
  page.inside("G=fresh();G.seats=['you','cpu','cpu','off'];G.boats=[{p:0,hold:[]},{p:1,hold:[]}]"); const win = (...n) => { store['bermuda-stars'] = JSON.stringify(Object.fromEntries(n.map((v, i) => [MAPS[i], v]))); };
  for (const [won, open] of [[[], []], [[1], []], [[2], [0]], [[3, 1], [0]], [[3, 2], [0, 1]], [[3, 3, 3], [0, 1, 4]], [[3, 3, 3, 3, 2], [0, 1, 4, 5]]]) { win(...won); assert.deepEqual(see('jobs(G.boats[0])'), open, won.join()); assert.deepEqual(see('jobs(G.boats[1])'), [0, 1], 'a bot on the fourth map'); }
  assert.deepEqual([...page.referee("jobs({p:0},{seats:['human','bot']})")], [0, 1, 4, 5]); assert.deepEqual([...page.referee("jobs({p:1},{seats:['human','bot']})")], [0, 1]);
  assert.deepEqual([...MAPS.map(m => open(m).CHART.tier || 0)], [0, 1, 1, 2, 2, 2, 3, 4, 4, 0], 'no fewer from one map to the next');
});
test('the ship chosen in the shipyard stays there while it is painted and dressed', () => {
  const page = open('bermuda'), see = code => JSON.parse(page.inside(`JSON.stringify(${code})`)); page.inside('drawYard=()=>{};G=fresh();yardRoom();ware(1)'); assert.deepEqual(see('[docked,yard.try]'), [1, 1]);
  for (const k of ['c', 'f', 's']) { page.inside(`shelf('${k}');ware(2)`); assert.equal(page.inside('docked'), 1, k); } page.inside("shelf('k')"); assert.equal(page.inside('yard.try'), 1);
  page.inside('shutYard();yardRoom()'); assert.equal(page.inside('yard.try'), 1, 'and when it is opened again'); page.inside('ware(1)'); assert.deepEqual(see('[docked,yard.try]'), [-1, -1], 'a second tap puts the plain ship back');
});
test('a win says which ships it has unlocked', async () => {
  const page = open('bermuda'), store = { 'bermuda-stars': '{"banana":1}', 'bermuda-won': '["banana"]' }; page.inside(STEADY.replace(/;win=async.*?ended=true}/, ''));
  Object.assign(page.localStorage, { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } });
  page.inside("finale=(p,o)=>{window.told1=o.opens};G=fresh();G.seats=['you','cpu','off','off']"); await page.inside('win(0)'); assert.deepEqual([...page.told1], ['Tanker']); await page.inside('win(0)'); assert.deepEqual([...page.told1], []);
});
test('people who play together have everything, and leave the save as it was', async () => {
  const page = open('bermuda'), store = { 'bermuda-paints': '[4,1,2,3]' }, see = code => JSON.parse(page.inside(`JSON.stringify(${code})`)); page.inside(STEADY.replace(/;win=async.*?ended=true}/, ''));
  Object.assign(page.localStorage, { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } });
  page.inside("drawYard=()=>{};G=fresh();G.seats=['you','cpu','off','off'];G.boats=[{p:0,hold:[]},{p:1,hold:[]}];flags()"); assert.deepEqual(see("[known(0),owns('c',14),owns('f',6),HUE]"), [0, false, false, [4, 1, 2, 3]]);
  page.inside("G.seats=['you','you','cpu','off'];flags()"); assert.deepEqual(see("[known(0),known(1),known(2),owns('c',9),owns('f',6),owns('s',6),HUE]"), [4, 4, 0, true, true, true, [4, 1, 2, 3]]);
  /* the second person's ship: turquoise, with the skull and the jaws. The first keeps its own */
  const save = JSON.stringify(store); page.inside("yard={p:1,tab:'c',try:-1};wearIt('c',9);wearIt('f',6);wearIt('s',6);yard=null"); assert.deepEqual(see('[HUE,WEAR[TINT[1]],WEAR[TINT[0]]??0]'), [[4, 9, 2, 3], 48, 0]);
  page.inside('finale=(p,o)=>{window.told2=[o.got,!!o.news,o.opens.length]}'); await page.inside('win(1)'); assert.deepEqual([...page.told2], [0, false, 0]);
  delete store['bermuda-8']; assert.deepEqual(Object.keys(store).sort(), ['bermuda-paints', 'bermuda-together']); assert.equal(JSON.stringify({ 'bermuda-paints': store['bermuda-paints'] }), save);
  page.inside("G=fresh();G.seats=['you','cpu','off','off'];flags()"); assert.deepEqual(see("[known(0),outfit(),HUE]"), [0, 0, [4, 1, 2, 3]]);
});
test('after a game the host can take everyone back to the waiting room', async () => {
  const { Room, newKey } = open('banana').Referee, key = newKey(), line = () => ({ got: [], say(m) { this.got.push(m); }, bye() { } }), last = l => l.got.filter(m => m.t === 'state').pop();
  const room = new Room(await Room.fresh(key), () => { }), host = line(), guest = line(); await room.admit(host, JSON.stringify({ t: 'hi', key })); await room.admit(guest, '{"t":"join"}');
  room.hear(host, '{"t":"start"}'); room.hear(host, '{"t":"regroup"}'); assert.equal(room.r.phase, 'play', 'not in the middle of a game');
  room.r.phase = 'over'; room.go = null; room.hear(guest, '{"t":"regroup"}'); assert.equal(room.r.phase, 'over', 'only the host');
  room.hear(host, '{"t":"regroup"}'); assert.equal(last(guest).phase, 'lobby'); assert.deepEqual([...last(guest).who], ['human', 'human', 'open', 'open']);
  room.hear(guest, '{"t":"wear","n":10}'); assert.equal(last(host).wear[1], 10); const page = open('bermuda'); for (let n = -1; n < 205; n++) { room.lines.get(guest).n = 10; room.r.wear[1] = -9; room.hear(guest, `{"t":"wear","n":${n}}`); assert.equal(room.r.wear[1] === n, page.inside(`isLook(${n})`), 'outfit ' + n); } room.hear(host, '{"t":"start"}'); assert.equal(room.r.phase, 'play');
});
test('the tutorial shows everything in turn, and is soon won, whatever is bought at the yard', async () => {
  const page = open('lesson'), solo = page.inside; page.inside(STEADY);
  for (let game = 0; game < 9; game++) {
    luck.seed = 7000 + game; luck.fresh(); solo(`G.seats=[...PAIR];start();tutor()`); let taps = 0;
    while (solo('G.over') === null && taps < 200) {
      page.play1(solo('G')); await settle(page);
      while (!solo('ended') && taps++ < 200) { solo(`answer?answer(${game % 3}):phase==='roll'?toss():phase==='pick'?sendOff(next1(OPTS)[1]):aimers((([x,z])=>({x,z}))(hurl(aiming,${game % 4})))`); await settle(page); }
    }
    assert.equal(solo('G.over'), 0, 'the learner wins'); assert.ok(solo('G.round') <= 10, 'in a few turns, not ' + solo('G.round'));
    assert.deepEqual([...solo('G.learnt')].sort(), [...solo('Object.keys(TOPICS)')].sort());
  }
});
test('every map has a shipyard, and a game from before it had one goes on', async () => {
  for (const M of open('bermuda').MAPS) assert.equal(M.ports.some(P => P[4] === 'yard'), true, M.id);
  const page = open('volcano'), G = JSON.parse(JSON.stringify(page.Referee.newGame(['human', 'bot', 'off', 'off'], R, 1))), ports = page.Referee.MAP.PORTS; G.stock.pop(); G.aim = [30]; G.turn = G.first = 0; Object.assign(G.boats[0], { port: null, at: 40, hold: ['oil'] });
  const fine = q => { assert.equal(q.stock.length, ports.length); assert.deepEqual([...q.aim], []); const b = q.boats[0]; assert.equal(b.at, ports[b.port].at); assert.deepEqual([...b.hold], ['oil']); assert.equal(q.boats.filter(o => o.port === b.port && o.slot === b.slot).length, 1); };
  const solo = structuredClone(G); solo.seats = solo.seats.map(k => SEAT[k]); page.old1 = solo; page.inside('mend(window.old1)'); fine(page.inside('G'));
  const r = { ...await page.Referee.Room.fresh(page.Referee.newKey()), v: 24, phase: 'play', snap: G }, room = new page.Referee.Room(r, () => { }); fine(room.r.snap); assert.ok(room.need());
  /* and one from when Bermuda had a second market, with a ship at the yard, whose number is now too high */
  const less = open('bermuda'), old = JSON.parse(JSON.stringify(less.Referee.newGame(['human', 'bot', 'off', 'off'], R, 1))), home = less.Referee.MAP.PORTS; old.stock.push(0); Object.assign(old.boats[0], { port: 5, last: 5, at: 5, slot: 0 });
  const sound = q => { assert.equal(q.stock.length, home.length); for (const b of q.boats) assert.equal(b.at, home[b.port].at); }, mine = structuredClone(old); mine.seats = mine.seats.map(k => SEAT[k]); less.old1 = mine; less.inside('mend(window.old1)'); sound(less.inside('G'));
  sound(new less.Referee.Room({ ...await less.Referee.Room.fresh(less.Referee.newKey()), v: 24, phase: 'play', snap: old }, () => { }).r.snap);
  /* and one from a longer course with as many ports, where a ship lies on a step that is no more */
  const far = JSON.parse(JSON.stringify(less.Referee.newGame(['human', 'bot', 'off', 'off'], R, 1))); Object.assign(far.boats[0], { port: null, at: 999 }); const here = structuredClone(far); here.seats = here.seats.map(k => SEAT[k]); less.old1 = here; less.inside('mend(window.old1)'); sound(less.inside('G'));
  sound(new less.Referee.Room({ ...await less.Referee.Room.fresh(less.Referee.newKey()), v: 25, phase: 'play', snap: far }, () => { }).r.snap);
});
test('friends see how each ship is dressed', async () => {
  const { Room, newKey } = open('banana').Referee, key = newKey(), line = () => ({ got: [], say(m) { this.got.push(m); }, bye() { } }), last = l => l.got.filter(m => m.t === 'state').pop().wear;
  const room = new Room(await Room.fresh(key), () => { }), host = line(), guest = line(); await room.admit(host, JSON.stringify({ t: 'hi', key })); await room.admit(guest, '{"t":"join"}');
  room.hear(guest, '{"t":"wear","n":10}'); assert.deepEqual([...last(host)], [0, 10, 0, 0]); for (const n of [49, -1, 1.5, '"3"', null]) room.hear(guest, `{"t":"wear","n":${n}}`); assert.deepEqual([...last(host)], [0, 10, 0, 0]);
  room.hear(guest, '{"t":"leave"}'); assert.deepEqual([...last(host)], [0, 0, 0, 0]);
});
test('every map has the same lanes on every screen', () => {
  for (const map of MAPS) for (const long of [1.12, 1.5]) {
    const page = open(map, tall(long)), M = page.Referee.MAP;
    assert.equal(page.inside('JSON.stringify([NEXT,[...MARK],LOOP.map(q=>q.i).filter(i=>i>=0)])'), JSON.stringify([M.NEXT, [...M.MARK], M.LOOP.filter(i => i >= 0)]), map + ' at ' + long);
  }
});

test('a solo ship that jumps on another is told of its last step', async () => {
  const page = open('bermuda'); page.inside(STEADY); page.inside("G.seats=['you','cpu','off','off'];start()"); page.play1(page.inside('G'));
  for (const ms of [400, 340, 400 * .88, 340 * .88]) for (let n = 1; n <= 8; n++) {
    page.steps = 0; page.path = [...Array(n).keys()]; await page.inside(`run(G.boats[0],path,{ms:${ms},pounce:models[1],on(){steps++}})`); assert.equal(page.steps, n, `steps of a jump at ${ms} ms a step`);
  }
});
test('the pirates’ round is as long on every screen', () => {
  for (const map of MAPS) { const page = open(map, tall(1.5)); assert.equal(page.inside('LOOP.length'), page.Referee.MAP.LOOP.length, map); }
});
test('a friend who has gone is waited for once, then played for quickly until they are back', async () => {
  const { Room, newKey } = open('banana').Referee, key = newKey(), line = () => ({ got: [], say(m) { this.got.push(m); }, bye() { } }), wait = room => room.r.due - Date.now();
  const room = new Room(await Room.fresh(key), () => { }), host = line(), guest = line(); await room.admit(host, JSON.stringify({ t: 'hi', key })); await room.admit(guest, '{"t":"join"}');
  room.hear(host, '{"t":"start"}'); if (room.need().p === 0) { room.r.due = 1; while (room.need().p === 0) { room.r.due = 1; room.tick(); } }
  room.drop(guest); assert.ok(wait(room) > 20e3 && wait(room) <= 25e3, 'the first time, there is time to come back');
  room.r.due = 1; room.tick(); assert.equal(room.need().p, 1); assert.ok(wait(room) <= 5e3, 'after that, not long');
  const back = line(); await room.admit(back, JSON.stringify({ t: 'hi', key: guest.got.find(m => m.t === 'seat').key })); assert.ok(wait(room) > 35e3, 'someone who returns has time to look round');
  room.r.due = 1; room.tick(); if (room.need().p === 1) assert.ok(wait(room) > 80e3, 'and then as long as anyone');
});
test('nothing a friend’s phone sends can write on this page', () => {
  const clean = /m=JSON\.parse\(e\.data,(\(k,v\)=>.*?:v)\)\}catch/.exec(file('js/game/online.js')); assert.ok(clean, 'messages are cleaned as they are read');
  const read = text => JSON.parse(text, vm.runInNewContext(clean[1])); assert.deepEqual(read('{"bid":"<b>x</b>","hold":["oil"],"n":3}'), { bid: '', hold: ['oil'], n: 3 });
});
/* a phone may keep an old copy of a file for a while, unless its address changes with it */
test('every stamp matches its file, so that a phone never mixes old files with new', () => {
  assert.deepEqual(require('../tools/stamp.js'), [], 'out of date: run `node tools/stamp.js`');
  assert.deepEqual([...file('index.html').matchAll(/(?:src|href)="((?:js\/(?!lib\/)|css\/)[^"]*)"/g)].map(m => m[1]).filter(name => !/\?v=\w{10}$/.test(name)), [], 'files with no stamp');
});
/* two scripts may each have a function of the same name without a word of complaint, and the later one quietly takes the place of the earlier. Inside a strict block it is an error */
test('one after another, the files of the solo game never use a name twice', () => {
  assert.doesNotThrow(() => new vm.Script(`'use strict';{${['js/maps.js', ...SOLO].map(file).join('\n')}\n}`));
});
test('the page loads every file of the solo game, and everything it asks for is there', () => {
  assert.deepEqual([...SOLO].sort(), fs.readdirSync(path.join(__dirname, '..', 'js/game')).map(name => 'js/game/' + name).sort());
  const asked = [...file('index.html').matchAll(/(?:src|href)="([^"?#]+)/g)].map(m => m[1]), icons = JSON.parse(file('manifest.webmanifest')).icons.map(i => i.src);
  const inside = SOLO.flatMap(name => [...file(name).matchAll(/['"(]((?:js|audio|images|fonts|css)\/[\w./-]+\.\w+)/g)].map(m => m[1])), pictures = SOLO.flatMap(name => [...file(name).matchAll(/\btex\('([^']+)'/g)].map(m => 'images/' + m[1]));
  const sheet = [...file('css/game.css').matchAll(/url\(([^)#:]+)\)/g)].map(m => path.posix.join('css', m[1])).filter(name => /\.\w+$/.test(name));
  assert.ok(inside.length >= 4 && pictures.length === 2 && sheet.length === 1, 'the files asked for from inside were found');
  for (const name of [...asked, ...icons, ...inside, ...pictures, ...sheet]) assert.ok(fs.existsSync(path.join(__dirname, '..', name)), name);
});
/* On the page each file is a script of its own, so nothing that runs while it loads may call on a file further down */
/* a saved game plays without a signal only if everything it needs is kept: what the page names, and the rest, which sw.js lists or finds by the stamp */
test('the copy kept on a home screen has every file the game asks for', () => {
  const sw = file('sw.js'), named = vm.runInNewContext(/named = (page => .*);/.exec(sw)[1])(file('index.html')), also = vm.runInNewContext(/ALSO = (\[.*\]);/.exec(sw)[1]), kept = new Set([...named, ...also].map(name => name.split('?')[0]));
  for (const name of [...SOLO, 'js/maps.js', 'js/art.js', 'css/game.css', 'manifest.webmanifest', ...fs.readdirSync(path.join(__dirname, '..', 'js/lib')).filter(n => n !== 'peerjs.min.js').map(n => 'js/lib/' + n), ...fs.readdirSync(path.join(__dirname, '..', 'audio')).map(n => 'audio/' + n), ...fs.readdirSync(path.join(__dirname, '..', 'images')).map(n => 'images/' + n), ...fs.readdirSync(path.join(__dirname, '..', 'fonts')).filter(n => n.endsWith('.woff2')).map(n => 'fonts/' + n)]) assert.ok(kept.has(name), name);
  for (const name of also) assert.ok(fs.existsSync(path.join(__dirname, '..', name)), name);
  assert.ok(new RegExp(/STAMP='\(.*?\)'/.exec(sw)[0]).test(file('js/game/online.js')), 'the stamp of referee.js is where sw.js looks for it');
});
test('the files of the solo game load one after another on every map', () => {
  for (const map of MAPS) { const page = blank(map); for (const name of ['js/maps.js', ...SOLO]) vm.runInContext(file(name), page, { filename: name }); }
});
test('three saves keep apart, and the first is the one from when there was only one', () => {
  const store = { 'bermuda-stars': '{"bermuda":3}', 'bermuda-won': '["bermuda"]' }, page = open('bermuda');
  Object.assign(page.localStorage, { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } });
  const see = code => JSON.parse(page.inside(`JSON.stringify(${code})`)), all = () => see('[1,2,3].map(n=>[used(n),tally(n).maps,tally(n).stars])');
  assert.deepEqual(all(), [[true, 1, 3], [false, 0, 0], [false, 0, 0]]);
  page.inside("openSlot(2);award('volcano',2);write('bermuda-won',['volcano']);G=fresh();G.boats=[{}];save()");
  assert.deepEqual(all(), [[true, 1, 3], [true, 1, 2], [false, 0, 0]]); assert.deepEqual(see('[slot,!!going()]'), [2, true]);
  page.inside('openSlot(1)'); assert.deepEqual(see('[slot,!!going(),stars()]'), [1, false, { bermuda: 3 }]);
  page.inside('wipe(1)'); assert.deepEqual(all(), [[false, 0, 0], [true, 1, 2], [false, 0, 0]]);
  page.inside('turnSlot(2)'); assert.equal(see('!!going()'), true);
});
test('the ship on the ocean is the last one chosen in the shipyard that is unlocked', () => {
  const store = { 'bermuda-stars': '{"bermuda":3}' }, page = open('bermuda');
  Object.assign(page.localStorage, { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } });
  const pick = i => page.inside(`yard={tab:'k',try:-1,p:0};{const was=drawYard;drawYard=()=>{};ware(${i});drawYard=was}yard=null;skiffKind()`);
  assert.equal(page.inside('skiffKind()'), ''); assert.equal(pick(0), 't', 'three stars open the tanker'); assert.equal(pick(3), 't', 'a locked ship is only looked at'); page.inside('docked=0'); assert.equal(pick(0), '', 'tapped again, it is the plain ship');
});
test('every map has an island of its own on the ocean, and a ship can sail up to it', () => {
  const page = open('bermuda'), see = code => JSON.parse(page.inside(`JSON.stringify(${code})`)), isles = see('ISLES.map(q=>({id:q.id,x:q.x,z:q.z}))');
  assert.deepEqual(isles.map(q => q.id), [...MAPS].filter(id => id !== 'lesson')); assert.deepEqual(see('ISLES.filter(q=>!PLACES[q.id]||!LANDMARKS[q.id]).map(q=>q.id)'), [], 'a place and a landmark each');
  for (const a of isles) for (const b of isles) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2 * page.inside('CALL'), `${a.id} and ${b.id} are far enough apart to tell which the ship is at`);
  /* from off each jetty, steer for the shore: the ship is at that island, and never on it */
  page.inside('embark(0);let push=[0,0];wish=()=>push;window.sail=(n,x,z,sx,sy,t)=>{const q=ISLES[n];HELM.x=q.x+x;HELM.z=q.z+z;HELM.vx=HELM.vz=0;push=[sx,sy];let close=99,met=-1;while((t-=.03)>0){underHand(.03);if(HELM.near>=0&&met<0)met=HELM.near;close=Math.min(close,Math.hypot(HELM.x-q.x,HELM.z-q.z))}return[met,close]}');
  for (const [n, q] of isles.entries()) { const [met, close] = page.sail(n, 0, 12, 0, -1, 6); assert.equal(met, n, q.id); assert.ok(close > page.inside('HULL0') - .1, q.id + ' is solid'); }
  /* the shipyard lies in the middle of them all, and is sailed up to in the same way */
  { const yard = see('{x:HAVEN.x,z:HAVEN.z,n:HAVEN.n}'), far = isles.map(q => Math.hypot(q.x - yard.x, q.z - yard.z)); assert.ok(Math.min(...far) > page.inside('callOf(HAVEN)+CALL'), 'clear of every other island'); for (const k of ['x', 'z']) assert.ok(isles.some(q => q[k] > yard[k] + 15) && isles.some(q => q[k] < yard[k] - 15), 'islands on every side of it');
    page.inside('wish=()=>[0,-1];HELM.x=HAVEN.x;HELM.z=HAVEN.z+15;HELM.vx=HELM.vz=0;for(let t=0;t<6;t+=.03)underHand(.03)'); assert.equal(page.inside('HELM.near'), yard.n); }
  /* a boulder stops a ship that sails into it, no part of the hull ever lies on it, and a ship that passes just clear is not touched */
  page.inside('window.pass=(i,off)=>{const [x,z,k]=STONES[i][0];HELM.x=x-5;HELM.z=z+off*(k+BEAM);HELM.r=HELM.vx=HELM.vz=HELM.turn=0;const was=wish;wish=()=>[1,0];let least=99,bent=0;for(let t=0;t<3&&HELM.x<x+2;t+=.03){underHand(.03);bent=Math.max(bent,Math.abs(HELM.z-z-off*(k+BEAM)));for(const o of RIBS)for(const q of STONES[i])least=Math.min(least,Math.hypot(HELM.x+Math.cos(HELM.r)*o-q[0],HELM.z-Math.sin(HELM.r)*o-q[1])-q[2]-BEAM)}wish=was;return[least,bent]}');
  for (let i = 0; i < page.inside('STONES.length'); i += 2) { const [hit] = page.pass(i, .3), [, bent] = page.pass(i, -1.05); assert.ok(hit > -.2, `boulder ${i} is solid: ${hit}`); assert.ok(bent < .01, `boulder ${i} reaches no further than it looks: ${bent}`); }
  /* and however long it sails one way, it stays on the ocean */
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { page.sail(0, 9, 9, x, y, 60); assert.ok(page.inside('outside(HELM.x,HELM.z)') <= 5, 'the edge holds'); }
});
