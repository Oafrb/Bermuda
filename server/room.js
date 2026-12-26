/* One private game. Holds the seats, checks who is speaking, and passes only sensible requests on to the referee. */
import { DurableObject } from 'cloudflare:workers';
import { Go, newGame, dice } from './rules.js';

const DAY = 864e5, SLOW = 90e3, AWAY = 25e3, BACK = 40e3, QUIET = 70e3, PER_GO = 9e3, MOST_SOCKETS = 8, LONGEST = 200;
const hex = b => [...new Uint8Array(b)].map(v => v.toString(16).padStart(2, '0')).join('');
const digest = async key => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)));
const newKey = () => hex(crypto.getRandomValues(new Uint8Array(24)));
const same = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const whole = (v, most) => Number.isInteger(v) && v >= 0 && v <= most;

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.go = null; this.rate = new Map();
    /* kept in storage: seats [{who:'human'|'bot'|'open'|'off', key}], phase, snap, tape, count, due, used */
    ctx.blockConcurrencyWhile(async () => { this.r = (await ctx.storage.get('room')) ?? null; });
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  /* ---- seats: called by the front door, never by a phone directly ---- */
  async create() {
    if (this.r) return null;
    const key = newKey();
    this.r = { phase: 'lobby', seats: [{ who: 'human', key: await digest(key) }, { who: 'open' }, { who: 'open' }, { who: 'off' }], snap: null, tape: [], count: 0, due: null, used: Date.now() };
    await this.keep(); return { seat: 0, key };
  }
  async join() {
    const r = this.r; if (!r) return { error: 'gone' };
    if (r.phase !== 'lobby') return { error: 'started' };
    const seat = r.seats.findIndex(s => s.who === 'open'); if (seat < 0) return { error: 'full' };
    const key = newKey(); r.seats[seat] = { who: 'human', key: null }; r.seats[seat].key = await digest(key); await this.keep(); this.tellLobby(); return { seat, key };
  }
  async fetch(request) {
    const pair = new WebSocketPair(), [client, server] = [pair[0], pair[1]], key = (request.headers.get('Sec-WebSocket-Protocol') || '').split(',')[1]?.trim() || '';
    const headers = { 'Sec-WebSocket-Protocol': 'bermuda' }, refuse = (code, why) => { server.accept(); server.close(code, why); return new Response(null, { status: 101, webSocket: client, headers }); };
    if (!this.r) return refuse(4404, 'gone');
    const mark = await digest(key), seat = this.r.seats.findIndex(s => s.who === 'human' && same(s.key, mark));
    if (seat < 0) return refuse(4401, 'seat');
    if (this.ctx.getWebSockets().filter(w => w.readyState === 1).length >= MOST_SOCKETS) return refuse(4429, 'busy');
    for (const w of this.ctx.getWebSockets('seat' + seat)) w.close(4409, 'elsewhere');
    this.ctx.acceptWebSocket(server, ['seat' + seat]); server.serializeAttachment({ seat, since: Date.now() });
    const r = this.r; r.used = Date.now();
    if (r.phase === 'play' && !r.due) this.setDue(); if (r.phase === 'play' && this.need()?.p === seat) r.due = Math.max(r.due || 0, Date.now() + BACK);
    this.send(server, this.view(seat)); await this.keep(); this.here(); return new Response(null, { status: 101, webSocket: client, headers });
  }

  /* ---- messages from phones ---- */
  async webSocketMessage(ws, text) {
    const at = ws.deserializeAttachment(), seat = at?.seat, r = this.r; if (!r || r.seats[seat]?.who !== 'human') return ws.close(4401, 'seat');
    if (!this.allowed(ws)) return ws.close(4429, 'too fast');
    if (typeof text !== 'string' || text.length > LONGEST) return ws.close(4400, 'bad');
    let m; try { m = JSON.parse(text); } catch { return ws.close(4400, 'bad'); }
    if (!m || typeof m !== 'object' || Array.isArray(m) || typeof m.t !== 'string') return ws.close(4400, 'bad');
    if (m.t === 'sync') return this.send(ws, this.view(seat));
    if (m.t === 'leave') return this.leave(ws, seat);
    if (r.phase === 'lobby') return this.lobby(seat, m);
    if (r.phase === 'over') { if (m.t === 'again' && seat === this.host()) return this.start(); return; }
    /* a move counts only from the player being asked, for the question being asked, once */
    const need = this.need(); if (!need || need.p !== seat || m.s !== r.count) return;
    let a;
    if (m.t === 'roll' && need.k === 'roll') a = {};
    else if (m.t === 'sail' && need.k === 'sail' && whole(m.o, need.opts.length - 1)) a = { o: m.o };
    else if (m.t === 'answer' && (need.k === 'yard' || need.k === 'offer') && whole(m.a, 1)) a = { a: m.a };
    else if (m.t === 'steer' && need.k === 'aim' && Number.isFinite(m.x) && Number.isFinite(m.z) && Math.abs(m.x) < 40 && Math.abs(m.z) < 40) { const [x, z] = this.go.aimed(m.x, m.z); a = { x, z }; }
    else return;
    r.used = Date.now(); await this.move(a);
  }
  async lobby(seat, m) {
    const r = this.r; if (seat !== this.host()) return;
    if (m.t === 'seat' && whole(m.p, 3) && m.p !== seat) {
      const s = r.seats[m.p];
      if (s.who === 'human') for (const w of this.ctx.getWebSockets('seat' + m.p)) w.close(4403, 'removed');
      r.seats[m.p] = { who: { human: 'open', open: 'bot', bot: 'off', off: 'open' }[s.who] }; await this.keep(); return this.tellLobby();
    }
    if (m.t === 'start' && r.seats.filter(s => s.who === 'human' || s.who === 'bot').length > 1) return this.start();
  }
  async leave(ws, seat) {
    const r = this.r; r.seats[seat] = { who: r.phase === 'lobby' ? 'open' : 'bot' }; ws.close(4400, 'left');
    if (!r.seats.some(s => s.who === 'human')) return this.forget();
    if (r.phase === 'lobby') { await this.keep(); return this.tellLobby(); }
    if (r.phase === 'play') { r.snap.seats[seat] = 'bot'; if (this.need()?.p === seat) { const a = this.stand(); this.go.G.seats[seat] = 'bot'; await this.move(a); } else { if (this.go) this.go.G.seats[seat] = 'bot'; await this.keep(); } }
    this.here();
  }
  async webSocketClose(ws) { this.rate.delete(ws); await this.gone(ws); }
  async webSocketError(ws) { this.rate.delete(ws); await this.gone(ws); }
  async gone(ws) {
    const r = this.r; if (!r) return; this.here(ws);
    if (r.phase === 'play') { if (!this.present(ws).some(Boolean)) r.due = null; else if (!this.present(ws)[this.need()?.p]) r.due = Math.min(r.due || Infinity, Date.now() + AWAY); }
    await this.keep();
  }
  /* no more than ten messages at once, then four a second */
  allowed(ws) { const now = Date.now(), q = this.rate.get(ws) || { n: 10, t: now }; q.n = Math.min(10, q.n + (now - q.t) / 250); q.t = now; this.rate.set(ws, q); return --q.n >= 0; }

  /* ---- playing ---- */
  need() { if (this.r?.phase !== 'play') return null; this.go ??= new Go(this.r.snap, this.r.tape); return this.go.need; }
  async start() { const r = this.r; r.seats.forEach((s, p) => { if (s.who === 'open') r.seats[p] = { who: 'off' }; }); r.phase = 'play'; r.snap = newGame(r.seats.map(s => s.who)); r.tape = []; r.count = 0; this.go = null; this.cast(p => this.view(p, true)); await this.on([], new Go(r.snap)); }
  async move(a) { const from = this.go.tape.length; this.go.answer(a); await this.on(this.go.tape.slice(from), this.go); }
  /* carry on until a person has to decide something, then save, then tell everyone */
  async on(items, go) {
    const r = this.r, list = [...items]; let goes = 0; if (!items.length) list.push(...go.tape);
    while (!go.need) {
      goes++; if (go.G.over !== null) { r.phase = 'over'; r.snap = go.G; list.push({ k: 'over', G: go.G }); go = null; break; }
      r.snap = go.G; list.push({ k: 'go', G: r.snap }); go = new Go(r.snap); list.push(...go.tape);
    }
    this.go = go; r.tape = go ? go.tape : []; const first = r.count; r.count += list.length; this.setDue(goes); await this.keep();
    this.cast(() => ({ t: 'play', i: first, items: list }));
  }
  setDue(goes = 0) { const p = this.need()?.p, on = this.present(); this.r.due = p === undefined || !on.some(Boolean) ? null : Date.now() + (on[p] ? SLOW : AWAY) + goes * PER_GO; }
  /* what a computer player would do, for someone who has gone quiet */
  stand() { const n = this.need(); return n.k === 'roll' ? {} : this.go.auto(n); }
  async alarm() {
    const r = this.r, now = Date.now(); if (!r) return; if (now - r.used > DAY - 5e3) return this.forget();
    if (r.phase === 'play' && r.due && now >= r.due - 50 && this.need()) { const p = this.need().p; this.cast(() => ({ t: 'stood', p })); await this.move(this.stand()); } else await this.keep();
  }
  async forget() { for (const w of this.ctx.getWebSockets()) w.close(4404, 'gone'); this.r = null; this.go = null; await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async keep() { if (!this.r) return; await this.ctx.storage.put('room', this.r); await this.ctx.storage.setAlarm(Math.min(this.r.due ?? Infinity, this.r.used + DAY)); }

  /* ---- telling phones ---- */
  present(not) { const on = [false, false, false, false], now = Date.now(); for (const w of this.ctx.getWebSockets()) { if (w === not || w.readyState !== 1) continue; const at = w.deserializeAttachment(); if (!at) continue; /* a phone that has stopped answering counts as away */ if (now - Math.max(at.since, +(this.ctx.getWebSocketAutoResponseTimestamp(w) ?? 0)) < QUIET) on[at.seat] = true; } return on; }
  host() { const on = this.present(), s = this.r.seats, here = s.findIndex((q, p) => q.who === 'human' && on[p]); return here >= 0 ? here : s.findIndex(q => q.who === 'human'); }
  view(seat, bare) { const r = this.r; return { t: 'state', v: 1, you: seat, host: this.host(), phase: r.phase, who: r.seats.map(s => s.who), on: this.present(), snap: r.snap, i: r.count - (bare ? 0 : r.tape.length), tape: bare ? [] : r.tape }; }
  tellLobby() { this.cast(p => this.view(p)); }
  here(not) { const on = this.present(not); if (this.r) { const host = this.host(), who = this.r.seats.map(s => s.who); this.cast(() => ({ t: 'here', on, host, who }), not); } }
  cast(make, not) { for (const w of this.ctx.getWebSockets()) { const s = w.deserializeAttachment()?.seat; if (w !== not && s !== undefined) this.send(w, make(s)); } }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch { /* it has gone; its close will be handled */ } }
}
