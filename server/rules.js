/* The referee. Every die, price, storm and coin in an online game is decided here, on the server.
   Phones only ever send "roll", "that ship, that way", "yes or no", or "storm over there"; anything else is ignored.
   The map below must match the one in game.js, laid out at one fixed length (LONG). */

/* ---------- the map ---------- */
const LONG = 1.2, TOP = -13.2 * LONG, END = 11.3 * LONG;
const PORTS = [[4.2, -9.1, 0, -1, 'oil'], [-3.9, 5.65, 0, 1, 'banana'], [5.2, -3.3, -1, 0, 'coffee'], [-2.7, -1.5, -1, 0, 'market', 1], [4.3, 6.7, 0, 1, 'market', 2], [3.55, 2.9, 1, 0, 'yard']]
  .map(([x, z0, ox, oz, kind, pays]) => ({ x, z0, z: (z0 + oz * 3.9) * LONG - oz * 3.9, ox, oz, kind, pays }));
const CROSS = { J1: [-6.95, .65], J5: [1.3, .35], J3: [.1, 8.95], F: [.95, -6.5] };
const HEAD = { P0: [1, 0], P1: [1, .12], P2: [0, -1], P3: [0, 1], P4: [-1, 0], P5: [0, 1], J1: [0, 1], J3: [0, -1], J5: [0, -1], F: [-1, 0] };
const LANES = [['P3', 'J1', []], ['J1', 'J5', [[-5.2, 2.05], [-3, 2.15], [-.9, 1.45]], { 3: 'c' }, { out: [.62, .78], in: [1, -.35] }], ['J5', 'P2', []], ['P2', 'F', [], {}, { in: [-.35, -.94] }],
  ['F', 'P3', [[-1.7, -5.55], [-4.2, -5.25], [-5.95, -4]], { 2: 'm' }, { out: [-.9, .44] }],
  ['J1', 'P1', [[-7.45, 3.3], [-7.45, 6.2], [-6.75, 8.5], [-5.5, 9.45]], { 3: 's' }, { out: [-.26, .97] }], ['P1', 'J3', [[-1.9, 10.3]], {}, { in: [.42, -.91] }],
  ['J3', 'J5', [[-.05, 6.4], [.45, 3.5]], { 3: 's' }], ['J5', 'P5', [[3.6, -.35], [5.9, -.2], [7.3, .9]], { 3: 's' }, { out: [.96, -.28] }],
  ['P5', 'P4', [[7.45, 5.5], [7.25, 8.6], [6.25, 10.55]], { 4: 's' }], ['P4', 'J3', [[2.05, 10.45]], {}, { in: [-.42, -.91] }],
  ['F', 'P0', [[-1.25, -7.75], [-3.4, -8.05], [-5.6, -8.5], [-7, -9.8], [-6.9, -11.6], [-5.3, -12.9], [-2.7, -13.2], [.8, -13.05]], {}, { out: [-.8, -.6] }],
  ['P0', 'F', [[6.5, -12.4], [7.45, -10.6], [7.05, -8.2], [5.2, -6.8], [2.95, -6.5]], { 3: 'c' }]];
const BAY = { x: -3.3, z: -10.6 * LONG, rx: 4.4, rz: 3.15 * LONG };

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
    return { count: Math.max(1, Math.round(long / 2)), at(f) { const d = f * long; let i = 1; while (i < sum.length - 1 && sum[i] < d) i++; const A = line[i - 1], B = line[i], t = (d - sum[i - 1]) / (sum[i] - sum[i - 1] || 1); return { x: A[0] + (B[0] - A[0]) * t, z: A[1] + (B[1] - A[1]) * t }; } };
  });
})();
const STEP = [], NEXT = [], ID = {}, PORTAT = new Map(), MARK = new Map();
const node = (x, z) => { STEP.push({ x, z, bay: ((x - BAY.x) / BAY.rx) ** 2 + ((z - BAY.z) / BAY.rz) ** 2 < 1 }); NEXT.push([]); return STEP.length - 1; };
PORTS.forEach((P, i) => { P.at = ID['P' + i] = node(P.x + P.ox * 3.9, P.z + P.oz * 3.9); PORTAT.set(P.at, i); });
for (const k of ['J1', 'J5', 'J3', 'F']) ID[k] = node(CROSS[k][0], CROSS[k][1] * LONG);
LANES.forEach(([a, b, , marks = {}], lane) => { const c = LANE[lane], n = c.count; let last = ID[a]; for (let k = 1; k < n; k++) { const p = c.at(k / n), q = node(p.x, p.z); if (marks[k]) MARK.set(q, marks[k]); NEXT[last].push(q); last = q; } NEXT[last].push(ID[b]); });
const N = STEP.length;
const reach = at => { const d = Array(N).fill(99), q = [at]; d[at] = 0; while (q.length) { const a = q.shift(); for (const x of NEXT[a]) if (d[x] > d[a] + 1) { d[x] = d[a] + 1; q.push(x); } } return d; };
const DIST = PORTS.map(P => reach(P.at));
/* the pirate ship's round: the steps in its own waters, then a short hop back to the start */
const LOOP = STEP.map((q, i) => ({ ...q, i })).filter(q => q.bay && !PORTAT.has(q.i)).map(q => q.i);
{ const a = STEP[LOOP[LOOP.length - 1]], b = STEP[LOOP[0]], n = Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 2.2); for (let k = 1; k < n; k++) LOOP.push(-1); }
export const MAP = { STEP, NEXT, PORTS, MARK, LOOP, LONG };

