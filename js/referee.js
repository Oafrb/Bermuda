/* The referee. Every die, price, storm and coin in a friends' game is decided here, on the phone that started it.
   The other phones only ever send "roll", "that ship, that way", "yes or no", or "storm, that way"; anything else is ignored.
   The map comes from maps.js, laid out here at one fixed length (LONG). */
(() => {
'use strict';
/* ---------- the map ---------- */
const LONG = 1.2, TOP = -13.2 * LONG, END = 11.3 * LONG;
const M = window.CHART;
const PORTS = M.ports.map(([x, z0, ox, oz, kind, stock = 0, n = 3]) => ({ x, z0, z: (z0 + oz * 3.9) * LONG - oz * 3.9, ox, oz, kind, pays: kind === 'market' ? 1 : 0, stock, n }));
const CROSS = M.cross, HEAD = M.head, LANES = M.lanes, HILL = M.volcano && { ...M.volcano, z: M.volcano.port === undefined ? M.volcano.z * LONG : PORTS[M.volcano.port].z + M.volcano.z };
const BAY = M.bay && { ...M.bay, z: M.bay.z * LONG, rz: M.bay.rz * LONG };

/* each lane as one smooth line, then steps set out evenly along it */
const LANE = (() => {
  const q = LONG, C = {}, norm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  for (const k in CROSS) C[k] = [CROSS[k][0], CROSS[k][1] * q];
  PORTS.forEach((P, i) => C['P' + i] = [P.x + P.ox * 3.9, (P.z0 + P.oz * 3.9) * q]);
  return LANES.map(([a, b, mid, , bend = {}]) => {
    const p = [C[a], ...mid.map(m => [m[0], m[1] * q]), C[b]], n = p.length, D = p.slice(1).map((v, i) => Math.hypot(v[0] - p[i][0], v[1] - p[i][1]));
    const T = p.map((v, i) => norm(!i ? bend.out || HEAD[a] : i === n - 1 ? bend.in || HEAD[b] : [0, 1].map(k => (p[i + 1][k] - v[k]) / D[i] * D[i - 1] + (v[k] - p[i - 1][k]) / D[i - 1] * D[i]))), line = [];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < (i === n - 2 ? 61 : 60); j++) {
      const t = j / 60, u = t * t, w = u * t, h = [2 * w - 3 * u + 1, (w - 2 * u + t) * D[i], 3 * u - 2 * w, (w - u) * D[i]];
      line.push([0, 1].map(k => h[0] * p[i][k] + h[1] * T[i][k] + h[2] * p[i + 1][k] + h[3] * T[i + 1][k]));
    }
    const sum = [0]; for (let i = 1; i < line.length; i++) sum.push(sum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const long = sum[sum.length - 1];
    return { count: Math.max(1, Math.round(long / (M.stride || 2))), at(f) { const d = f * long; let i = 1; while (i < sum.length - 1 && sum[i] < d) i++; const A = line[i - 1], B = line[i], t = (d - sum[i - 1]) / (sum[i] - sum[i - 1] || 1); return { x: A[0] + (B[0] - A[0]) * t, z: A[1] + (B[1] - A[1]) * t }; } };
  });
})();
const STEP = [], NEXT = [], ID = {}, PORTAT = new Map(), MARK = new Map();
const node = (x, z) => { STEP.push({ x, z, bay: !!BAY && ((x - BAY.x) / BAY.rx) ** 2 + ((z - BAY.z) / BAY.rz) ** 2 < 1 }); NEXT.push([]); return STEP.length - 1; };
PORTS.forEach((P, i) => { P.at = ID['P' + i] = node(P.x + P.ox * 3.9, P.z + P.oz * 3.9); PORTAT.set(P.at, i); });
for (const k in CROSS) ID[k] = node(CROSS[k][0], CROSS[k][1] * LONG);
const WAYS = {};
LANES.forEach(([a, b, , marks = {}], lane) => { const c = LANE[lane], n = c.count; const way = WAYS[a + ' ' + b] = [ID[a]]; let last = ID[a]; for (let k = 1; k < n; k++) { const p = c.at(k / n), q = node(p.x, p.z); if (marks[k]) MARK.set(q, marks[k]); NEXT[last].push(q); way.push(q); last = q; } NEXT[last].push(ID[b]); });
const N = STEP.length;
const reach = at => { const d = Array(N).fill(99), q = [at]; d[at] = 0; while (q.length) { const a = q.shift(); for (const x of NEXT[a]) if (d[x] > d[a] + 1) { d[x] = d[a] + 1; q.push(x); } } return d; };
const DIST = PORTS.map(P => reach(P.at));
/* how far it is to the nearest shipyard */
const yardward = at => { const d = reach(at); return Math.min(99, ...PORTS.filter(P => P.kind === 'yard').map(P => d[P.at])); };
/* the pirates' round: the steps in their own waters and a short hop back to the start, or a tour of the lanes, spelled out by name */
const LOOP = M.round ? M.round.split(' ').flatMap((a, i, all) => i ? WAYS[all[i - 1] + ' ' + a] : []) : STEP.map((q, i) => ({ ...q, i })).filter(q => q.bay && !PORTAT.has(q.i)).map(q => q.i);
if (BAY) { const a = STEP[LOOP[LOOP.length - 1]], b = STEP[LOOP[0]], n = Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 2.2); for (let k = 1; k < n; k++) LOOP.push(-1); }
const DOCKS = PORTS.map((_, i) => i), SLOTS = n => [...Array(n).keys()].sort((a, b) => Math.abs(a - (n - 1) / 2) - Math.abs(b - (n - 1) / 2) || b - a), SEA = STEP.map((_, i) => i).filter(i => !PORTAT.has(i));
/* on a shark chart: how many steps ahead of any step every other one lies */
const FAR = M.shark ? STEP.map((_, i) => reach(i)) : [];
const MAP = { STEP, NEXT, PORTS, MARK, LOOP, LONG };

/* ---------- fixed numbers ---------- */
const CATCH = 2.05, APART = 6, GOAL = M.goal, ROOM = 2, SPURT = 2, DRAG = 2, FEE = M.fee || 10, /* how many goes a storm keeps a ship: just the one where each player starts with a single ship; and how many rounds it keeps the police */ LOST = M.fleet.length > 1 ? 5 : 1, AWOL = 5, RANSOM = 5, SUNK = 3, BOTTANK = .3, PRICE = { oil: 10, banana: 2, coffee: 3, sugar: 20 }, POLICE = M.police || 0, BEAT = M.beat || 0, TICKET = 5, BOAT = M.boat || 0, MOST = 3, /* how many great whites; how far ahead one can smell a ship; and how many steps a hunted ship has to put behind it to be left alone */ SHARK = M.shark || 0, SCENT = 7, FLEE = 4;
const PAINTS = 14; /* how many colours there are to choose from, as in js/game/setup.js */
const TURNS = M.turns || 50; /* a game is over when everyone has had this many turns */
/* the chance cards: a sum of money, or a buyer who pays double for the next load of one cargo, or an anchor that holds one ship in one storm. Someone far behind is a little likelier to draw the ones with money in them */
const LUCK = [-2, -1, -3, 2, 'boom', 'anchor'], KIND = 1.3;
/* how a computer player thinks at each level. slip: how often it moves without looking; noise: how roughly it judges; hunt: how hard it goes for the people at the table, with its ship and with the storm, while it leaves the other bots alone; extra: how many steps further than it rolled its ships sail; full: whether they fill up at one call */
const LEVELS = [{ slip: .4, noise: 5, hunt: 0, extra: 0, full: 0 }, { slip: 0, noise: .9, hunt: 0, extra: 0, full: 0 }, { slip: 0, noise: .1, hunt: 1, extra: 1, full: 1 }];
const edge = (G, b) => LEVELS[G.seats[b.p] === 'bot' ? G.level : 1];
/* how hard a bot with the price of a better ship leans towards a yard, for each step nearer */
const LEAN = 1;
const PAY = { oil: PRICE.oil / 2.5, banana: PRICE.banana / 2.5, coffee: PRICE.coffee / 2.5, sugar: PRICE.sugar / 2.5 };
const worth = b => b.hold.reduce((t, k) => t + PAY[k], 0), dear = b => [...b.hold].sort((x, y) => PAY[y] - PAY[x]), finest = b => dear(b)[0], drop = (b, k) => b.hold.splice(b.hold.indexOf(k), 1);
const cap = b => b.tank ? ROOM * 2 : b.sub || b.war ? ROOM + 1 : ROOM, /* how many it loads at one call, and how many it can seize from another ship */ take = (b, G) => b.tank || b.sub || b.war ? cap(b) : b.fast || M.fill || edge(G, b).full ? ROOM : 1, seize = b => b.tank || b.sub || b.war ? cap(b) : M.fill ? ROOM : 1, /* a speedster sails further than it rolled, a heavy tanker less far, but always a step */ pace = (b, n, G) => Math.max(1, n + edge(G, b).extra + (b.fast ? SPURT : 0) - (b.tank ? DRAG : 0)), plain = b => !b.tank && !b.fast && !b.sub && !b.war, /* a submarine spends every other go of its owner's under water, where nothing at all can touch it: deep is set while it does. Robbers, pirates, sharks and guns can do nothing to a battleship either */ tough = b => !!(b.deep || b.war), haul = (b, n) => dear(b).slice(0, Math.max(0, n));
/* the shipyard's tree, in the order its ships are unlocked, with the answer that asks for each. The bots know as many as the map says; the people, whatever stars they have, know them all, so that nobody starts ahead */
const TIER = M.tier || 0, TREE = [['tank', 0], ['fast', 1], ['sub', 4], ['war', 5]], known = (G, p) => G.seats[p] === 'bot' ? TIER : M.lesson ? 2 : TREE.length;
/* what the yard can still do to a ship: anything known to a plain one, and at some yards the other of the first two jobs as well */
const jobs = (b, G) => TREE.slice(0, known(G, b.p)).filter(([is, a]) => plain(b) || M.both && a < 2 && (b.tank || b.fast) && !b[is]).map(t => t[1]), fits = (b, G) => jobs(b, G).length > 0;
const HEADINGS = [[1, 0], [-1, 0], [0, 1], [0, -1]], FAN = 1.05, clear = ([l, r, t, b], a, c, x, z) => Math.hypot(Math.max(0, l - Math.max(a, x), Math.min(a, x) - r), Math.max(0, t - Math.max(c, z), Math.min(c, z) - b));
const legal = (x, z) => PORTS.every(P => Math.hypot(x - P.x - P.ox * 1.15, z - P.z - P.oz * 1.15) >= (P.n > 3 ? 3.9 : 2.95)) && (!HILL || Math.hypot(x - HILL.x, z - HILL.z) >= HILL.r + 1.9);

/* ---------- chance: from the starting phone's own secure source, never from anyone else's ---------- */
const buf = new Uint32Array(1);
const word = () => { crypto.getRandomValues(buf); return buf[0]; };
const dice = { rnd(n) { const top = 4294967296 - 4294967296 % n; let v; do v = word(); while (v >= top); return v % n; }, coin: () => word() / 4294967296 };

/* open water well away from every other storm */
function faraway(G, R, clear) { let best = [-1, 0, 6.3 * LONG]; for (let k = 0; k < 400; k++) { const x = (R.coin() - .5) * 14.4, z = TOP + .6 + R.coin() * (END - TOP - .6); if (!legal(x, z) || clear && PORTS.some(P => Math.hypot(STEP[P.at].x - x, STEP[P.at].z - z) < CATCH + .1)) continue; const d = Math.min(...[G.tri, ...G.more].map(q => Math.hypot(q[0] - x, q[1] - z))); if (d >= APART + .5) return [x, z]; if (d > best[0]) best = [d, x, z]; } return best.slice(1); }
/* the police: once everyone has had a go each boat sails BEAT steps along the lanes, and its spotlight shows which. It takes either way at a parting, keeps out of the storms, and never makes for a step another of them has picked */
function beams(cops, shut, R) {
  const ends = new Set();
  return cops.map(c => {
    if (c.gone) return []; const to = []; let at = c.at;
    while (to.length < BEAT) { const ways = NEXT[at].filter(x => !shut(x)); if (!ways.length) break; at = ways.length > 1 ? ways[R.rnd(ways.length)] : ways[0]; to.push(at); }
    while (to.length && ends.has(to[to.length - 1])) to.pop(); ends.add(to.length ? to[to.length - 1] : c.at); return to;
  });
}
/* ---------- one game: G is everything on the board ---------- */
function newGame(seats, R = dice, level = 1) {
  const at = R.rnd(LOOP.length || 1), G = { map: M.id, level: M.lesson ? 0 : level, round: 1, sold: [[], [], [], []], lost: [0, 0, 0, 0], swept: [0, 0, 0, 0], boom: [null, null, null, null], anchor: [0, 0, 0, 0], seats: [...seats], boats: [], cash: [0, 0, 0, 0], turn: 0, first: 0, tri: [99, 99], wet: 0, more: [], hold: [0, 0, 0], stock: PORTS.map(P => P.stock), last: null, over: null, aim: [], cops: [], sharks: Array.from({ length: SHARK }, () => ({ at: -1, prey: -1 })), pirate: [...Array(M.pirates || 0).keys()].map(k => (at + Math.round(k * LOOP.length / M.pirates)) % LOOP.length) };
  const w = [0, 1, 2, 3].filter(p => seats[p] !== 'off');
  if (M.storms) {
    const open = []; for (let i = 0; i < 23; i++) for (let j = 0; j < 49; j++) { const x = -6.6 + i * .6, z = TOP + .6 + j * .6; if (z <= END && legal(x, z) && PORTS.every(P => Math.hypot(STEP[P.at].x - x, STEP[P.at].z - z) >= CATCH + .1)) open.push([STEP.filter(q => Math.hypot(q.x - x, q.z - z) < CATCH).length + R.coin() * .9, x, z]); }
    open.sort((a, b) => a[0] - b[0]); G.tri = open[R.rnd(Math.min(6, open.length))].slice(1);
    if (M.storms > 1) { G.wet = 1; for (let i = 1; i < M.storms; i++) G.more.push(faraway(G, R, true)); /* never on top of a ship waiting outside a full dock */ }
  }
  w.forEach((p, i) => M.fleet.forEach(([k, home], n) => {
    const d = M.spread ? M.spread[i] : home, slot = SLOTS(PORTS[d].n).find(s => !G.boats.some(b => b.port === d && b.slot === s)), b = { id: G.boats.length, p, n, at: PORTS[d].at, port: slot === undefined ? null : d, slot: slot ?? 0, last: d, hold: PORTS[d].stock ? Array(M.fill ? ROOM : 1).fill(PORTS[d].kind) : [] };
    if (k === 't') b.tank = true; if (k === 'f') b.fast = true; G.boats.push(b);
  }));
  G.first = G.turn = w[R.rnd(w.length)]; if (M.lesson) G.first = G.turn = w[0];
  if (POLICE) { const by = R.rnd(SEA.length), shut = x => Math.hypot(STEP[x].x - G.tri[0], STEP[x].z - G.tri[1]) < CATCH; G.cops = [...Array(POLICE).keys()].map(k => { let i = (by + Math.round(k * SEA.length / POLICE)) % SEA.length; while (shut(SEA[i])) i = (i + 1) % SEA.length; return { at: SEA[i], to: [] }; }); beams(G.cops, shut, R).forEach((to, k) => G.cops[k].to = to); }
  return G;
}

/* One player's go. Everything that happens is written on a tape, in order: phones play the tape back, and the referee
   can pick a half-finished go up again from the last full position and the tape. A question for a player is yielded. */
class Go {
  constructor(G, tape = [], R = dice) { this.G = structuredClone(G); this.tape = [...tape]; this.pos = 0; this.R = R; this.plan = []; this.run = this.play(); this.need = this.run.next().value ?? null; }
  answer(a) { this.need = this.run.next(a).value ?? null; }
  /* the next thing on the tape, or a new one */
  mark(k, make) { if (this.pos < this.tape.length) { const it = this.tape[this.pos++]; if (it.k !== k) throw new Error('tape: wanted ' + k + ', found ' + it.k); return it; } const it = { k, ...make() }; this.tape.push(it); this.pos++; return it; }
  /* ask the player whose go it is; computer players answer at once */
  *ask(k, more = {}) {
    if (this.pos < this.tape.length) return this.mark(k);
    const need = { k, p: this.G.turn, ...more }, a = this.G.seats[this.G.turn] === 'bot' ? this.auto(need) : yield need;
    return this.mark(k, () => a);
  }

  /* ---- looking at the board ---- */
  seated() { return [0, 1, 2, 3].filter(p => this.G.seats[p] !== 'off'); }
  fleet(p) { return this.G.boats.filter(b => b.p === p); }
  storms() { return !M.storms ? [] : this.G.wet ? [this.G.tri, ...this.G.more] : [this.G.tri]; }
  shut(x) { return this.storms().some(q => Math.hypot(STEP[x].x - q[0], STEP[x].z - q[1]) < CATCH); }
  berth(p, b) { return SLOTS(PORTS[p].n).find(s => !this.G.boats.some(o => o !== b && o.port === p && o.slot === s)); }
  useful(p, b) { const G = this.G; return PORTS[p].pays ? b.hold.length > 0 : PORTS[p].kind === 'yard' ? fits(b, G) && G.cash[b.p] >= FEE || this.roomy(p, b) : b.hold.length < cap(b) && G.stock[p] > 0; }
  /* a yard that builds ships can sell this player one more, if there is a berth to put it in */
  roomy(p, b) { const G = this.G; return BOAT > 0 && G.cash[b.p] >= BOAT && this.fleet(b.p).length < MOST && SLOTS(PORTS[p].n).filter(s => !G.boats.some(o => o !== b && o.port === p && o.slot === s)).length > 1; }
  /* the steps in the spotlights: a ship lying on one when the round ends is caught */
  glare() { return this.G.cops.flatMap(c => c.to); }
  /* the police look ahead: a ship that ends its sail on top of them, or on a step they could sail to next, is caught at once. The step behind them is safe */
  watched(at) { return this.G.cops.some(c => !c.gone && (c.at === at || NEXT[c.at].includes(at))); }
  /* a hunted ship is taken at the end of its owner's go if a shark is still this close behind it */
  doomed(b, at) { return this.G.sharks.some(s => s.prey === b.id && s.at >= 0 && FAR[s.at][at] <= FLEE); }
  /* where the pirates are, and where they go next */
  lairs() { return this.G.pirate.map(i => LOOP[i]); }
  next() { return this.G.pirate.map(i => LOOP[(i + 1) % LOOP.length]); }
  /* the ship a battleship will fire on if it goes this way: the first it passes at sea that is not its own */
  quarry(o) { const G = this.G, b = G.boats[o.b]; return b.war ? o.path.slice(0, -1).map(at => G.boats.find(x => x.p !== b.p && !x.gone && x.port == null && x.at === at && !tough(x))).find(x => x) : undefined; }
  rival(o) { return o.port == null ? this.G.boats.find(x => x.p !== this.G.boats[o.b].p && x.port == null && x.at === o.path[o.path.length - 1]) : null; }
  /* a ship never sails further than it rolled. A storm or a full dock is a wall, and nobody can stop on top of their own ship: then the ship stops short, on the nearest empty step behind, and queues there */
  routes(b, n) {
    const G = this.G, out = new Map(), keep = (k, o) => { if (!out.has(k) || out.get(k).path.length > o.path.length) out.set(k, { b: b.id, slot: null, ...o }); };
    const on = x => G.boats.find(o => o !== b && !o.gone && o.port == null && o.at === x);
    const queue = path => { let k = path.length; while (k && on(path[k - 1])) k--; if (k) keep('s' + path[k - 1], { path: path.slice(0, k), port: null }); };
    const walk = (at, path, used, inside) => {
      for (const x of NEXT[at]) {
        const way = [...path, x], p = PORTAT.get(x), spent = used + (MARK.get(x) === 'o' ? 2 : 1);
        const wall = this.shut(x) && !b.deep; if (wall && !inside || p !== undefined && this.berth(p, b) === undefined) { queue(path); continue; }
        if (p !== undefined && this.useful(p, b)) { keep('p' + p, { path: way, port: p, slot: this.berth(p, b) }); if (spent >= n) continue; }
        if (spent < n) walk(x, way, spent, wall); else if (on(x)?.p === b.p || on(x) && tough(on(x))) queue(path); else keep('s' + x, { path: way, port: null });
      }
    };
    /* a ship that its anchor held may sail out of the storm it is lying in */ walk(b.at, [], 0, b.port == null && this.shut(b.at)); return [...out.values()];
  }
  /* the water a storm sweeps over: from where it is to where it has been told to go, if it has. No two of them ever come within six steps of one another */
  eye(i) { return i ? this.G.more[i - 1] : this.G.tri; }
  sweep(k) { const [a, c] = this.eye(k), p = this.plan.find(q => q[0] === k) || [k, a, c]; return [Math.min(a, p[1]), Math.max(a, p[1]), Math.min(c, p[2]), Math.max(c, p[2])]; }
  /* everywhere storm i could stop, moving along one line only */
  tracks(i = 0, least = 2) {
    const [a, c] = this.eye(i), rest = this.storms().map((_, k) => k).filter(k => k !== i).map(k => this.sweep(k)), out = [];
    for (const room of [APART, 5, 4.2]) {
      const ok = (x, z) => legal(x, z) && rest.every(q => clear(q, a, c, x, z) >= room);
      for (let x = -7.2; x <= 7.201; x += .2) if (Math.abs(x - a) >= least && ok(x, c)) out.push([x, c]);
      for (let z = TOP + .6; z <= END; z += .2) if (Math.abs(z - c) >= least && ok(a, z)) out.push([a, z]);
      if (out.length || !rest.length) break;
    }
    return out;
  }
  /* a player only points. The storm goes vaguely that way, up to FAN (60 degrees) off the line, and as far as it likes: for each of the four ways, all the places it might end up */
  cones(i = 0) {
    const [a, c] = this.eye(i), near = this.storms().map((_, k) => k).filter(k => k !== i).map(k => this.sweep(k)), out = [[], [], [], []];
    for (let p = 0; p < 37; p++) for (let q = 0; TOP + .6 + q * .4 <= END; q++) {
      const x = -7.2 + p * .4, z = TOP + .6 + q * .4, u = x - a, v = z - c, l = Math.hypot(u, v); if (l < 1.6 || !legal(x, z)) continue;
      const room = Math.min(99, ...near.map(n => clear(n, a, c, x, z))); HEADINGS.forEach((w, k) => { if ((u * w[0] + v * w[1]) / l > Math.cos(FAN)) out[k].push([x, z, l, room]); });
    }
    return out.map(all => { for (const room of [APART, 5, 4.2]) { const ok = all.filter(q => q[3] >= room), far = ok.filter(q => q[2] >= 3); if (ok.length) return far.length ? far : ok; } return []; });
  }
  gust(i, k) {
    const R = this.R, all = this.cones(i)[k]; if (!all.length) { const [x, z] = this.eye(i); return { x, z }; }
    const d = 3.5 + R.coin() * 6.5, by = q => Math.abs(q[2] - d), near = all.filter(q => by(q) < 1), q = near.length ? near[R.rnd(near.length)] : all.reduce((m, q) => by(q) < by(m) ? q : m); return { x: q[0], z: q[1] };
  }
  lit(b, x, z) { return !b.gone && !b.deep && b.port == null && Math.hypot(STEP[b.at].x - x, STEP[b.at].z - z) < CATCH; }

  /* ---- a go from start to finish ---- */
  *play() {
    const G = this.G; this.over = false;
    for (const b of this.fleet(G.turn)) delete b.fresh;
    /* no roll could move a thing: nobody is asked to roll, and a nought goes on the tape */
    const mine = this.fleet(G.turn).filter(b => !b.gone), stuck = !mine.some(b => [1, 2, 3, 4, 5, 6].some(n => this.routes(b, pace(b, n, G)).length));
    if (!stuck && this.pos >= this.tape.length && G.seats[G.turn] !== 'bot') yield { k: 'roll', p: G.turn };
    const die = this.mark('die', () => { if (stuck) return { n: 0, opts: [] }; const n = this.R.rnd(6) + 1; return { n, opts: this.fleet(G.turn).filter(b => !b.gone).flatMap(b => this.routes(b, pace(b, n, G))) }; });
    if (!die.opts.length) return this.pass();
    const o = die.opts[(yield* this.ask('sail', { opts: die.opts })).o], b = G.boats[o.b], shot = this.quarry(o);
    b.port = null;
    for (const at of o.path) { b.at = at; if (b.hold.length && !tough(b) && this.lairs().includes(at) && (yield* this.raid(b))) return this.end(b.p); }
    if (o.port != null) { b.port = o.port; b.slot = o.slot; b.last = o.port; if (shot) this.fire(shot); if (yield* this.trade(b)) return this.end(b.p); }
    else { if (shot) this.fire(shot); const foe = this.rival(o); if (foe) this.ram(b, foe); if (!b.deep && this.watched(b.at)) this.nick(b); }
    const mark = b.port == null ? MARK.get(b.at) : null;
    if (mark === 'c') { const it = this.mark('luck', () => this.draw(b.p)), n = LUCK[it.i]; if (n === 'boom') G.boom[b.p] = it.good; else if (n === 'anchor') G.anchor[b.p] = 1; else { G.cash[b.p] = Math.max(0, G.cash[b.p] + n); if (G.cash[b.p] >= GOAL) return this.end(b.p); } }
    else if (mark === 'm') this.monsoon();
    if (mark === 's') return yield* this.steer();
    this.pass();
  }
  /* how likely each card is: none that would be no use, and a little more of the ones with money in them for someone far behind */
  wanted(p) { const G = this.G; return [...new Set(PORTS.filter((P, i) => P.stock && (G.stock[i] > 0 || this.fleet(p).some(b => b.hold.includes(P.kind)))).map(P => P.kind))]; }
  behind(p) { const G = this.G, top = Math.max(...this.seated().map(q => G.cash[q])); return G.cash[p] * 4 <= top && top * 4 >= GOAL; }
  odds(p) { const G = this.G, k = this.behind(p) ? KIND : 1; return [1, 1, 1, k, !G.boom[p] && this.wanted(p).length ? k : 0, M.storms && !G.anchor[p] ? 1 : 0]; }
  draw(p) { const w = this.odds(p); let x = this.R.coin() * w.reduce((t, v) => t + v, 0); const i = Math.max(0, w.findIndex(v => (x -= v) < 0)), all = this.wanted(p); return i === 4 ? { i, good: all[this.R.rnd(all.length)] } : { i }; }
  /* what a ship's cargo would fetch at a market now */
  fetches(b) { return b.hold.reduce((t, k) => t + PRICE[k] * (this.G.boom[b.p] === k ? 2 : 1), 0); }
  earn(b, n) { this.G.cash[b.p] += n; return this.G.cash[b.p] >= GOAL; }
  *trade(b) {
    const G = this.G, P = PORTS[b.port];
    if (P.pays && b.hold.length) { const n = this.fetches(b), up = G.boom[b.p]; G.sold[b.p].push(...b.hold.map(k => [k, PRICE[k] * (up === k ? 2 : 1)])); if (b.hold.includes(up)) G.boom[b.p] = null; b.hold = []; return this.earn(b, n); }
    if (P.kind === 'yard') { /* 0 a tanker, 1 a speedster, 2 nothing, 3 another ship, 4 a submarine, 5 a battleship */
      const refit = fits(b, G) && G.cash[b.p] >= FEE, more = this.roomy(b.port, b);
      if (refit || more) {
        const a = (yield* this.ask('yard', { b: b.id })).a;
        if (refit && jobs(b, G).includes(a)) { G.cash[b.p] -= FEE; b[TREE.find(t => t[1] === a)[0]] = true; }
        else if (a === 3 && more) { G.cash[b.p] -= BOAT; const o = { id: G.boats.length, p: b.p, n: this.fleet(b.p).length, at: b.at, port: b.port, slot: 0, last: b.port, hold: [] }; o.slot = this.berth(b.port, o); G.boats.push(o); }
      }
      return false;
    }
    this.load(b); return false;
  }
  load(b) { const G = this.G, P = PORTS[b.port]; if (!P.pays && P.kind !== 'yard') for (let k = take(b, G); k && b.hold.length < cap(b) && G.stock[b.port] > 0; k--) { G.stock[b.port]--; b.hold.push(P.kind); } }
  /* pirates: sometimes they just take the best cargo, otherwise they offer to buy it */
  *raid(b) {
    const k = finest(b), first = this.mark('raid', () => { return { bid: M.pirates > 1 || this.R.coin() < .33 ? null : Math.ceil(PRICE[k] / 2) }; });
    if (first.bid == null) { drop(b, k); return false; }
    if ((yield* this.ask('offer', { bid: first.bid, good: k })).a === 0) { drop(b, k); this.G.sold[b.p].push([k, first.bid]); return this.earn(b, first.bid); }
    if (this.mark('mood', () => ({ take: this.R.coin() < .34 })).take) drop(b, k);
    return false;
  }
  /* the pirates come down on a ship: all its cargo, or a ransom if it has none, or they sink it */
  plunder() {
    const G = this.G;
    for (const b of G.boats) if (!b.gone && !tough(b) && b.port == null && this.lairs().includes(b.at)) {
      if (b.hold.length) b.hold = []; else if (G.cash[b.p] >= RANSOM) G.cash[b.p] -= RANSOM; else { b.at = -9; b.gone = SUNK; b.fresh = true; b.sunk = true; G.lost[b.p]++; }
    }
  }
  /* the police sail along their beams, as far as the storm lets them. Every ship at rest in the way is caught */
  patrol() {
    const G = this.G, seen = new Set();
    for (const c of G.cops) if (!c.gone) { for (const x of c.to) { if (this.shut(x)) break; seen.add(c.at = x); } c.to = []; }
    for (const b of G.boats) if (!b.gone && !b.deep && b.port == null && seen.has(b.at)) this.nick(b);
  }
  /* a caught ship loses its cargo and goes back to port, and its owner pays the fine if they can. What the police seize goes back to the warehouse it came from */
  nick(b) { const G = this.G; for (const k of b.hold) G.stock[PORTS.findIndex(P => P.kind === k)]++; b.hold = []; if (G.cash[b.p] >= TICKET) G.cash[b.p] -= TICKET; this.moor(b); }
  /* after every go, for each shark in turn. Out of sight, it may come up: anywhere on the lanes, or some way behind a ship. In sight, it wanders, slips under again, or sets off after a ship ahead of it.
     A hunted ship has its owner's next go to get more than FLEE steps clear, or into a dock; otherwise it is taken. If it gets clear the shark follows, or gives up */
  stalk() {
    const G = this.G, R = this.R, now = [], taken = [];
    G.sharks.forEach((s, k) => {
      let { at, prey } = s, bite = -1; const rest = [...now, ...G.sharks.slice(k + 1)], afloat = G.boats.filter(b => !b.gone && !tough(b) && b.port == null && !taken.includes(b.id)), free = afloat.filter(b => !rest.some(q => q.prey === b.id));
      const swim = (n, b) => { while (n--) { let ways = NEXT[at].filter(x => !this.shut(x)); if (b) { if (FAR[at][b.at] <= 1) break; const d = Math.min(99, ...ways.map(x => FAR[x][b.at])); ways = d < FAR[at][b.at] ? ways.filter(x => FAR[x][b.at] === d) : []; } if (!ways.length) break; at = ways[R.rnd(ways.length)]; } };
      if (at >= 0 && this.shut(at)) { at = prey = -1; }
      else if (at < 0) {
        if (R.coin() < .35) {
          const open = SEA.filter(x => !this.shut(x) && !rest.some(q => q.at >= 0 && (FAR[q.at][x] < 4 || FAR[x][q.at] < 4)) && afloat.every(b => FAR[x][b.at] > 2)), b = free.length && R.coin() < .7 ? free[R.rnd(free.length)] : null, by = b ? open.filter(x => FAR[x][b.at] <= 5) : [], spots = by.length ? by : open;
          if (spots.length) at = spots[R.rnd(spots.length)];
        }
      } else if (prey >= 0) {
        const b = G.boats[prey];
        if (!afloat.includes(b)) { prey = -1; if (R.coin() < .5) at = -1; }
        else if (b.p !== G.turn) swim(1, b);
        else if (FAR[at][b.at] <= FLEE) { bite = prey; taken.push(prey); at = prey = -1; }
        else if (R.coin() < .35) at = prey = -1;
        else swim(1 + R.rnd(3), b);
      } else {
        const near = free.filter(b => FAR[at][b.at] <= SCENT);
        if (near.length && R.coin() < .7) prey = near[R.rnd(near.length)].id; else if (R.coin() < .25) at = -1; else swim(1 + R.rnd(3));
      }
      now.push({ at, prey, bite });
    });
    return { now };
  }
  hunt() {
    const G = this.G, { now } = this.mark('shark', () => this.stalk());
    for (const { bite } of now) if (bite >= 0) { const b = G.boats[bite]; b.at = -9; b.gone = SUNK; b.fresh = true; b.sunk = true; b.hold = []; G.lost[b.p]++; }
    G.sharks = now.map(({ at, prey }) => ({ at, prey }));
  }
  /* a police boat the storm has swallowed comes a round nearer to coming back; then every spotlight picks its next steps */
  watch() {
    const G = this.G;
    for (const c of G.cops) if (c.gone) { if (c.fresh) delete c.fresh; else if (!--c.gone) { delete c.gone; c.at = this.ashore(() => false); } }
    this.mark('beam', () => ({ to: beams(G.cops, x => this.shut(x), this.R) })).to.forEach((to, k) => G.cops[k].to = to);
  }
  /* the nearest clear step to the storm, where whatever it swallowed comes up again */
  ashore(taken) { const [x, z] = this.G.tri; return STEP.map((q, i) => [Math.hypot(q.x - x, q.z - z), i]).filter(([, i]) => !PORTAT.has(i) && !this.shut(i) && !taken(i)).sort((p, q) => (p[0] < 2.9) - (q[0] < 2.9) || p[0] - q[0])[0][1]; }
  fire(foe) { foe.hold = []; this.moor(foe); }
  ram(b, foe) {
    for (const k of haul(foe, Math.min(seize(b), cap(b) - b.hold.length))) { drop(foe, k); b.hold.push(k); }
    /* whatever there was no room for is lost; the ship goes home and loads afresh there */
    foe.hold = []; this.moor(foe);
  }
  /* back to the last dock it left, or the nearest one with a berth */
  moor(foe) {
    const home = PORTS[foe.last].at, p = DOCKS.filter(k => this.berth(k, foe) !== undefined).sort((x, y) => DIST[x][home] - DIST[y][home])[0];
    foe.slot = this.berth(p, foe); foe.port = p; foe.last = p; foe.at = PORTS[p].at; if (!foe.hold.length) this.load(foe);
  }
  /* one storm, or in the monsoon all three: pointed one after another, then sent off together. They stay where they are put until this player's next go */
  *steer() {
    if (!M.storms) return this.pass(); const G = this.G, all = G.wet > 0, list = this.plan = [];
    for (const i of all ? [0, 1, 2] : [0]) { const q = yield* this.ask('aim', { i }); list.push([i, q.x, q.z]); }
    for (const [i] of list) G.hold[i] = this.seated().length; this.fly(list); this.plan = []; this.pass();
  }
  drift(i, far) {
    return this.mark('wind', () => {
      const G = this.G, R = this.R; let q;
      if (far) q = faraway(G, R);
      else { const from = i ? G.more[i - 1] : G.tri, all = this.tracks(i), near = all.filter(q => Math.abs(q[0] - from[0]) + Math.abs(q[1] - from[1]) < 11), list = near.length ? near : all.length ? all : [from]; q = list[R.rnd(list.length)]; }
      return { x: q[0], z: q[1] };
    });
  }
  fly(list) { const G = this.G; for (const [i, x, z] of list) if (i) G.more[i - 1] = [x, z]; else G.tri = [x, z]; this.snatch(list); }
  snatch(list) { const G = this.G; for (const b of G.boats) if (list.some(([, x, z]) => this.lit(b, x, z))) { /* an anchor holds one ship, once */ if (G.anchor[b.p]) { G.anchor[b.p] = 0; continue; } G.lost[b.p]++; G.swept[b.p]++; b.at = -9; b.gone = LOST; b.fresh = true; b.hold = []; }
    for (const c of this.G.cops) if (!c.gone && list.some(([, x, z]) => Math.hypot(STEP[c.at].x - x, STEP[c.at].z - z) < CATCH)) { c.at = -9; c.gone = AWOL; c.fresh = true; c.to = []; } }
  monsoon() {
    const G = this.G, on = G.wet > 0; G.wet = this.seated().length * 2 + 1; if (on) return;
    G.more = []; G.hold[1] = G.hold[2] = 0; for (const i of [1, 2]) { const q = this.drift(i, true); G.more.push([q.x, q.z]); } this.snatch(G.more.map((q, i) => [i + 1, ...q]));
  }
  /* the end of a go: the pirates take a step, storms move after a full round, lost ships come nearer to coming back */
  pass() {
    const G = this.G, free = [0, 1, 2].filter(i => !G.hold[i]);
    G.hold = G.hold.map(n => Math.max(0, n - 1));
    const s = this.seated(); if (!s.includes(G.first)) G.first = s[0]; const n = s[(s.indexOf(G.turn) + 1) % s.length];
    G.pirate = G.pirate.map(i => (i + 1) % LOOP.length); this.plunder(); if (SHARK) this.hunt(); if (POLICE && n === G.first) this.patrol();
    if (HILL && n === G.first) this.erupt();
    const blow = free => { const list = this.plan = []; for (const i of free) { const q = this.drift(i); list.push([i, q.x, q.z]); } this.fly(list); this.plan = []; };
    if (!M.storms) { /* fair weather */ }
    else if (M.storms > 1) { if (n === G.first && free.length) blow(free); }
    else if (G.wet) { G.wet--; if (!G.wet) G.more = []; else if (G.wet < s.length * 2 && free.length) blow(free); }
    else if (n === G.first && free[0] === 0) blow([0]);
    for (const b of this.fleet(G.turn)) if (b.gone && !b.fresh && !--b.gone) {
      delete b.gone; if (b.sunk) { delete b.sunk; this.moor(b); continue; }
      b.at = this.ashore(i => G.boats.some(o => o !== b && o.port == null && o.at === i));
    }
    const some = G.stock.some(n => n > 0);
    if (!some && !G.boats.some(b => b.hold.length)) return this.finish();
    if (G.last == null) { if (!some) G.last = s.length * 10; } else if (--G.last <= 0) return this.finish();
    if (n === G.first && ++G.round > TURNS) return this.finish();
    if (POLICE && n === G.first) this.watch(); /* as a player's go comes round, its submarines go under or come up */ for (const b of this.fleet(n)) if (b.sub && !b.gone) b.deep = !b.deep; G.turn = n;
  }
  /* the volcano: rocks land on the steps that have been glowing for a round; ships there lose their cargo and are thrown back to port. Then, more often than not, it takes aim again */
  erupt() {
    const G = this.G, hit = G.boats.filter(b => !b.gone && !b.deep && b.port == null && G.aim.includes(b.at)); for (const b of hit) { b.hold = []; this.moor(b); }
    G.aim = this.mark('rocks', () => { if (!G.aim.length && this.R.coin() < .25) return { at: [] }; const at = new Set(), out = G.boats.filter(b => !b.gone && b.port == null && !PORTAT.has(b.at)); for (let k = 0; k < 2 && out.length; k++) at.add(out[this.R.rnd(out.length)].at); while (at.size < 5) at.add(SEA[this.R.rnd(SEA.length)]); return { at: [...at] }; }).at;
  }
  finish() { const G = this.G, s = this.seated(), top = Math.max(...s.map(p => G.cash[p])), best = s.filter(p => G.cash[p] === top); this.end(best.length > 1 ? -1 : best[0]); }
  end(p) { this.G.over = p; }

  /* ---------- computer players, and anyone who has gone missing ---------- */
  auto(need) {
    const G = this.G, R = this.R;
    if (need.k === 'sail') return { o: this.choose(need.opts) };
    if (need.k === 'yard') { const b = G.boats[need.b]; return { a: this.wants(b) ? this.craft(b) : this.grows(b.port, b) ? 3 : 2 }; }
    if (need.k === 'offer') return { a: need.bid >= PRICE[need.good] || R.coin() < .3 ? 0 : 1 };
    if (need.k === 'aim') { const hunt = LEVELS[G.level].hunt; let best = -99, way = 0; this.cones(need.i).forEach((all, k) => { if (!all.length) return; const s = all.reduce((t, [x, z]) => t + G.boats.reduce((t, b) => t + (this.lit(b, x, z) ? (b.p === G.turn ? -3 : !hunt ? 1 : this.fair(b.p) ? 1 + 2 * hunt : -1) * (1.5 + worth(b)) : 0), 0), 0) / all.length + R.coin() * .15; if (s > best) { best = s; way = k; } }); return this.gust(need.i, way); }
  }
  /* which job a bot picks */
  craft(b) { const l = jobs(b, this.G); if (l.length < 2) return l[0]; const r = this.R.coin(); return r < BOTTANK ? l[0] : l[1 + Math.floor((r - BOTTANK) / (1 - BOTTANK) * (l.length - 1))]; }
  wants(b) { const G = this.G; return G.cash[b.p] >= FEE && G.cash[b.p] < GOAL - 4 && fits(b, G) && G.stock.reduce((t, n) => t + n, 0) >= 5 && (M.both || this.fleet(b.p).every(plain)); }
  /* a second ship is worth having while there is plenty to carry; one to upgrade comes first */
  grows(p, b) { const G = this.G; return this.roomy(p, b) && G.cash[b.p] >= BOAT * 2 && G.cash[b.p] < GOAL / 2 && !this.fleet(b.p).every(plain) && G.stock.reduce((t, n) => t + n, 0) >= 5; }
  /* with money coming in and a fleet to build, a ship leans towards the lanes that pass the yard */
  errand(b) { const cash = this.G.cash[b.p], all = this.fleet(b.p); return cash + b.hold.reduce((t, k) => t + PRICE[k], 0) >= BOAT * 2 && cash < GOAL / 2 && (fits(b, this.G) && all.every(plain) || all.length < MOST); }
  choose(opts) {
    const G = this.G, L = LEVELS[G.level], rush = G.stock.some(n => n > 0) ? .7 : 1.6, chance = at => { if (!M.storms) return 0; const d = Math.min(...this.storms().map(q => Math.hypot(STEP[at].x - q[0], STEP[at].z - q[1]))); return d < 2.5 ? .02 : d < 9 ? .07 : .03; };
    const best = (w, far) => Math.max(...PORTS.map(P => P.pays ? w * P.pays * 3 - rush * far[P.at] : -99));
    const hope = (w, room, at, n = 1) => { const d = reach(at), sell = w ? best(w, d) : -99; return room ? Math.max(sell, ...PORTS.map((P, i) => P.pays || !G.stock[i] ? -99 : best(w + PAY[P.kind] * Math.min(n, room, G.stock[i]), DIST[i]) - rush * d[P.at] - (i || !w || !BAY ? 0 : 1.2))) : sell; };
    const all = opts.map((o, i) => {
      const b = G.boats[o.b], up = G.boom[b.p], w = worth(b) + b.hold.filter(k => k === up).length * (PAY[up] || 0), n = take(b, G), room = cap(b) - b.hold.length, end = o.path[o.path.length - 1], P = o.port != null ? PORTS[o.port] : null, foe = this.rival(o), dry = b.deep ? 0 : 1, shot = this.quarry(o);
      let v = -hope(w, room, b.at, n) + (b.port == null ? chance(b.at) * 12 * dry : 0) + this.R.coin() * L.noise;
      if (P) v += P.pays ? w * P.pays * 3 + /* selling never counts against a ship, however long the next trip */ Math.max(0, hope(0, cap(b), end, n)) : P.kind === 'yard' ? hope(w, room + 1, end, 2) + (this.wants(b) ? 5 : this.grows(o.port, b) ? 3 : -9) : hope(w + PAY[P.kind] * Math.min(n, room, G.stock[o.port]), room - n, end, n);
      else { const loot = foe ? haul(foe, Math.min(seize(b), room)) : [], x = loot.reduce((t, k) => t + PAY[k], 0); v += hope(w + x, room - loot.length, end, n) - chance(end) * 12 * dry - ({ s: -.8 - L.hunt * 1.5, m: .25 }[MARK.get(end)] || 0) + (foe ? .2 + L.hunt * (this.fair(foe.p) ? 2 + worth(foe) : -3) : 0); }
      if (shot) v += .2 + L.hunt * (this.fair(shot.p) ? 2 + worth(shot) : -3);
      if (b.hold.length && !tough(b) && this.lairs().some(q => o.path.includes(q))) v -= PAY[finest(b)] * 1.1;
      if (b.port == null && !b.deep && G.aim.includes(b.at)) v += 3 + w; if (!P && !b.deep && G.aim.includes(end)) v -= 3 + w;
      if (P?.kind !== 'yard' && PORTS[b.port]?.kind !== 'yard' && (BOAT ? this.errand(b) : this.wants(b))) v += (BOAT ? .5 : LEAN) * (yardward(b.at) - yardward(end));
      if (POLICE && !b.deep) { const hot = this.glare(); if (b.port == null && hot.includes(b.at)) v += 5 + w * 2; if (!P && this.watched(end)) v -= 8 + w * 3; else if (!P && hot.includes(end)) v -= 5 + w * 2; }
      if (SHARK) { if (b.port == null && !tough(b) && this.doomed(b, b.at)) v += this.doomed(b, end) && !P ? 0 : 3 + w * 1.5; if (!P && !tough(b) && !G.sharks.some(s => s.prey === b.id) && G.sharks.some(s => s.at >= 0 && FAR[s.at][end] <= SCENT)) v -= .4; }
      if (!P && !tough(b) && this.next().includes(end)) v -= w ? w * 1.1 : 5;
      if (P && P.pays && G.cash[b.p] + this.fetches(b) >= GOAL) v += 50;
      return [v, i];
    });
    /* an easy one often moves without looking */
    if (L.slip && this.R.coin() < L.slip) return this.R.rnd(opts.length);
    return all.sort((a, b) => b[0] - a[0])[0][1];
  }
  /* whom a deadly bot goes for: the people, or anyone if there are none */
  fair(p) { const s = this.G.seats; return p !== this.G.turn && (s[p] === 'human' || !s.includes('human')); }
}

/* ---------- one private game, kept on the phone that started it ----------
   It holds the seats, checks who is speaking, and passes only sensible requests on to the rules above. Everyone else's phone,
   and this phone's own screen, only ever hears what happened. A line is anything with say(message) and bye(code). */
const DAY = 864e5, SLOW = 90e3, AWAY = 25e3, /* and once someone away has been played for, how long each of their questions waits until they are back */ GONE = 5e3, BACK = 40e3, QUIET = 17e3, PER_GO = 9e3, LONGEST = 200;
const hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');
const digest = async key => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(key))));
const newKey = () => hex(crypto.getRandomValues(new Uint8Array(24)));
const same = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const whole = (v, most) => Number.isInteger(v) && v >= 0 && v <= most;