/* ---------- fixed numbers ---------- */
const CATCH = 2.05, GOAL = 30, ROOM = 3, FEE = 10, STORE = 5, LOST = 5, RANGE = { oil: [5, 10], banana: [3, 6], coffee: [1, 4] };
const LUCK = [-2, -1, -3, 1, 2, 3];
const MID = k => (RANGE[k][0] + RANGE[k][1]) / 2, PAY = { oil: MID('oil') / 2.5, banana: MID('banana') / 2.5, coffee: MID('coffee') / 2.5 };
const worth = b => b.hold.reduce((t, k) => t + PAY[k], 0), dear = b => [...b.hold].sort((x, y) => PAY[y] - PAY[x]), finest = b => dear(b)[0], drop = (b, k) => b.hold.splice(b.hold.indexOf(k), 1);
const cap = b => b.tank ? ROOM * 2 : ROOM, take = b => b.tank ? 2 : 1, haul = (b, n) => dear(b).slice(0, Math.max(0, n));
const legal = (x, z) => PORTS.every(P => Math.hypot(x - P.x - P.ox * 1.15, z - P.z - P.oz * 1.15) >= 2.95);

/* ---------- chance: from the server's own secure source, never from a phone ---------- */
const buf = new Uint32Array(1);
const word = () => { crypto.getRandomValues(buf); return buf[0]; };
export const dice = { rnd(n) { const top = 4294967296 - 4294967296 % n; let v; do v = word(); while (v >= top); return v % n; }, coin: () => word() / 4294967296 };

/* ---------- one game: G is everything on the board ---------- */
export function newGame(seats, R = dice) {
  const G = { seats: [...seats], boats: [], cash: [0, 0, 0, 0], turn: 0, first: 0, tri: [0, 0], wet: 0, more: [], stock: [STORE, STORE, STORE], last: null, over: null, pirate: R.rnd(LOOP.length) };
  const open = []; for (let i = 0; i < 23; i++) for (let j = 0; j < 49; j++) { const x = -6.6 + i * .6, z = TOP + .6 + j * .6; if (z <= END && legal(x, z)) open.push([STEP.filter(q => Math.hypot(q.x - x, q.z - z) < CATCH).length + R.coin() * .9, x, z]); }
  open.sort((a, b) => a[0] - b[0]); G.tri = open[R.rnd(Math.min(6, open.length))].slice(1);
  const w = [0, 1, 2, 3].filter(p => seats[p] !== 'off');
  w.forEach((p, i) => [0, 1, 2].forEach(n => G.boats.push({ id: G.boats.length, p, n, at: PORTS[n].at, port: i < 3 ? n : null, slot: [1, 0, 2][i] ?? 0, last: n, hold: [PORTS[n].kind] })));
  G.first = G.turn = w[R.rnd(w.length)];
  return G;
}

/* One player's go. Everything that happens is written on a tape, in order: phones play the tape back, and the server
   can pick a half-finished go up again from the last full position and the tape. A question for a player is yielded. */