class Room {
  /* r is what gets saved: seats [{who:'human'|'bot'|'open'|'off', key}], phase, snap, tape, count, due, used */
  constructor(r, save) { this.r = r; r.paint ??= [0, 1, 2, 3]; r.level ??= 1; r.wear ??= [0, 0, 0, 0]; if (r.v !== 26) { r.v = 26; r.tape = []; r.map ??= 'bermuda'; const G = r.snap; if (G) { G.map = r.map; G.aim ??= []; G.cops ??= []; G.sharks ??= Array.from({ length: SHARK }, () => ({ at: -1, prey: -1 })); delete G.shark; G.hold ??= [0, 0, 0]; G.level ??= 1; G.round ??= 1; G.sold ??= [[], [], [], []]; G.lost ??= [0, 0, 0, 0]; G.swept ??= [0, 0, 0, 0]; G.boom ??= [null, null, null, null]; G.anchor ??= [0, 0, 0, 0]; if (!Array.isArray(G.pirate)) G.pirate = [G.pirate || 0]; /* a map that has gained or lost a port since: the steps are counted anew, so ships at sea, or at a port that is gone, go back to a dock */ if (r.map === M.id && (G.stock.length !== PORTS.length || G.boats.some(b => !b.gone && !NEXT[b.at]))) { G.stock = PORTS.map((P, i) => P.stock && G.stock[i] || P.stock); G.aim = []; for (const b of G.boats) if (!PORTS[b.last]) b.last = 0; const go = Object.assign(Object.create(Go.prototype), { G }); for (const b of G.boats) if (!b.gone && !PORTS[b.port]) go.moor(b); } } } this.save = save; this.go = null; this.lines = new Map(); this.knock = new Set(); this.absent = new Set(); this.last = Date.now(); this.timer = setInterval(() => this.tick(), 1000); }
  static async fresh(key) { return { v: 26, map: M.id, phase: 'lobby', seats: [{ who: 'human', key: await digest(key) }, { who: 'open' }, { who: 'open' }, { who: 'off' }], snap: null, tape: [], count: 0, due: null, used: Date.now() }; }

  /* ---- the door: a first message is either the key to a seat or a request to join ---- */
  async admit(line, text) { this.knock.add(line); try { await this.check(line, text); } finally { this.knock.delete(line); } }
  async check(line, text) {
    const m = this.read(text), r = this.r; if (!m || !r) return line.bye(4400);
    if (m.t === 'hi') { const mark = await digest(m.key), seat = r.seats.findIndex(s => s.who === 'human' && same(s.key, mark)); return seat < 0 ? line.bye(4401) : this.sit(line, seat); }
    if (m.t !== 'join') return line.bye(4400);
    if (r.phase !== 'lobby') return line.bye(4410);
    const seat = r.seats.findIndex(s => s.who === 'open'); if (seat < 0) return line.bye(4411);
    const key = newKey(); r.seats[seat] = { who: 'human', key: '' }; r.seats[seat].key = await digest(key);
    line.say({ t: 'seat', key }); this.sit(line, seat); this.tellLobby();
  }
  sit(line, seat) {
    for (const [l, at] of this.lines) if (at.seat === seat) { this.lines.delete(l); l.bye(4409); }
    this.absent.delete(seat); const r = this.r, now = Date.now(); this.lines.set(line, { seat, heard: now, n: 10, t: now }); r.used = now;
    if (r.phase === 'play' && !r.due) this.setDue(); if (r.phase === 'play' && this.need()?.p === seat) r.due = Math.max(r.due || 0, now + BACK);
    line.say(this.view(seat)); this.keep(); this.here();
  }
  read(text) { if (typeof text !== 'string' || text.length > LONGEST) return null; let m; try { m = JSON.parse(text); } catch { return null; } return m && typeof m === 'object' && !Array.isArray(m) && typeof m.t === 'string' ? m : null; }