export class Go {
  constructor(G, tape = [], R = dice) { this.G = structuredClone(G); this.tape = [...tape]; this.pos = 0; this.R = R; this.run = this.play(); this.need = this.run.next().value ?? null; }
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
  storms() { return this.G.wet ? [this.G.tri, ...this.G.more] : [this.G.tri]; }
  shut(x) { return this.storms().some(q => Math.hypot(STEP[x].x - q[0], STEP[x].z - q[1]) < CATCH); }
  berth(p, b) { return [1, 0, 2].find(s => !this.G.boats.some(o => o !== b && o.port === p && o.slot === s)); }
  useful(p, b) { const G = this.G; return PORTS[p].pays ? b.hold.length > 0 : PORTS[p].kind === 'yard' ? !b.tank && G.cash[b.p] >= FEE : b.hold.length < cap(b) && G.stock[p] > 0; }
  lair() { return LOOP[this.G.pirate]; }
  rival(o) { return o.port == null ? this.G.boats.find(x => x.p !== this.G.boats[o.b].p && x.port == null && x.at === o.path[o.path.length - 1]) : null; }
  routes(b, n) {
    const G = this.G, out = new Map(), keep = (k, o) => { if (!out.has(k) || out.get(k).path.length > o.path.length) out.set(k, { b: b.id, slot: null, ...o }); };
    const free = x => !G.boats.some(o => o !== b && o.port == null && o.at === x), open = x => !G.boats.some(o => o !== b && o.p === b.p && o.port == null && o.at === x);
    const walk = (at, path) => {
      for (const x of NEXT[at]) {
        if (this.shut(x)) { let k = path.length; while (k && !open(path[k - 1])) k--; if (k) keep('s' + path[k - 1], { path: path.slice(0, k), port: null }); continue; }
        const way = [...path, x], p = PORTAT.get(x);
        if (p !== undefined && this.useful(p, b)) {
          const slot = this.berth(p, b);
          if (slot !== undefined) { keep('p' + p, { path: way, port: p, slot }); if (way.length >= n) continue; }
          else if (PORTS[p].pays) { let k = path.length; while (k && !free(path[k - 1])) k--; if (k) keep('s' + path[k - 1], { path: path.slice(0, k), port: null }); if (way.length >= n) continue; }
        }
        if (way.length >= n && open(x)) { keep('s' + x, { path: way, port: null }); continue; }
        if (way.length < n + 7) walk(x, way);
      }
    };
    walk(b.at, []); return [...out.values()];
  }
  /* everywhere storm i could stop, moving along one line only */
  tracks(i = 0, least = 2) {
    const G = this.G, [a, c] = i ? G.more[i - 1] : G.tri, rest = this.storms().filter((_, k) => k !== i), out = [], ok = (x, z) => legal(x, z) && rest.every(q => Math.hypot(q[0] - x, q[1] - z) > 4.2);
    for (let x = -7.2; x <= 7.201; x += .2) if (Math.abs(x - a) >= least && ok(x, c)) out.push([x, c]);
    for (let z = TOP + .6; z <= END; z += .2) if (Math.abs(z - c) >= least && ok(a, z)) out.push([a, z]);
    return out;
  }
  aimed(x, z) {
    const [a, c] = this.G.tri, all = this.tracks(0, .5), side = Math.abs(x - a) >= Math.abs(z - c), on = all.filter(q => (q[1] === c) === side);
    const near = (on.length ? on : all).sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z)); return near[0] || [a, c];
  }
  lit(b, x, z) { return !b.gone && b.port == null && Math.hypot(STEP[b.at].x - x, STEP[b.at].z - z) < CATCH; }

  /* ---- a go from start to finish ---- */
  *play() {
    const G = this.G; this.over = false;
    for (const b of this.fleet(G.turn)) delete b.fresh;
    if (this.pos >= this.tape.length && G.seats[G.turn] !== 'bot') yield { k: 'roll', p: G.turn };
    const die = this.mark('die', () => { const n = this.R.rnd(6) + 1; return { n, opts: this.fleet(G.turn).filter(b => !b.gone).flatMap(b => this.routes(b, n)) }; });
    if (!die.opts.length) return die.n === 6 ? yield* this.steer() : this.pass(false);
    const o = die.opts[(yield* this.ask('sail', { opts: die.opts })).o], b = G.boats[o.b];
    b.port = null;
    for (const at of o.path) { b.at = at; if (b.hold.length && at === this.lair() && (yield* this.raid(b))) return this.end(b.p); }
    if (o.port != null) { b.port = o.port; b.slot = o.slot; if (PORTS[o.port].kind !== 'yard') b.last = o.port; if (yield* this.trade(b)) return this.end(b.p); }
    else { const foe = this.rival(o); if (foe) this.ram(b, foe); }
    const mark = b.port == null ? MARK.get(b.at) : null;
    if (mark === 'c') { const n = LUCK[this.mark('luck', () => ({ i: this.R.rnd(LUCK.length) })).i]; G.cash[b.p] = Math.max(0, G.cash[b.p] + n); if (G.cash[b.p] >= GOAL) return this.end(b.p); }
    else if (mark === 'm') this.monsoon();
    if (die.n === 6 || mark === 's') return yield* this.steer();
    this.pass(false);
  }
  price(k) { return this.mark('price', () => ({ n: RANGE[k][0] + this.R.rnd(RANGE[k][1] - RANGE[k][0] + 1) })).n; }
  earn(b, n) { this.G.cash[b.p] += n; return this.G.cash[b.p] >= GOAL; }
  *trade(b) {
    const G = this.G, P = PORTS[b.port];
    if (P.pays && b.hold.length) { const all = b.hold; b.hold = []; let sum = 0; for (const k of all) sum += this.price(k); return this.earn(b, sum * P.pays); }
    if (P.kind === 'yard') { if (!b.tank && G.cash[b.p] >= FEE && (yield* this.ask('yard', { b: b.id })).a === 0) { G.cash[b.p] -= FEE; b.tank = true; } return false; }
    this.load(b); return false;
  }
  load(b) { const G = this.G, P = PORTS[b.port]; if (!P.pays && P.kind !== 'yard') for (let k = take(b); k && b.hold.length < cap(b) && G.stock[b.port] > 0; k--) { G.stock[b.port]--; b.hold.push(P.kind); } }
  /* pirates: sometimes they just take the best cargo, otherwise they offer to buy it */
  *raid(b) {
    const k = finest(b), first = this.mark('raid', () => { if (this.R.coin() < .33) return { bid: null }; const v = RANGE[k][0] + this.R.rnd(RANGE[k][1] - RANGE[k][0] + 1); return { bid: v + this.R.rnd(v + 1) }; });
    if (first.bid == null) { drop(b, k); return false; }
    if ((yield* this.ask('offer', { bid: first.bid, good: k })).a === 0) { drop(b, k); return this.earn(b, first.bid); }
    if (this.mark('mood', () => ({ take: this.R.coin() < .34 })).take) drop(b, k);
    return false;
  }
  ram(b, foe) {
    for (const k of haul(foe, Math.min(take(b), cap(b) - b.hold.length))) { drop(foe, k); b.hold.push(k); }
    const home = PORTS[foe.last].at, p = [0, 1, 2, 3, 4].filter(k => this.berth(k, foe) !== undefined).sort((x, y) => DIST[x][home] - DIST[y][home])[0];
    foe.slot = this.berth(p, foe); foe.port = p; foe.last = p; foe.at = PORTS[p].at; if (!foe.hold.length) this.load(foe);
  }
  *steer() { const q = yield* this.ask('aim'); this.fly([[0, q.x, q.z]]); this.pass(true); }
  drift(i, far) {
    return this.mark('wind', () => {
      const G = this.G, R = this.R; let q;
      if (far) { for (let k = 0; k < 300 && !q; k++) { const x = (R.coin() - .5) * 14.4, z = TOP + .6 + R.coin() * (END - TOP - .6); if (legal(x, z) && [G.tri, ...G.more].every(q => Math.hypot(q[0] - x, q[1] - z) > 4.4)) q = [x, z]; } q ??= [0, 6.3 * LONG]; }
      else { const from = i ? G.more[i - 1] : G.tri, all = this.tracks(i), near = all.filter(q => Math.abs(q[0] - from[0]) + Math.abs(q[1] - from[1]) < 11), list = near.length ? near : all.length ? all : [from]; q = list[R.rnd(list.length)]; }
      return { x: q[0], z: q[1] };
    });
  }
  fly(list) { const G = this.G; for (const [i, x, z] of list) if (i) G.more[i - 1] = [x, z]; else G.tri = [x, z]; this.snatch(list); }
  snatch(list) { for (const b of this.G.boats) if (list.some(([, x, z]) => this.lit(b, x, z))) { b.at = -9; b.gone = LOST; b.fresh = true; } }
  monsoon() {
    const G = this.G, on = G.wet > 0; G.wet = this.seated().length * 2 + 1; if (on) return;
    G.more = []; for (const i of [1, 2]) { const q = this.drift(i, true); G.more.push([q.x, q.z]); } this.snatch(G.more.map((q, i) => [i + 1, ...q]));
  }
  /* the end of a go: the pirates take a step, storms move after a full round, lost ships come nearer to coming back */
  pass(steered) {
    const G = this.G, s = this.seated(); if (!s.includes(G.first)) G.first = s[0]; const n = s[(s.indexOf(G.turn) + 1) % s.length];
    G.pirate = (G.pirate + 1) % LOOP.length;
    const blow = list => this.fly(list.map(i => { const q = this.drift(i); return [i, q.x, q.z]; }));
    if (G.wet) { G.wet--; if (!G.wet) G.more = []; else if (G.wet < s.length * 2) blow(steered ? [1, 2] : [0, 1, 2]); }
    else if (n === G.first && !steered) blow([0]);
    for (const b of this.fleet(G.turn)) if (b.gone && !b.fresh && !--b.gone) {
      delete b.gone; const [x, z] = G.tri;
      b.at = STEP.map((q, i) => [Math.hypot(q.x - x, q.z - z), i]).filter(([, i]) => !PORTAT.has(i) && !this.shut(i) && !G.boats.some(o => o !== b && o.port == null && o.at === i)).sort((p, q) => (p[0] < 2.9) - (q[0] < 2.9) || p[0] - q[0])[0][1];
    }
    const some = G.stock.some(n => n > 0);
    if (!some && !G.boats.some(b => b.hold.length)) return this.finish();
    if (G.last == null) { if (!some) G.last = s.length * 10; } else if (--G.last <= 0) return this.finish();
    G.turn = n;
  }
  finish() { const G = this.G, s = this.seated(), top = Math.max(...s.map(p => G.cash[p])), best = s.filter(p => G.cash[p] === top); this.end(best.length > 1 ? -1 : best[0]); }
  end(p) { this.G.over = p; }

  /* ---------- computer players, and anyone who has gone missing ---------- */
  auto(need) {
    const G = this.G, R = this.R;
    if (need.k === 'sail') return { o: this.choose(need.opts) };
    if (need.k === 'yard') return { a: this.wants(G.boats[need.b]) ? 0 : 1 };
    if (need.k === 'offer') return { a: need.bid > MID(need.good) || R.coin() < .3 ? 0 : 1 };
    if (need.k === 'aim') { let best = [-9, ...G.tri]; const all = this.tracks(); for (let k = 0; k < 14 && all.length; k++) { const [x, z] = all[R.rnd(all.length)], s = G.boats.reduce((t, b) => t + (this.lit(b, x, z) ? (b.p === G.turn ? -3 : 1) * (1.5 + worth(b)) : 0), R.coin()); if (s > best[0]) best = [s, x, z]; } return { x: best[1], z: best[2] }; }
  }
  wants(b) { const G = this.G; return G.cash[b.p] >= FEE && G.cash[b.p] < GOAL - 4 && G.stock.reduce((t, n) => t + n, 0) >= 5 && !this.fleet(b.p).some(o => o.tank); }
  choose(opts) {
    const G = this.G, rush = G.stock.some(n => n > 0) ? .7 : 1.6, chance = at => { const d = Math.min(...this.storms().map(q => Math.hypot(STEP[at].x - q[0], STEP[at].z - q[1]))); return d < 2.5 ? .02 : d < 9 ? .07 : .03; };
    const best = (w, far) => Math.max(...PORTS.map(P => P.pays ? w * P.pays * 3 - rush * far[P.at] : -99));
    const hope = (w, room, at, n = 1) => { const d = reach(at), sell = w ? best(w, d) : -99; return room ? Math.max(sell, ...PORTS.map((P, i) => P.pays || !G.stock[i] ? -99 : best(w + PAY[P.kind] * Math.min(n, room, G.stock[i]), DIST[i]) - rush * d[P.at] - (i || !w ? 0 : 1.2))) : sell; };
    return opts.map((o, i) => {
      const b = G.boats[o.b], w = worth(b), n = take(b), room = cap(b) - b.hold.length, end = o.path[o.path.length - 1], P = o.port != null ? PORTS[o.port] : null, foe = this.rival(o);
      let v = -hope(w, room, b.at, n) + (b.port == null ? chance(b.at) * 12 : 0) + this.R.coin() * .9;
      if (P) v += P.pays ? w * P.pays * 3 + hope(0, cap(b), end, n) : P.kind === 'yard' ? hope(w, room + 3, end, 2) + (this.wants(b) ? 5 : -9) : hope(w + PAY[P.kind] * Math.min(n, room, G.stock[o.port]), room - n, end, n);
      else { const loot = foe ? haul(foe, Math.min(n, room)) : [], x = loot.reduce((t, k) => t + PAY[k], 0); v += hope(w + x, room - loot.length, end, n) - chance(end) * 12 - ({ s: -.8, m: .25 }[MARK.get(end)] || 0) + (foe ? .2 : 0); }
      if (b.hold.length && o.path.includes(this.lair())) v -= PAY[finest(b)] * 1.1;
      if (P && P.pays && G.cash[b.p] + b.hold.reduce((t, k) => t + MID(k), 0) * P.pays >= GOAL) v += 50;
      return [v, i];
    }).sort((a, b) => b[0] - a[0])[0][1];
  }
}