  /* ---- messages from phones ---- */
  hear(line, text) {
    /* a word that arrives while its sender is still being looked up is let go by: the phone is told where things stand a moment later */
    if (this.r && this.knock.has(line)) return;
    const at = this.lines.get(line), r = this.r; if (!at || !r) return line.bye(4401);
    /* no more than ten messages at once, then four a second */
    const now = Date.now(); at.heard = now; at.n = Math.min(10, at.n + (now - at.t) / 250); at.t = now; if (--at.n < 0) return this.cut(line, 4429);
    if (text === 'ping') return line.say('pong');
    const m = this.read(text), seat = at.seat; if (!m) return this.cut(line, 4400);
    if (m.t === 'sync') return line.say(this.view(seat));
    if (m.t === 'leave') return this.leave(line, seat);
    /* before the start, each player may repaint their own ships, and the host the bots'; a colour another person has is theirs to keep */
    if (r.phase === 'lobby' && m.t === 'paint') {
      const at = whole(m.c, PAINTS - 1) ? r.paint.indexOf(m.c) : -2; if (at === -2 || !whole(m.p, 3) || !(m.p === seat || seat === 0 && r.seats[m.p].who !== 'human') || at >= 0 && at !== m.p && at !== seat && r.seats[at].who === 'human') return;
      if (at >= 0) r.paint[at] = r.paint[m.p]; r.paint[m.p] = m.c; this.keep(); return this.tellLobby();
    }
    /* and say what flag and sticker their own ships wear */
    if (r.phase === 'lobby' && m.t === 'wear') { /* seven times the flag and the sticker, or for the newer ones a hundred, ten times the flag and the sticker: see js/game/dressing.js */ if ((whole(m.n, 48) || whole(m.n, 199) && m.n >= 100 && (m.n >= 170 || m.n % 10 > 6)) && r.wear[seat] !== m.n) { r.wear[seat] = m.n; this.keep(); this.tellLobby(); } return; }
    if (r.phase === 'lobby') return this.lobby(seat, m);
    if (r.phase === 'over') { if (m.t === 'again' && seat === 0) this.start(); else if (m.t === 'regroup' && seat === 0) this.regroup(); return; }
    /* a move counts only from the player being asked, for the question being asked, once */
    const need = this.need(); if (!need || need.p !== seat || m.s !== r.count) return;
    let a;
    if (m.t === 'roll' && need.k === 'roll') a = {};
    else if (m.t === 'sail' && need.k === 'sail' && whole(m.o, need.opts.length - 1)) a = { o: m.o };
    else if (m.t === 'answer' && (need.k === 'yard' || need.k === 'offer') && whole(m.a, need.k === 'yard' ? 5 : 1)) a = { a: m.a };
    else if (m.t === 'steer' && need.k === 'aim' && whole(m.d, 3)) a = this.go.gust(need.i, m.d);
    else return;
    r.used = now; this.move(a);
  }
  lobby(seat, m) {
    const r = this.r; if (seat !== 0) return;
    if (m.t === 'seat' && whole(m.p, 3) && m.p !== 0) {
      const was = r.seats[m.p].who; r.seats[m.p] = { who: { human: 'open', open: 'bot', bot: 'off', off: 'open' }[was] }; r.wear[m.p] = 0;
      if (was === 'human') for (const [l, at] of [...this.lines]) if (at.seat === m.p) this.cut(l, 4403); this.keep(); return this.tellLobby();
    }
    if (m.t === 'level' && whole(m.l, 2)) { r.level = m.l; this.keep(); return this.tellLobby(); }
    if (m.t === 'start' && r.seats.filter(s => s.who === 'human' || s.who === 'bot').length > 1) this.start();
  }
  leave(line, seat) {
    const r = this.r; if (seat === 0) return this.end();
    r.seats[seat] = { who: r.phase === 'lobby' ? 'open' : 'bot' }; if (r.phase === 'lobby') r.wear[seat] = 0; this.lines.delete(line); line.bye(4400);
    if (r.phase === 'lobby') { this.keep(); return this.tellLobby(); }
    if (r.phase === 'play') { r.snap.seats[seat] = 'bot'; const mine = this.need()?.p === seat, a = mine && this.stand(); this.go.G.seats[seat] = 'bot'; if (mine) this.move(a); else this.keep(); }
    this.here();
  }
  cut(line, code) { this.lines.delete(line); line.bye(code); this.gone(); }
  drop(line) { this.knock.delete(line); if (this.lines.delete(line)) this.gone(); }
  gone() { const r = this.r; if (!r) return; this.here(); if (r.phase === 'play' && !this.present()[this.need()?.p]) r.due = Math.min(r.due || Infinity, Date.now() + AWAY); this.keep(); }

  /* ---- playing ---- */
  need() { if (this.r?.phase !== 'play') return null; this.go ??= new Go(this.r.snap, this.r.tape); return this.go.need; }
  start() { const r = this.r; r.seats.forEach((s, p) => { if (s.who === 'open') r.seats[p] = { who: 'off' }; }); r.phase = 'play'; r.snap = newGame(r.seats.map(s => s.who), undefined, r.level); r.tape = []; r.count = 0; this.go = null; this.cast(p => this.view(p, true)); this.on([], new Go(r.snap)); }
  /* after a game, everyone goes back to the waiting room, where ships are dressed. Free seats open again */
  regroup() { const r = this.r; r.seats.forEach((s, p) => { if (s.who === 'off') r.seats[p] = { who: 'open' }; }); r.phase = 'lobby'; r.snap = null; r.tape = []; r.count = 0; r.due = null; this.go = null; this.absent.clear(); this.keep(); this.tellLobby(); }
  move(a) { const from = this.go.tape.length; this.go.answer(a); this.on(this.go.tape.slice(from), this.go); }
  /* carry on until a person has to decide something, then save, then tell everyone */
  on(items, go) {
    const r = this.r, list = [...items]; let goes = 0; if (!items.length) list.push(...go.tape);
    while (!go.need) {
      goes++; if (go.G.over !== null) { r.phase = 'over'; r.snap = go.G; list.push({ k: 'over', G: go.G }); go = null; break; }
      r.snap = go.G; list.push({ k: 'go', G: r.snap }); go = new Go(r.snap); list.push(...go.tape);
    }
    this.go = go; r.tape = go ? go.tape : []; const first = r.count; r.count += list.length; this.setDue(goes); this.keep();
    this.cast(() => ({ t: 'play', i: first, items: list }));
  }
  setDue(goes = 0) { const p = this.need()?.p; this.r.due = p === undefined ? null : Date.now() + (this.present()[p] ? SLOW : this.absent.has(p) ? GONE : AWAY) + goes * PER_GO; }
  /* what a computer player would do, for someone who has gone quiet */
  stand() { const n = this.need(); return n.k === 'roll' ? {} : this.go.auto(n); }
  tick() {
    const r = this.r, now = Date.now(); if (!r) return; const slept = now - this.last; this.last = now;
    /* this phone was asleep: give everyone time to find it again */
    if (slept > 8e3) { for (const at of this.lines.values()) at.heard = now; if (r.due) r.due = Math.max(r.due, now + BACK); return; }
    if (now - r.used > DAY) return this.end();
    for (const [l, at] of [...this.lines]) if (at.seat !== 0 && now - at.heard > QUIET) this.cut(l, 4408);
    if (r.phase === 'play' && r.due && now >= r.due && this.need()) { const p = this.need().p; if (!this.present()[p]) this.absent.add(p); this.cast(() => ({ t: 'stood', p })); this.move(this.stand()); }
  }
  end() { clearInterval(this.timer); const all = [...this.lines.keys()]; this.lines.clear(); this.r = null; this.save(null); for (const l of all) l.bye(4404); }
  keep() { if (this.r) this.save(this.r); }

  /* ---- telling phones ---- */
  present() { const on = [false, false, false, false]; for (const at of this.lines.values()) on[at.seat] = true; return on; }
  view(seat, bare) { const r = this.r; return { t: 'state', v: 26, map: M.id, paint: r.paint, wear: r.wear, level: r.level, you: seat, host: 0, phase: r.phase, who: r.seats.map(s => s.who), on: this.present(), snap: r.snap, i: r.count - (bare ? 0 : r.tape.length), tape: bare ? [] : r.tape }; }
  tellLobby() { this.cast(p => this.view(p)); }
  here() { this.cast(() => ({ t: 'here', on: this.present(), host: 0, who: this.r.seats.map(s => s.who) })); }
  cast(make) { for (const [l, at] of [...this.lines]) l.say(make(at.seat)); }
}

/* ---------- the line between two phones ----------
   A free public service (PeerJS) introduces the phones, then they talk straight to each other. The service is not trusted:
   the game's meeting place and its lock are both worked out from the code, so without the code nobody, the service included,
   can find the game, read it, or put a word in. */
const te = new TextEncoder(), td = new TextDecoder(), ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] };
async function secrets(code) {
  const raw = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: te.encode('bermuda friends 1'), iterations: 300000 }, raw, 384);
  return { id: 'bermuda-' + hex(bits.slice(0, 16)), base: await crypto.subtle.importKey('raw', bits.slice(16), 'HKDF', false, ['deriveKey']) };
}
/* a fresh lock for every line, from the code and a random number from each side; every message is sealed, and counted so none can be repeated, dropped or moved */
async function lock(base, fromGuest, fromHost, guest) {
  const salt = new Uint8Array(32); salt.set(fromGuest); salt.set(fromHost, 16);
  const key = (info, use) => crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: te.encode(info) }, base, { name: 'AES-GCM', length: 256 }, false, [use]);
  const out = await key(guest ? 'to host' : 'to guest', 'encrypt'), into = await key(guest ? 'to guest' : 'to host', 'decrypt'); let o = 0, i = 0;
  const iv = n => { const b = new Uint8Array(12); new DataView(b.buffer).setUint32(8, n); return b; };
  return { seal: s => crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv(o++) }, out, te.encode(s)), open: async b => td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv(i++) }, into, b)) };
}
/* wraps one connection: random numbers first, then nothing but sealed messages, strictly in order */
function sealed(c, base, guest, most, { ready, hear, shut }) {
  const mine = crypto.getRandomValues(new Uint8Array(16)); let box = null, dead = false, ins = Promise.resolve(), outs = Promise.resolve(), late = setTimeout(() => stop(0), 15000);
  const stop = code => { if (dead) return; dead = true; clearTimeout(late); setTimeout(() => { try { c.close(); } catch { } }, 250); shut(code); };
  const say = m => { if (!dead) outs = outs.then(async () => { const b = await box.seal(typeof m === 'string' ? m : JSON.stringify(m)); if (c.open) c.send(b); }).catch(() => stop(0)); };
  c.on('open', () => { if (guest) c.send(mine.buffer.slice(0)); }); c.on('close', () => stop(0)); c.on('error', () => stop(0));
  c.on('data', d => {
    ins = ins.then(async () => {
      if (dead) return; if (d instanceof Blob) d = await d.arrayBuffer(); if (ArrayBuffer.isView(d)) d = d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength);
      if (!(d instanceof ArrayBuffer) || d.byteLength > most) return stop(4400);
      if (!box) { if (d.byteLength !== 16) return stop(4400); const theirs = new Uint8Array(d); if (!guest) c.send(mine.buffer.slice(0)); box = await lock(base, guest ? mine : theirs, guest ? theirs : mine, guest); if (guest) { clearTimeout(late); ready(); } return; }
      const text = await box.open(d); clearTimeout(late); if (text.startsWith('bye ')) return stop(+text.slice(4) || 0); hear(text);
    }).catch(() => stop(4401));
  });
  return { say, bye(code) { say('bye ' + code); outs.then(() => stop(code)); } };
}
const Door = { most: 12,
  /* the phone that started the game waits here for the others */
  async host(code, token, room, tell) {
    const { id, base } = await secrets(code); let peer = null, open = 0, over = false, again = 0;
    const start = () => {
      if (over) return; peer = new Peer(id, { token, debug: 0, config: ICE });
      peer.on('open', () => tell(true)); peer.on('disconnected', () => { tell(false); retry(2000); });
      peer.on('error', e => { if (e.type === 'peer-unavailable' || e.type === 'webrtc') return; tell(false); if (e.type === 'unavailable-id' || e.type === 'invalid-id') { peer.destroy(); peer = null; } retry(3500); });
      peer.on('connection', c => {
        if (open >= Door.most || c.serialization !== 'raw') return c.close(); open++; let known = false;
        const line = sealed(c, base, false, 400, { ready() { }, hear(text) { if (known) room.hear(line, text); else { known = true; room.admit(line, text); } }, shut() { open--; room.drop(line); } });
      });
      peer.on('call', c => c.close());
    };
    const retry = ms => { clearTimeout(again); again = setTimeout(() => { if (over) return; if (!peer || peer.destroyed) start(); else if (peer.disconnected) peer.reconnect(); }, ms); };
    start(); return { wake() { if (!peer || peer.destroyed || peer.disconnected) retry(50); }, close() { over = true; clearTimeout(again); peer?.destroy(); } };
  },
  /* everyone else finds that phone by the code; the result behaves like an ordinary connection */
  dial(code, first) {
    const w = { readyState: 0, onmessage: null, onclose: null, send() { }, close() { finish(0); } }; let over = false, peer = null, line = null;
    const finish = c => { if (over) return; over = true; w.readyState = 3; clearTimeout(late); setTimeout(() => peer?.destroy(), 400); w.onclose?.({ code: c }); }, late = setTimeout(() => finish(0), 20000);
    secrets(code).then(({ id, base }) => {
      if (over) return; peer = new Peer(hex(crypto.getRandomValues(new Uint8Array(16))), { debug: 0, config: ICE });
      peer.on('error', e => finish(e.type === 'peer-unavailable' ? 4040 : 0)); peer.on('connection', c => c.close()); peer.on('call', c => c.close());
      peer.on('open', () => { if (line) return; line = sealed(peer.connect(id, { reliable: true, serialization: 'raw' }), base, true, 262144, { ready() { clearTimeout(late); w.readyState = 1; w.send = m => line.say(m); line.say(first); }, hear(text) { w.onmessage?.({ data: text }); }, shut: finish }); });
    }).catch(() => finish(0));
    return w;
  },
  /* the starting phone's own screen, joined to the game without leaving the phone */
  home(room, key) {
    const w = { readyState: 1, onmessage: null, onclose: null, send(m) { setTimeout(() => room.r && room.hear(line, m)); }, close() { w.readyState = 3; room.drop(line); } };
    const line = { say(m) { const text = typeof m === 'string' ? m : JSON.stringify(m); setTimeout(() => w.onmessage?.({ data: text })); }, bye(code) { w.readyState = 3; setTimeout(() => w.onclose?.({ code })); } };
    setTimeout(() => room.admit(line, JSON.stringify({ t: 'hi', key }))); return w;
  },
};
window.Referee = { Room, Door, newKey, newGame, Go, MAP, LEVELS };
})();
